// Riyal Estate — self-hosted backend: static files + WebSocket "db" (docs/collections) + "room" (presence).
// Replaces claude.ai's room/db capabilities for a VPS install. Node >= 18, one dependency: ws.
'use strict';
const http = require('http'), crypto = require('crypto'), fs = require('fs'), path = require('path'), { WebSocketServer } = require('ws');
const PORT = +process.env.PORT || 8080, DATA = process.env.DATA_DIR || path.join(__dirname, 'data');
const PUB = path.join(__dirname, 'public'), MAX_MSG = 512 * 1024, ROOM_TTL_DAYS = +process.env.ROOM_TTL_DAYS || 30;
fs.mkdirSync(DATA, { recursive: true });
const DOCS_FILE = path.join(DATA, 'docs.json');
let docs = {};                                  // path -> {data, at}
try { docs = JSON.parse(fs.readFileSync(DOCS_FILE, 'utf8')) } catch (e) {
  // unreadable file: keep it aside for recovery instead of overwriting it on the next save
  if (e.code !== 'ENOENT') { const bad = DOCS_FILE + '.bad-' + Date.now(); fs.renameSync(DOCS_FILE, bad); console.error('docs.json unreadable, moved to', bad) } docs = {} }
const prune = () => { const cutoff = Date.now() - ROOM_TTL_DAYS * 864e5; let n = 0;
  for (const k of Object.keys(docs)) if ((docs[k].at || 0) < cutoff) { delete docs[k]; n++ } if (n) persist() };
let saveT = null;
const saveNow = () => { clearTimeout(saveT); saveT = null; const tmp = DOCS_FILE + '.tmp';
  try { fs.writeFileSync(tmp, JSON.stringify(docs)); fs.renameSync(tmp, DOCS_FILE) } catch (e) { console.error('save failed', e) } };
const persist = () => { if (!saveT) saveT = setTimeout(saveNow, 800) };   // throttle: at most one save per 800 ms, never postponed by new writes
prune(); setInterval(prune, 36e5).unref();
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { saveNow(); process.exit(0) });
// only these paths are allowed: rooms/<CODE> and rooms/<CODE>/claims/<DEV>
const DOC_RE = /^rooms\/[A-Z0-9-]{3,16}(\/claims\/[A-Za-z0-9_-]{1,40})?$/, COL_RE = /^rooms\/[A-Z0-9-]{3,16}\/claims$/;
// storage caps (JSON characters / document counts); deleted rooms leave a tombstone docs['gone/<CODE>'] so a late write can't bring them back
const MAX_ROOM = 64 * 1024, MAX_CLAIM = 1024, MAX_ROOMS = +process.env.MAX_ROOMS || 2000, MAX_CLAIMS = 16, MAX_DEVS = 50000;
const count = re => { let n = 0; for (const k in docs) if (re.test(k)) n++; return n };
// device ids: docs['devs/<id>'] = {data:{h: sha256(token)}}, pruned like rooms when unused
// server dice: per-room roll log under docs['dice/<room>'] = {data:{next,log:[{seq,d,at}]}}; DOC_RE keeps it out of reach of set/get
const DICE_MAX = 500;
const parentOf = p => p.slice(0, p.lastIndexOf('/'));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf', '.webmanifest': 'application/manifest+json' };

