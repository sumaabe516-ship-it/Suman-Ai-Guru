# SUMAN AI GURU — Full Setup Starter

ଏହା ଏକ deploy କରିବାଯୋଗ୍ୟ starter project; ଏହା ଏଯାବତ୍ live website/app ନୁହେଁ।

## ଏଥିରେ କଣ ଅଛି
- Student Register / Login
- Password hashing (bcrypt) ଏବଂ JWT login token
- Class 1–12 ଚୟନ
- Odia / Hindi / English
- AI Teacher text question
- Photo question upload (JPG/PNG/WEBP, 5MB limit)
- ଛୋଟ demo quiz ଏବଂ result save
- Student result history
- SQLite database

## ଆବଶ୍ୟକ
- Node.js 20 କିମ୍ବା ନୂଆ version
- Server hosting
- AI Teacher ପାଇଁ server-side OpenAI API key
- Hosting ରେ persistent disk/database storage

## Setup (କମ୍ପ୍ୟୁଟର କିମ୍ବା hosted Node.js environment ରେ)
1. ZIP extract କରନ୍ତୁ।
2. Terminal ରେ project folder ଖୋଲନ୍ତୁ।
3. `npm install` ଚଲାନ୍ତୁ।
4. `.env.example` କୁ `.env` କରନ୍ତୁ।
5. `JWT_SECRET` କୁ ଲମ୍ବା random secret ରେ ପରିବର୍ତ୍ତନ କରନ୍ତୁ।
6. AI ଚାଲୁ କରିବାକୁ `OPENAI_API_KEY` server environment ରେ ରଖନ୍ତୁ। API key କେବେ `public/index.html` ଭିତରେ ରଖିବେ ନାହିଁ।
7. `npm start` ଚଲାନ୍ତୁ।
8. Browser ରେ hosting ଦେଇଥିବା URL ଖୋଲନ୍ତୁ।

## Android ଫୋନ୍‌ରୁ
ଏହି ZIP ଡାଉନଲୋଡ୍ କରି ରଖିପାରିବେ। କିନ୍ତୁ Node.js server ସିଧାସଳଖ ସାଧାରଣ Android browser ଭିତରେ ଚାଲେ ନାହିଁ। ଏହାକୁ hosted Node.js service ରେ deploy କରିବାକୁ ପଡ଼ିବ। ଫୋନ୍‌ରେ browser-based coding/hosting platform ବ୍ୟବହାର କରିହେବ, କିନ୍ତୁ ପ୍ରଥମ deployment ପାଇଁ ଜଣେ ଭରସାଯୋଗ୍ୟ ବୟସ୍କଙ୍କ ସହାୟତା ନିଅନ୍ତୁ।

## ଗୁରୁତ୍ୱପୂର୍ଣ୍ଣ ସୁରକ୍ଷା
- ଛାତ୍ରଛାତ୍ରୀ ଅପ୍ରାପ୍ତବୟସ୍କ ହୋଇପାରନ୍ତି। ଅଭିଭାବକ/guardian ଙ୍କ ସମ୍ମତି ଏବଂ ତଥ୍ୟ ସୁରକ୍ଷା ବ୍ୟବସ୍ଥା ବିନା ଏହାକୁ ସାଧାରଣ ଲୋକଙ୍କ ପାଇଁ launch କରନ୍ତୁ ନାହିଁ।
- ପ୍ରଥମ version ରେ ଆବଶ୍ୟକ ଠାରୁ ଅଧିକ personal data ନେବେ ନାହିଁ।
- Production ରେ HTTPS, database backup, privacy policy, account deletion, rate limits, abuse monitoring ଏବଂ secure persistent database ଯୋଡ଼ନ୍ତୁ।
- API key, password, `.env` କାହାକୁ ପଠାନ୍ତୁ ନାହିଁ।
- ଏହି starter ରେ Notes ଓ Video Classes tile demo ପାଇଁ ମାତ୍ର; content management ଓ video hosting ପରବର୍ତ୍ତୀ କାମ।
- ଏହା ଶିକ୍ଷା ପାଇଁ starter code; production security audit କରାଯାଇନାହିଁ।
