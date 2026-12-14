// Kistenkrieg-Server: liefert die Spielseite aus und verbindet zwei Spieler per WebSocket.
// Der Host-Browser rechnet das Spiel, der Server reicht nur Nachrichten weiter.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { WebSocketServer } from 'ws';

const PORT = Number(process.env.PORT || 3000);
const PUB = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const MIME = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
const rooms = new Map();

const log = (ev, d = {}) => console.log(JSON.stringify({ ts: new Date().toISOString(), ev, ...d }));
const token = () => randomBytes(16).toString('hex');
function newCode() {
  for (;;) {
    let c = '';
    for (let i = 0; i < 4; i++) c += LETTERS[randomBytes(1)[0] % LETTERS.length];
    if (!rooms.has(c)) return c;
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'content-type': 'text/plain', 'access-control-allow-origin': '*', 'cache-control': 'no-store' });
    res.end('ok');
    return;
  }
  const rel = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).replace(/^\/+/, '');
  const file = path.resolve(PUB, rel);
  if (!file.startsWith(PUB + path.sep)) { res.writeHead(403); res.end(); return; }
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': MIME[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    res.end(body);
  } catch {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('not found');
  }
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 64 * 1024 });
const sendJ = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

wss.on('connection', (ws) => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  let room = null, role = null, count = 0, windowStart = Date.now();
  const other = () => (room ? (role === 'host' ? room.guest : room.host) : null);

  function attach(r, ro) {
    room = r; role = ro;
    const old = r[ro];
    if (old && old !== ws) { try { old.close(4000, 'replaced'); } catch {} }
    r[ro] = ws; r.touched = Date.now();
    sendJ(ws, { t: 'room', code: r.code, role: ro, tok: r[ro + 'Tok'], peer: !!(other() && other().readyState === 1) });
    sendJ(other(), { t: 'peer', on: true });
  }
  function detach() {
    if (!room) return;
    if (room[role] === ws) { room[role] = null; sendJ(other(), { t: 'peer', on: false }); }
    room.touched = Date.now();
    room = null;
  }

  ws.on('message', (data, isBinary) => {
    if (isBinary) return;
    const now = Date.now();
    if (now - windowStart > 1000) { windowStart = now; count = 0; }
    if (++count > 120) { ws.close(1008, 'too many messages'); return; }
    const s = data.toString();
    if (s[0] === '~') { // Spieldaten: unverändert an den anderen weiterreichen
      const o = other();
      if (o && o.readyState === 1) o.send(s);
      if (room) room.touched = now;
      return;
    }
    let m;
    try { m = JSON.parse(s); } catch { return; }
    if (m.t === 'leave') { detach(); return; }
    if (room) return;
    if (m.t === 'create') {
      const r = { code: newCode(), host: null, guest: null, hostTok: token(), guestTok: token(), touched: now };
      rooms.set(r.code, r);
      attach(r, 'host');
      log('create', { code: r.code, rooms: rooms.size });
    } else if (m.t === 'join') {
      const r = rooms.get(String(m.code || '').toUpperCase());
      if (!r) return sendJ(ws, { t: 'err', m: 'Diesen Code gibt es nicht (mehr).', fatal: 1 });
      if (r.guest && r.guest.readyState === 1) return sendJ(ws, { t: 'err', m: 'Das Spiel ist schon voll.', fatal: 1 });
      attach(r, 'guest');
      log('join', { code: r.code });
    } else if (m.t === 'rejoin') {
      const r = rooms.get(String(m.code || ''));
      const ro = m.role === 'guest' ? 'guest' : 'host';
      if (!r || r[ro + 'Tok'] !== m.tok) return sendJ(ws, { t: 'err', m: 'Das Spiel ist abgelaufen. Erstellt bitte ein neues.', fatal: 1 });
      attach(r, ro);
    }
  });
  ws.on('close', detach);
});

setInterval(() => {
  for (const ws of wss.clients) {
    if (!ws.alive) { ws.terminate(); continue; }
    ws.alive = false;
    try { ws.ping(); } catch {}
  }
  const now = Date.now();
  for (const [code, r] of rooms) if (!r.host && !r.guest && now - r.touched > 10 * 60_000) rooms.delete(code);
}, 20_000).unref();

server.listen(PORT, () => log('listening', { port: PORT }));
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { wss.close(); server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 2000).unref(); });
