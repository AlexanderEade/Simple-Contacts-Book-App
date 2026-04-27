import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApp } from './app.js';
import { openDatabase } from './database.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;

const db = openDatabase();
const app = createApp(db);

const certPath = path.join(__dirname, '..', 'server.pem');

if (fs.existsSync(certPath)) {
  // server.pem combines the private key and the certificate
  const pem = fs.readFileSync(certPath);
  const server = https.createServer({ key: pem, cert: pem }, app);
  server.listen(PORT, () => {
    console.log(`HTTPS server listening on https://localhost:${PORT}`);
  });
} else {
  // Fallback to plain HTTP when no certificate is present
  app.listen(PORT, () => {
    console.log(`HTTP server listening on http://localhost:${PORT}`);
  });
}
