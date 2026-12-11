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
  for (const k of Object.keys(docs)) if (k !== 'config' && (docs[k].at || 0) < cutoff) { delete docs[k]; n++ } if (n) persist() };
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
  if (req.url === '/admin' || req.url === '/admin?json' || req.url === '/admin/delete' || req.url === '/admin/config') return admin(req, res);
  if (req.url === '/config.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-cache' }); return res.end(JSON.stringify(docs.config ? docs.config.data : {})) }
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
// game settings for the setup screens: docs['config'] (never pruned), served at /config.json; none saved = the game's built-ins.
// DEF_CFG mirrors those built-ins (PRESETS, LENS, CASHES, RDEF in game/src): keep them in step. Seats: h people + c computers at level lvl.
const RK = [['jp', 'Rest Stop jackpot'], ['ev', 'Build evenly'], ['go2', 'Double salary on GO'], ['auc', 'Auction declined lands'], ['jr', 'No rent while in Jail']];
const SEATS = 8, MAX_PRESETS = 12, LVLS = ['easy', 'normal', 'hard'];   // SEATS = MAXP in game/src/00_base.js
const DEF_CFG = { lengths: [20, 30, 0], cash: [1000, 1500, 2000], rules: { cash: 1500, jp: false, go2: false, auc: true, jr: false, ev: true }, presets: [
  { en: 'You vs 1 normal computer', ar: 'أنت ضد كمبيوتر عادي', h: 1, c: 1, lvl: 'normal', limit: 0 },
  { en: 'You vs hard computer', ar: 'أنت ضد كمبيوتر صعب', h: 1, c: 1, lvl: 'hard', limit: 0 },
  { en: 'Hard mode · 3 hard computers', ar: 'الوضع الصعب · ٣ كمبيوتر صعب', h: 1, c: 3, lvl: 'hard', limit: 0, hr: { cash: 1000, auc: false } },
  { en: 'Full table · computers', ar: 'طاولة كاملة · كمبيوتر', h: 1, c: 7, lvl: 'normal', limit: 0 },
  { en: 'Full table · friends', ar: 'طاولة كاملة · أصدقاء', h: 8, c: 0, lvl: 'normal', limit: 0 },
  { en: 'Party · 20 rounds', ar: 'حفلة · ٢٠ جولة', h: 4, c: 0, lvl: 'normal', limit: 20, hr: { jp: true, go2: true } }] };
