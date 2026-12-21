// Dev helper: receives renders POSTed by /studio and writes them to public/renders.
// Usage: node scripts/render-receiver.mjs   (listens on localhost:5199)
import {createServer} from 'node:http';
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname, join, basename} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'renders');
mkdirSync(root, {recursive: true});

createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') return res.end();
  const url = new URL(req.url, 'http://localhost');
  const name = basename(url.searchParams.get('name') || '');
  if (req.method !== 'POST' || !/^[\w.-]+\.webp$/.test(name)) {
    res.statusCode = 400;
    return res.end('bad request');
  }
  const chunks = [];
  req.on('data', (c) => chunks.push(c));
  req.on('end', () => {
    const buf = Buffer.concat(chunks);
    writeFileSync(join(root, name), buf);
    console.log(`saved ${name} (${(buf.length / 1024).toFixed(0)} KB)`);
    res.end('ok');
  });
}).listen(5199, 'localhost', () => console.log('render receiver on http://localhost:5199'));
