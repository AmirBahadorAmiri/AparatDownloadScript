const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const ALLOWED = [
  'https://www.aparat.com/api/fa/v1/video/playlist/one/playlist_id/',
  'https://www.aparat.com/etc/api/video/videohash/'
];
const PORT = 8765;
const ROOT = __dirname;
const URL_BASE = `http://127.0.0.1:${PORT}/`;

function reply(res, code, body, ctype) {
  res.writeHead(code, {
    'Content-Type': ctype,
    'Access-Control-Allow-Origin': '*',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

http.createServer((req, res) => {
  const u = new URL(req.url, URL_BASE);
  if (u.pathname === '/') {
    reply(res, 200, fs.readFileSync(path.join(ROOT, 'index.html')), 'text/html; charset=utf-8');
    return;
  }
  if (u.pathname === '/api') {
    const target = u.searchParams.get('url') || '';
    if (!ALLOWED.some(a => target.startsWith(a))) {
      reply(res, 400, '{"error":"bad url"}', 'application/json');
      return;
    }
    const up = https.get(target, r => {
      const chunks = [];
      r.on('data', c => chunks.push(c));
      r.on('end', () => {
        if (r.statusCode !== 200) {
          reply(res, 502, JSON.stringify({ error: 'upstream ' + r.statusCode }), 'application/json');
        } else {
          reply(res, 200, Buffer.concat(chunks), 'application/json');
        }
      });
    });
    up.setTimeout(25000, () => up.destroy(new Error('timeout')));
    up.on('error', e => reply(res, 502, JSON.stringify({ error: e.message }), 'application/json'));
    return;
  }
  reply(res, 404, 'not found', 'text/plain');
}).listen(PORT, '127.0.0.1', () => {
  console.log(`Open ${URL_BASE}  (Ctrl+C to stop)`);
  const cmd = process.platform === 'win32' ? `start "" "${URL_BASE}"`
    : process.platform === 'darwin' ? `open "${URL_BASE}"` : `xdg-open "${URL_BASE}"`;
  exec(cmd);
});