const gameCfg = () => (docs.config && docs.config.data.lengths) ? docs.config.data : DEF_CFG;
function parseCfg(f) {   // f: URLSearchParams from the admin form -> [config, null] or [null, error]
  const num = (s, lo, hi) => { const n = Number(s); return s !== '' && s != null && Number.isInteger(n) && n >= lo && n <= hi ? n : NaN };
  const list = (s, lo, hi) => [...new Set(String(s || '').split(/[\s,]+/).filter(Boolean).map(x => num(x, lo, hi)))];
  const lengths = list(f.get('lengths'), 0, 200), cash = list(f.get('cash'), 100, 100000);
  if (!lengths.length || lengths.length > 6 || lengths.some(isNaN)) return [null, 'Game lengths: 1 to 6 whole numbers from 0 (until bankruptcy) to 200.'];
  if (!cash.length || cash.length > 6 || cash.some(isNaN)) return [null, 'Starting cash: 1 to 6 whole numbers from 100 to 100000.'];
  const rules = p => { const r = { cash: num(f.get(p + 'cash'), 100, 100000) }; for (const [k] of RK) r[k] = f.get(p + k) === 'on'; return r };
  const def = rules('r_'); if (!cash.includes(def.cash)) return [null, 'Default starting cash must be one of the starting cash choices.'];
  const presets = [];
  for (let i = 0; i < MAX_PRESETS + 2; i++) { const p = 'p' + i + '_', en = String(f.get(p + 'en') || '').trim().slice(0, 40); if (!en) continue;
    const h = num(f.get(p + 'h'), 1, SEATS), c = num(f.get(p + 'c'), 0, SEATS - 1), lvl = f.get(p + 'lvl'), limit = num(f.get(p + 'len'), 0, 200), hr = rules(p);
    if (isNaN(h) || isNaN(c) || h + c < 2 || h + c > SEATS) return [null, `Preset "${en}": at least 1 person, 2 to ${SEATS} seats in all.`];
    if (!LVLS.includes(lvl)) return [null, `Preset "${en}": unknown computer level.`];
    if (isNaN(limit) || isNaN(hr.cash)) return [null, `Preset "${en}": pick a game length and a starting cash.`];
    // a value the lists above no longer offer (edited in the same save) moves to the nearest one left
    const near = (L, v) => L.reduce((b, x) => Math.abs(x - v) < Math.abs(b - v) ? x : b);
    hr.cash = near(cash, hr.cash);
    presets.push({ en, ar: String(f.get(p + 'ar') || '').trim().slice(0, 40) || en, h, c, lvl, limit: lengths.includes(limit) ? limit : near(lengths.filter(Boolean).length ? lengths.filter(Boolean) : lengths, limit), hr }) }
  if (presets.length > MAX_PRESETS) return [null, `At most ${MAX_PRESETS} presets.`];
  return [{ lengths, cash, rules: def, presets }, null] }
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
  if (req.url === '/admin/delete' || req.url === '/admin/config') {
    // browsers resend Basic auth on cross-site posts: only accept a form posted from this page
    const site = req.headers['sec-fetch-site'], org = req.headers.origin;
    if (req.method !== 'POST' || (site && site !== 'same-origin') || (org && (() => { try { return new URL(org).host } catch (e) { return null } })() !== req.headers.host)) { res.writeHead(403); return res.end() }   // Origin: null must not throw
    let body = ''; req.on('data', c => { body += c; if (body.length > 32768) req.destroy() });
    if (req.url === '/admin/config') return req.on('end', () => { const f = new URLSearchParams(body);
      if (f.get('reset') != null) { delete docs.config; persist(); res.writeHead(303, { location: '/admin#settings' }); return res.end() }
      const [cfg, error] = parseCfg(f);
      if (cfg) { docs.config = { data: cfg, at: Date.now() }; persist(); res.writeHead(303, { location: '/admin#settings' }); return res.end() }
      res.writeHead(400, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
      res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not saved</title><body style="font:15px system-ui;margin:16px;background:#0b1612;color:#e9efe9"><h2>Not saved</h2><p>${esc(error)}</p><p>Use your browser's Back button: your edits are still in the form.</p>`) });
    return req.on('end', () => { const code = new URLSearchParams(body).get('code') || '';
      if (/^[A-Z0-9-]{3,16}$/.test(code)) deleteRoom(code); res.writeHead(303, { location: '/admin' }); res.end() }) }
  const list = adminRooms(), h = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
  if (req.url.endsWith('?json')) { res.writeHead(200, { ...h, 'content-type': 'application/json' }); return res.end(JSON.stringify(list)) }
  const ago = t => { const m = Math.round((Date.now() - Date.parse(t)) / 6e4); return m < 60 ? m + ' min' : m < 2880 ? Math.round(m / 60) + ' h' : Math.round(m / 1440) + ' d' };
  // every value below is escaped or a number; the CSP blocks inline script except the nonce'd confirm handler
  const rows = list.map(r => `<tr><td><b>${esc(r.code)}</b></td><td>${esc(r.status)}</td><td>${+r.round}</td><td>${+r.online}</td><td>${esc(ago(r.updated))} ago</td><td><a href="/?join=${esc(r.code)}" target="_blank">Join</a>
    <form method="post" action="/admin/delete"><input type="hidden" name="code" value="${esc(r.code)}"><button>Delete</button></form></td><td>${r.players.map(p =>
    `${esc(p.name)}${p.cpu ? ' (cpu)' : p.seated ? '' : ' (open)'}${p.out ? ' — out' : ` · SR ${+p.cash}`}`).join('<br>')}</td></tr>`).join('');
  const G = gameCfg(), opts = (L, cur, lbl = v => v) => L.map(v => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(lbl(v))}</option>`).join('');
  const lenLbl = v => v ? v + ' rounds' : 'Until bankruptcy';
  const ruleBoxes = (p, r) => RK.map(([k, l]) => `<label><input type="checkbox" name="${p + k}"${r[k] ? ' checked' : ''}> ${l}</label>`).join('');
  const card = (P, i) => { const p = 'p' + i + '_', r = { ...G.rules, ...(P.hr || {}) };
    return `<fieldset class="pre"><legend>${P.en ? esc(P.en) : 'New preset'}</legend><div class="row">
<label>Name (English)<input name="${p}en" value="${esc(P.en || '')}" maxlength="40" placeholder="${P.en ? '' : 'Leave empty to skip'}"></label>
<label>Name (Arabic)<input name="${p}ar" dir="rtl" value="${esc(P.ar || '')}" maxlength="40"></label></div><div class="row">
<label>People<input type="number" name="${p}h" min="1" max="${SEATS}" value="${+(P.h ?? 1)}"></label>
<label>Computers<input type="number" name="${p}c" min="0" max="${SEATS - 1}" value="${+(P.c ?? 1)}"></label>
<label>Computer level<select name="${p}lvl">${opts(LVLS, P.lvl || 'normal')}</select></label>
<label>Game length<select name="${p}len">${opts(G.lengths, P.limit ?? 0, lenLbl)}</select></label>
<label>Starting cash<select name="${p}cash">${opts(G.cash, r.cash, v => 'SR ' + v)}</select></label></div>
<div class="row chk">${ruleBoxes(p, r)}</div>${P.en ? '<p class="m">Clear the English name to delete this preset.</p>' : ''}</fieldset>` };
  const settings = `<h2 id="settings">Game settings</h2><p class="m">${docs.config ? 'Custom settings, saved ' + esc(ago(new Date(docs.config.at).toISOString())) + ' ago.' : 'Built-in settings (nothing saved yet).'} New games use them; games already running keep their rules. Players get them on their next page load.</p>
<form method="post" action="/admin/config" class="cfg"><fieldset><legend>Choices on the setup screen</legend><div class="row">
<label>Game lengths, in rounds (0 = until bankruptcy)<input name="lengths" value="${esc(G.lengths.join(', '))}" required pattern="[0-9 ,]+"></label>
<label>Starting cash choices, SR<input name="cash" value="${esc(G.cash.join(', '))}" required pattern="[0-9 ,]+"></label></div></fieldset>
<fieldset><legend>Default house rules</legend><div class="row"><label>Starting cash<select name="r_cash">${opts(G.cash, G.rules.cash, v => 'SR ' + v)}</select></label></div><div class="row chk">${ruleBoxes('r_', G.rules)}</div></fieldset>
<h3>Presets</h3><p class="m">Shown as one-tap quick starts on the home screen and as chips on the setup screens. Each preset keeps its own rules. New values in the lists above appear here after you save; a preset whose length or cash you removed moves to the nearest one left.</p>
${[...G.presets, ...(G.presets.length < MAX_PRESETS ? [{}] : [])].map(card).join('')}
<div class="bar"><button class="save">Save settings</button> <button class="alt" name="reset" value="1" formnovalidate>Reset to built-in</button></div></form>`;
  const nonce = crypto.randomBytes(16).toString('base64');
  res.writeHead(200, { ...h, 'content-type': 'text/html; charset=utf-8', 'x-frame-options': 'DENY',
    'content-security-policy': `default-src 'none'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'` });
  res.end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Riyal Estate · rooms</title>
<style nonce="${nonce}">body{font:15px system-ui;margin:16px;background:#0b1612;color:#e9efe9}table{border-collapse:collapse;width:100%}td,th{padding:8px;border-bottom:1px solid #2b3d36;text-align:left;vertical-align:top}th{color:#9fb2aa;font-weight:600}a{color:#f0c040}form{margin:6px 0 0}button{background:#8b1e1e;color:#fff;border:0;border-radius:6px;padding:4px 10px;cursor:pointer}.m{color:#9fb2aa}
.cfg{max-width:900px}.cfg fieldset{border:1px solid #2b3d36;border-radius:10px;padding:10px 14px;margin:0 0 12px}.cfg legend{color:#f0c040;font-weight:600;padding:0 6px}
.row{display:flex;flex-wrap:wrap;gap:10px 16px;margin:6px 0}.row label{display:flex;flex-direction:column;justify-content:flex-end;gap:4px;color:#9fb2aa;font-size:13px;flex:1 1 150px;max-width:340px}
.row.chk label{flex-direction:row;align-items:center;color:#e9efe9;font-size:14px;flex:0 1 auto}
.cfg input:not([type=checkbox]),.cfg select{background:#13241e;color:#e9efe9;border:1px solid #2b3d36;border-radius:6px;padding:7px 8px;font:inherit}.cfg input:focus,.cfg select:focus{outline:2px solid #f0c040;outline-offset:1px}
.bar{position:sticky;bottom:0;background:#0b1612;padding:10px 0;border-top:1px solid #2b3d36}.cfg .save{background:#0d5a48;padding:9px 18px;font-weight:600}.cfg .alt{background:#2b3d36;padding:9px 14px}
.cfg .pre .m{margin:4px 0 0;font-size:13px}h2{margin-top:28px}</style>
<script nonce="${nonce}">addEventListener('submit', e => { const r = e.submitter && e.submitter.name === 'reset';
  if (e.target.code ? !confirm('Delete room ' + e.target.code.value + '? Players in it are sent out. This cannot be undone.') : r && !confirm('Reset all game settings to the built-in ones?')) e.preventDefault() })</script>
<h2>Open rooms (${list.length})</h2><p class="m">Not ended. Online = devices connected now. Rooms untouched for ${ROOM_TTL_DAYS} days are removed (checked hourly).</p>
<table><tr><th>Room</th><th>Status</th><th>Round</th><th>Online</th><th>Last move</th><th></th><th>Players</th></tr>${rows || '<tr><td colspan=7>No open rooms</td></tr>'}</table>
${settings}`);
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
