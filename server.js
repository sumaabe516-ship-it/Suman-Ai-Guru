require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Database = require("better-sqlite3");
const multer = require("multer");
const OpenAI = require("openai");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET || JWT_SECRET.length < 32) {
  console.error("Set JWT_SECRET in .env to a random string of at least 32 characters.");
  process.exit(1);
}
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 120 }));
app.use(express.static(path.join(__dirname, "public")));

const db = new Database("suman_ai_guru.db");
db.pragma("journal_mode = WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS students (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 name TEXT NOT NULL,
 email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL,
 class_level TEXT NOT NULL,
 language TEXT NOT NULL DEFAULT 'Odia',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS quiz_results (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 student_id INTEGER NOT NULL,
 subject TEXT NOT NULL,
 score INTEGER NOT NULL,
 total INTEGER NOT NULL,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(student_id) REFERENCES students(id)
);`);

const uploadDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new Error("Only JPG, PNG or WEBP images are allowed."));
  }
});

function auth(req, res, next) {
  const token = (req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  try {
    req.student = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "Please login again." });
  }
}
function safeStudent(row) {
  return { id: row.id, name: row.name, email: row.email, classLevel: row.class_level, language: row.language };
}

app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password, classLevel, language } = req.body || {};
    if (!name || !email || !password || !classLevel) return res.status(400).json({ error: "Please fill all required fields." });
    if (String(name).length > 60 || String(email).length > 120 || String(password).length < 8) {
      return res.status(400).json({ error: "Use a name/email within limits and a password of at least 8 characters." });
    }
    const hash = await bcrypt.hash(password, 12);
    const result = db.prepare("INSERT INTO students(name,email,password_hash,class_level,language) VALUES(?,?,?,?,?)")
      .run(String(name).trim(), String(email).trim().toLowerCase(), hash, String(classLevel), String(language || "Odia"));
    const student = db.prepare("SELECT * FROM students WHERE id=?").get(result.lastInsertRowid);
    const token = jwt.sign({ id: student.id, email: student.email }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, student: safeStudent(student) });
  } catch (e) {
    if (String(e.message).includes("UNIQUE")) return res.status(409).json({ error: "This email is already registered." });
    res.status(500).json({ error: "Registration failed." });
  }
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body || {};
  const student = db.prepare("SELECT * FROM students WHERE email=?").get(String(email || "").trim().toLowerCase());
  if (!student || !(await bcrypt.compare(String(password || ""), student.password_hash))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  const token = jwt.sign({ id: student.id, email: student.email }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token, student: safeStudent(student) });
});

app.get("/api/me", auth, (req, res) => {
  const student = db.prepare("SELECT * FROM students WHERE id=?").get(req.student.id);
  if (!student) return res.status(404).json({ error: "Student not found." });
  res.json({ student: safeStudent(student) });
});

app.post("/api/quiz-result", auth, (req, res) => {
  const { subject, score, total } = req.body || {};
  if (!subject || !Number.isInteger(score) || !Number.isInteger(total) || total < 1 || score < 0 || score > total) {
    return res.status(400).json({ error: "Invalid quiz result." });
  }
  db.prepare("INSERT INTO quiz_results(student_id,subject,score,total) VALUES(?,?,?,?)")
    .run(req.student.id, String(subject), score, total);
  res.json({ message: "Result saved." });
});

app.get("/api/results", auth, (req, res) => {
  const rows = db.prepare("SELECT subject,score,total,created_at FROM quiz_results WHERE student_id=? ORDER BY id DESC LIMIT 30").all(req.student.id);
  res.json({ results: rows });
});

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;
app.post("/api/ask", auth, upload.single("photo"), async (req, res) => {
  try {
    if (!openai) return res.status(503).json({ error: "AI is not connected yet. Add OPENAI_API_KEY on the server." });
    const question = String(req.body.question || "").slice(0, 4000);
    const classLevel = String(req.body.classLevel || "Not specified");
    const subject = String(req.body.subject || "General");
    const language = String(req.body.language || "Odia");
    if (!question && !req.file) return res.status(400).json({ error: "Type a question or upload a photo." });

    const prompt = `You are a kind school tutor for students in Odisha. Explain at class ${classLevel} level, subject ${subject}. Reply in ${language}. Use simple steps and encourage learning. Do not invent details if the photo is unclear. Question: ${question || "Please explain the uploaded question."}`;
    let input;
    if (req.file) {
      const mime = req.file.mimetype;
      const b64 = fs.readFileSync(req.file.path).toString("base64");
      input = [{ role: "user", content: [
        { type: "input_text", text: prompt },
        { type: "input_image", image_url: `data:${mime};base64,${b64}` }
      ]}];
    } else {
      input = prompt;
    }
    const response = await openai.responses.create({ model: process.env.OPENAI_MODEL || "gpt-4.1-mini", input });
    res.json({ answer: response.output_text || "I could not prepare an answer. Please try again." });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: "Could not answer right now. Please try again." });
  } finally {
    if (req.file) fs.unlink(req.file.path, () => {});
  }
});

app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`SUMAN AI GURU running on port ${PORT}`));
