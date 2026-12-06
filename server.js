// Entry point untuk hosting cPanel "Setup Node.js App" (Passenger): menjalankan Next.js mode produksi.
// Jalankan `npm run build` lebih dulu. Untuk lokal tetap pakai `npm run dev` / `npm start`.
const { createServer } = require('node:http');
const next = require('next');

const app = next({ dev: false, dir: __dirname });
const handle = app.getRequestHandler();

app
  .prepare()
  .then(() => {
    createServer((req, res) => handle(req, res)).listen(process.env.PORT || 3000);
  })
  .catch((err) => {
    console.error('Gagal menjalankan Next.js:', err);
    process.exit(1);
  });