const server = http.createServer((req, res) => {
  if (req.url === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok') }
  if (req.url === '/admin' || req.url === '/admin?json' || req.url === '/admin/delete') return admin(req, res);
  let p; try { p = decodeURIComponent((req.url || '/').split('?')[0]) } catch (e) { res.writeHead(400); return res.end() }
  if (p === '/') p = '/index.html';
  const f = path.join(PUB, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  if (!f.startsWith(PUB)) { res.writeHead(403); return res.end() }
  fs.readFile(f, (e, b) => { if (e) { res.writeHead(404); return res.end('not found') }
    res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(b) });
});
// admin: rooms that are not over. HTTP Basic auth, password = ADMIN_TOKEN (unset = page off)
const ADMIN = process.env.ADMIN_TOKEN || '', ADMIN_USER = process.env.ADMIN_USER || 'mohammad';
const hash = v => crypto.createHash('sha256').update(v).digest();
function deleteRoom(code) {   // the room, its seat claims and its dice log; connected players get "room closed"
  const k = 'rooms/' + code; if (!docs[k]) return false;
  for (const p of Object.keys(docs)) if (p === k || p.startsWith(k + '/') || p === 'dice/spg-' + code.toLowerCase()) delete docs[p];
  docs['gone/' + code] = { data: {}, at: Date.now() };
  for (const [w, sid] of docSubs.get(k) || []) send(w, { t: 'doc', sub: sid, data: null });
  persist(); return true }
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
function adminRooms() {
  const out = [];
  for (const [k, v] of Object.entries(docs)) {
    const m = /^rooms\/([A-Z0-9-]+)$/.exec(k), S = m && v.data && v.data.S;
    if (!S || !Array.isArray(S.pl) || S.over) continue;
    const live = rooms.get('spg-' + m[1].toLowerCase());
    out.push({ code: m[1], status: S.lobby ? 'lobby' : 'playing', round: Number(S.round) || 1, online: live ? live.size : 0, updated: new Date(v.at || 0).toISOString(),
      players: S.pl.map(p => ({ name: String(p && p.n), cpu: !!p.cpu, cash: Number(p.cash) || 0, out: !!p.out, seated: !!p.dev })) });
  }
  return out.sort((a, b) => b.updated.localeCompare(a.updated));
}
function admin(req, res) {
  const [, b64 = ''] = (req.headers.authorization || '').split(' '), cred = Buffer.from(b64, 'base64').toString();
  if (!ADMIN || !crypto.timingSafeEqual(hash(cred), hash(ADMIN_USER + ':' + ADMIN))) { res.writeHead(ADMIN ? 401 : 404, ADMIN ? { 'www-authenticate': 'Basic realm="riyal admin"' } : {}); return res.end() }
  if (req.url === '/admin/delete') {
    // browsers resend Basic auth on cross-site posts: only accept a form posted from this page
    const site = req.headers['sec-fetch-site'], org = req.headers.origin;
    if (req.method !== 'POST' || (site && site !== 'same-origin') || (org && new URL(org).host !== req.headers.host)) { res.writeHead(403); return res.end() }
    let body = ''; req.on('data', c => { body += c; if (body.length > 200) req.destroy() });
    return req.on('end', () => { const code = new URLSearchParams(body).get('code') || '';
      if (/^[A-Z0-9-]{3,16}$/.test(code)) deleteRoom(code); res.writeHead(303, { location: '/admin' }); res.end() }) }
  const list = adminRooms(), h = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
  if (req.url.endsWith('?json')) { res.writeHead(200, { ...h, 'content-type': 'application/json' }); return res.end(JSON.stringify(list)) }
  const ago = t => { const m = Math.round((Date.now() - Date.parse(t)) / 6e4); return m < 60 ? m + ' min' : m < 2880 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d' };
  // every value below is escaped or a number; the CSP blocks inline script except the nonce'd confirm handler
  const rows = list.map(r => `<tr><td><b>${esc(r.code)}</b></td><td>${esc(r.status)}</td><td>${+r.round}</td><td>${+r.online}</td><td>${esc(ago(r.updated))} ago</td><td><a href="/?join=${esc(r.code)}" target="_blank">Join</a>
    <form method="post" action="/admin/delete"><input type="hidden" name="code" value="${esc(r.code)}"><button>Delete</button></form></td><td>${r.players.map(p =>
    `${esc(p.name)}${p.cpu ? ' (cpu)' : p.seated ? '' : ' (open)'}${p.out ? ' — out' : ` · SR ${+p.cash}`}`).join('<br>')}</td></tr>`).join('');
  const nonce = crypto.randomBytes(16).toString('base64');
  res.writeHead(200, { ...h, 'content-type': 'text/html; charset=utf-8', 'x-frame-options': 'DENY',
    'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'` });
  res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Riyal Estate · rooms</title>
<style nonce="${nonce}">body{font:15px system-ui;margin:16px;background:#0b1612;color:#e9efe9}table{border-collapse:collapse;width:100%}td,th{padding:8px;border-bottom:1px solid #2b3d36;text-align:left;vertical-align:top}th{color:#9fb2aa;font-weight:600}a{color:#f0c040}form{margin:6px 0 0}button{background:#8b1e1e;color:#fff;border:0;border-radius:6px;padding:4px 10px;cursor:pointer}.m{color:#9fb2aa}</style>
<script nonce="${nonce}">addEventListener('submit', e => { if (!confirm('Delete room ' + e.target.code.value + '? Players in it are sent out. This cannot be undone.')) e.preventDefault() })</script>
<h2>Open rooms (${list.length})</h2><p class="m">Not ended. Online = devices connected now. Rooms untouched for ${ROOM_TTL_DAYS} days are removed (checked hourly).</p>
<table><tr><th>Room</th><th>Status</th><th>Round</th><th>Online</th><th>Last move</th><th></th><th>Players</th></tr>${rows || '<tr><td colspan=7>No open rooms</td></tr>'}</table>`);
}
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG });
const docSubs = new Map(), colSubs = new Map(), rooms = new Map();  // path -> Set<[ws,subId]> ; room -> Map<ws,{id,presence}>
let nextConn = 1;
const BUCKET = 300;   // messages per 15 s per socket (bursts to 600): far above a host running several computer players
const send = (ws, m) => { if (ws.readyState === 1) ws.send(JSON.stringify(m)) };
const addSub = (map, key, ws, id) => { if (!map.has(key)) map.set(key, new Set()); map.get(key).add([ws, id]) };
const dropSubs = (ws, id) => { for (const map of [docSubs, colSubs]) for (const [k, set] of map) { for (const e of set) if (e[0] === ws && (id == null || e[1] === id)) set.delete(e); if (!set.size) map.delete(k) } };
function peersOf(room) { const m = rooms.get(room); return m ? [...m.values()].map(v => ({ id: v.id, presence: v.presence })) : [] }
function broadcastPeers(room) { const m = rooms.get(room); if (!m) return; const peers = peersOf(room); for (const ws of m.keys()) send(ws, { t: 'peers', room, peers }) }
function leaveRoom(ws, room) { const m = rooms.get(room); if (m && m.delete(ws)) { if (!m.size) rooms.delete(room); else broadcastPeers(room) } }

wss.on('connection', ws => {
  ws.cid = 'c' + (nextConn++); ws.rooms = new Set(); ws.alive = true; ws.bucket = BUCKET; ws.dev = null;
  ws.on('pong', () => { ws.alive = true });
  ws.on('message', raw => {
    const over = --ws.bucket < 0; let m; try { m = JSON.parse(raw) } catch (e) { return }
    if (!m || typeof m !== 'object') return;
    const { t, id, path: p } = m, ack = (x = {}) => send(ws, { t: 'ack', id, ...x }), err = code => send(ws, { t: 'err', id, code });
    if (over) return err('rate-limited');   // carries the id so the client's request settles
    try {
      if (t === 'set') { if (!DOC_RE.test(p) || typeof m.data !== 'object' || m.data === null || Array.isArray(m.data)) return err('invalid-argument');
        const code = p.split('/')[1], claim = p.includes('/claims/'), cur = docs[p];
        if (docs['gone/' + code]) return err('gone');
        m.data.from = ws.dev;   // the server says who wrote it; a client-supplied "from" is ignored
        if (JSON.stringify(m.data).length > (claim ? MAX_CLAIM : MAX_ROOM)) return err('too-large');
        if (claim && !docs['rooms/' + code]) return err('not-found');
        if (claim && p.split('/').pop() !== ws.dev) return err('permission-denied');   // a device claims only as itself
        if (claim && !cur) { const ks = Object.keys(docs).filter(k => k.startsWith('rooms/' + code + '/claims/'));   // claims are one-shot requests: the oldest makes room
          if (ks.length >= MAX_CLAIMS) delete docs[ks.sort((a, b) => docs[a].at - docs[b].at)[0]] }
        if (!claim && !cur && count(/^rooms\/[^/]+$/) >= MAX_ROOMS) return err('full');
        // compare-and-swap: a game state must say which stored seq it was based on (base) and be newer than it
        const old = !claim && cur && cur.data.S && cur.data.S.seq;
        if (Number.isFinite(old) && !(m.data.base === old && m.data.S && m.data.S.seq > old)) return err('stale');
        const existed = !!cur; docs[p] = { data: m.data, at: Date.now() }; persist(); ack();
        for (const [w, sid] of docSubs.get(p) || []) send(w, { t: 'doc', sub: sid, data: m.data });
        for (const [w, sid] of colSubs.get(parentOf(p)) || []) send(w, { t: 'col', sub: sid, changes: [{ type: existed ? 'modified' : 'added', id: p.split('/').pop(), data: m.data }] });
        return }
      if (t === 'get') { if (!DOC_RE.test(p)) return err('invalid-argument'); return ack({ data: docs[p] ? docs[p].data : null }) }
      if (t === 'sub') { if (!DOC_RE.test(p)) return err('invalid-argument'); addSub(docSubs, p, ws, id); return send(ws, { t: 'doc', sub: id, data: docs[p] ? docs[p].data : null }) }
      if (t === 'csub') { if (!COL_RE.test(p)) return err('invalid-argument'); addSub(colSubs, p, ws, id);
        const changes = Object.keys(docs).filter(k => parentOf(k) === p).map(k => ({ type: 'added', id: k.split('/').pop(), data: docs[k].data }));
        return send(ws, { t: 'col', sub: id, changes }) }
      if (t === 'unsub') { dropSubs(ws, m.sub); return ack() }
      if (t === 'join') { const r = String(m.room || '').slice(0, 40); if (!/^[a-z0-9_-]+$/.test(r)) return err('invalid-argument');
        if (!rooms.has(r)) rooms.set(r, new Map()); rooms.get(r).set(ws, { id: ws.cid, presence: null }); ws.rooms.add(r); ack({ self: ws.cid, peers: peersOf(r) }); return broadcastPeers(r) }
      if (t === 'pres') { const r = rooms.get(m.room), me = r && r.get(ws); if (!me) return err('not-joined');
        if (JSON.stringify(m.data || null).length > 4096) return err('too-large'); me.presence = m.data || null;
        if (m.data && m.data.spg && typeof m.data.spg === 'object') m.data.spg.dev = ws.dev;   // presence carries the proven device id only
        ack(); return broadcastPeers(m.room) }
      // hello: the device proves its id with a secret token; the first token seen for an id owns it (docs['devs/<id>'] keeps its hash)
      if (t === 'hello') { const dv = m.dev, tk = m.tok, k = 'devs/' + dv;
        if (typeof dv !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(dv) || typeof tk !== 'string' || tk.length < 16 || tk.length > 100) return err('invalid-argument');
        const h = hash(tk).toString('hex'); if (docs[k] ? docs[k].data.h !== h : count(/^devs\//) >= MAX_DEVS) return err(docs[k] ? 'permission-denied' : 'full');
        docs[k] = { data: { h }, at: Date.now() }; persist(); ws.dev = dv; return ack() }
      if (t === 'roll' || t === 'dice') { const r = String(m.room || ''), k = 'dice/' + r; if (!ws.rooms.has(r)) return err('not-joined');
        if (t === 'dice') { const e = docs[k] && docs[k].data.log.find(x => x.seq === m.seq); return e ? ack({ seq: e.seq, d: e.d }) : err('not-found') }
        if (!r.startsWith('spg-') || !docs['rooms/' + r.slice(4).toUpperCase()]) return err('not-found');   // dice only for a room that exists (room spg-abc-234 = doc rooms/ABC-234)
        // one roll per game state: asking again for the same game seq (gs) returns the same dice
        const old = Number.isInteger(m.gs) && docs[k] && docs[k].data.log.find(x => x.gs === m.gs); if (old) return ack({ seq: old.seq, d: old.d });
        const L = (docs[k] = docs[k] || { data: { next: 1, log: [] } }), e = { seq: L.data.next++, d: [crypto.randomInt(1, 7), crypto.randomInt(1, 7)], at: Date.now(), gs: Number.isInteger(m.gs) ? m.gs : null };
        L.at = e.at; L.data.log.push(e); if (L.data.log.length > DICE_MAX) L.data.log.splice(0, L.data.log.length - DICE_MAX); saveNow(); return ack({ seq: e.seq, d: e.d }) }   // saved before the answer: after a crash the counter must not hand out a seq again
      if (t === 'leave') { leaveRoom(ws, m.room); ws.rooms.delete(m.room); return ack() }
      err('unknown');
    } catch (e) { err('internal') }
  });
  ws.on('close', () => { dropSubs(ws); for (const r of ws.rooms) leaveRoom(ws, r) });
});
setInterval(() => { for (const ws of wss.clients) { ws.bucket = Math.min(2 * BUCKET, ws.bucket + BUCKET); if (!ws.alive) { ws.terminate(); continue } ws.alive = false; ws.ping() } }, 15000);
server.listen(PORT, () => console.log(`Riyal Estate on http://0.0.0.0:${PORT}  (data: ${DATA})`));
