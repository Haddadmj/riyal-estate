// Server test: run with `npm test` in vps/. Starts server.js on a spare port with a temp data dir, several times (to check data survives a restart).
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), W = require('ws');
const PORT = 18000 + (process.pid % 1000), DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'spg-test-')), ROOM = 'spg-abc-234';
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function server(extra = {}) {
  const p = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT, DATA_DIR: DATA, ADMIN_TOKEN: '', ...extra }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}/healthz`)).ok) return p } catch (e) {} await sleep(100) }
  p.kill(); throw new Error('server did not start');
}
function client() {
  return new Promise((res, rej) => { const w = new W(`ws://127.0.0.1:${PORT}/ws`), pend = {}; let id = 1;
    w.on('message', r => { const m = JSON.parse(r); if (pend[m.id]) { pend[m.id](m); delete pend[m.id] } });
    w.on('error', rej); w.on('open', () => res({ q: m => new Promise(ok => { const i = id++; pend[i] = ok; w.send(JSON.stringify({ ...m, id: i })) }), close: () => w.close() })) });
}
(async () => {
  let srv = await server(), c = await client(), r;
  const adm = auth => fetch(`http://127.0.0.1:${PORT}/admin?json`, auth ? { headers: { authorization: 'Basic ' + Buffer.from((auth.includes(':') ? '' : 'mohammad:') + auth).toString('base64') } } : {});
  assert.equal((await adm('')).status, 404, 'admin page off without ADMIN_TOKEN');
  r = await fetch(`http://127.0.0.1:${PORT}/%E0%A4%A`); assert.equal(r.status, 400, 'malformed URL -> 400');
  assert.equal(await (await fetch(`http://127.0.0.1:${PORT}/healthz`)).text(), 'ok', 'server still alive after a malformed URL');
  r = await c.q({ t: 'roll', room: ROOM }); assert.equal(r.code, 'not-joined', 'roll before join must be refused');
  await c.q({ t: 'join', room: ROOM });
  assert.equal((await c.q({ t: 'roll', room: ROOM })).code, 'not-found', 'no dice log for a room that does not exist');
  // device ids: proven by a secret token, first token owns the id; presence and writes carry only the proven id
  const TOK = 'secret-token-0001';
  assert.equal((await c.q({ t: 'hello', dev: 'dev1', tok: TOK })).t, 'ack');
  const c3 = await client(); assert.equal((await c3.q({ t: 'hello', dev: 'dev1', tok: 'another-token-0002' })).code, 'permission-denied', 'someone else\'s device id refused');
  await c3.q({ t: 'join', room: ROOM }); r = await c3.q({ t: 'pres', room: ROOM, data: { spg: { dev: 'dev1' } } }); assert.equal(r.t, 'ack');
  assert.equal((await c.q({ t: 'pres', room: ROOM, data: { spg: { dev: 'dev1' } } })).t, 'ack');
  // compare-and-swap writes: base must be the stored seq; the server stamps the sender
  const room = (seq, base) => ({ t: 'set', path: 'rooms/ABC-234', data: { from: 'someone-else', base, S: { pl: [{ n: 'A', cash: 1 }], seq } } });
  assert.equal((await c.q(room(5))).t, 'ack', 'first write needs no base');
  assert.equal((await c.q(room(6))).code, 'stale', 'no base refused');
  assert.equal((await c.q(room(6, 4))).code, 'stale', 'write based on an old state refused (lost update)');
  assert.equal((await c.q(room(5, 5))).code, 'stale', 'same seq refused'); assert.equal((await c.q(room(4, 5))).code, 'stale', 'older seq refused');
  assert.equal((await c.q({ t: 'set', path: 'rooms/ABC-234', data: { base: 5, S: { pl: [] } } })).code, 'stale', 'missing seq refused');
  assert.equal((await c.q(room(6, 5))).t, 'ack', 'newer seq on the current base accepted');
  assert.equal((await c3.q(room(7, 5))).code, 'stale', 'a second device on the same base loses');
  r = await c.q({ t: 'get', path: 'rooms/ABC-234' }); assert.equal(r.data.S.seq, 6); assert.equal(r.data.from, 'dev1', 'from = the socket\'s device, not the client-supplied one');
  // seat claims: only as yourself, oldest dropped past the cap
  assert.equal((await c3.q({ t: 'set', path: 'rooms/ABC-234/claims/dev1', data: { seat: 1 } })).code, 'permission-denied', 'claim as another device refused');
  for (let i = 0; i < 20; i++) { const cx = await client(); await cx.q({ t: 'hello', dev: 'cl' + i, tok: 'claim-token-' + i + '-xxxxxx' });
    assert.equal((await cx.q({ t: 'set', path: 'rooms/ABC-234/claims/cl' + i, data: { seat: 1, at: i } })).t, 'ack', 'claim past the cap accepted'); cx.close() }
  const cs = await c.q({ t: 'get', path: 'rooms/ABC-234/claims/cl0' }), cl19 = await c.q({ t: 'get', path: 'rooms/ABC-234/claims/cl19' });
  assert.equal(cs.data, null, 'oldest claim dropped'); assert.equal(cl19.data.seat, 1); c3.close();
  // dice only under the room's real key spg-<code>
  await c.q({ t: 'join', room: 'xyz-abc-234' }); assert.equal((await c.q({ t: 'roll', room: 'xyz-abc-234' })).code, 'not-found', 'other 4-char prefix gets no dice log');
  r = await c.q({ t: 'set', path: 'rooms/BIG-111', data: { S: { seq: 1, pad: 'x'.repeat(70000) } } }); assert.equal(r.code, 'too-large', 'room doc size capped');
  r = await c.q({ t: 'set', path: 'rooms/NOP-111/claims/d1', data: { seat: 1 } }); assert.equal(r.code, 'not-found', 'no claim for a room that does not exist');
  for (let i = 1; i <= 30; i++) { r = await c.q({ t: 'roll', room: ROOM }); assert.equal(r.seq, i); assert(r.d.length === 2 && r.d.every(x => Number.isInteger(x) && x >= 1 && x <= 6), 'dice 1-6') }
  // one roll per game seq: asking again returns the same dice
  const g1 = await c.q({ t: 'roll', room: ROOM, gs: 40 }), g2 = await c.q({ t: 'roll', room: ROOM, gs: 40 });
  assert.deepEqual([g2.seq, g2.d], [g1.seq, g1.d], 'same gs, same roll'); assert.equal(g1.seq, 31);
  assert.equal((await c.q({ t: 'roll', room: ROOM, gs: 41 })).seq, 32, 'next gs, next roll');
  // rate limit: the error carries the request id (so the client's promise settles)
  const c2 = await client(), many = await Promise.all(Array.from({ length: 700 }, () => c2.q({ t: 'get', path: 'rooms/ABC-234' })));
  assert(many.some(x => x.code === 'rate-limited'), 'rate limit hits'); assert(many.every(x => x.t === 'ack' || x.code === 'rate-limited'), 'every request answered by id'); c2.close();
  assert.equal((await c.q({ t: 'set', path: 'rooms/ABC-234', data: { base: 6, S: { pl: [], seq: 7, over: true } } })).t, 'ack');   // ended: not on the admin list
  const seven = (await c.q({ t: 'dice', room: ROOM, seq: 7 })).d;
  r = await c.q({ t: 'get', path: 'dice/' + ROOM }); assert.equal(r.code, 'invalid-argument', 'dice log must not be readable as a doc');
  r = await c.q({ t: 'set', path: 'dice/' + ROOM, data: { next: 1, log: [] } }); assert.equal(r.code, 'invalid-argument', 'dice log must not be writable');
  c.close(); srv.kill(); await sleep(300);   // SIGTERM: the server saves before exiting
  srv = await server({ ADMIN_TOKEN: 's3cret' }); c = await client(); await c.q({ t: 'join', room: ROOM });
  assert.equal((await c.q({ t: 'hello', dev: 'dev1', tok: 'another-token-0002' })).code, 'permission-denied', 'device binding survives restart');
  assert.equal((await c.q({ t: 'hello', dev: 'd1', tok: 'token-of-d1-xxxx' })).t, 'ack');
  await c.q({ t: 'set', path: 'rooms/XYZ-789', data: { S: { pl: [{ n: 'Ali', cash: 1500 }], round: 3 } } });
  await c.q({ t: 'set', path: 'rooms/OVR-111', data: { S: { pl: [{ n: 'Old' }], over: true } } });
  await c.q({ t: 'set', path: 'rooms/XSS-111', data: { S: { pl: [{ n: '<img src=x onerror=alert(1)>', cash: '<b>1</b>' }], round: '<script>alert(2)</script>', lobby: '<i>' } } });
  assert.equal((await adm('')).status, 401, 'admin needs a password'); assert.equal((await adm('wrong')).status, 401, 'wrong password refused');
  assert.equal((await adm('someone:s3cret')).status, 401, 'only the admin user');
  r = await fetch(`http://127.0.0.1:${PORT}/admin`, { headers: { authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64') } });
  const html = await r.text(), csp = r.headers.get('content-security-policy') || '';
  assert(!/<img|<script>alert|<b>1|<i>/.test(html) && html.includes('&#60;img src=x'), 'admin page escapes room data');
  assert(/script-src 'nonce-/.test(csp) && !/unsafe-inline/.test(csp) && !/onsubmit=/.test(html), 'admin page has a CSP without inline handlers');
  assert.equal((await c.q({ t: 'set', path: 'rooms/XSS-111/claims/d1', data: { seat: 0 } })).t, 'ack');
  await c.q({ t: 'set', path: 'rooms/XSS-111', data: { S: { pl: [], over: true } } });   // no seq stored: accepted; ended rooms are not listed
  r = await (await adm('s3cret')).json(); assert.deepEqual(r.map(x => [x.code, x.round, x.online]), [['XYZ-789', 3, 0]], 'admin lists open rooms with online count, not ended ones');
  const del = (h = {}) => fetch(`http://127.0.0.1:${PORT}/admin/delete`, { method: 'POST', redirect: 'manual', body: 'code=XYZ-789', headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64'), ...h } });
  assert.equal((await del({ origin: 'https://evil.example' })).status, 403, 'cross-site delete refused');
  assert.equal((await adm('s3cret')).status, 200); assert.equal((await del()).status, 303);
  assert.deepEqual(await (await adm('s3cret')).json(), [], 'room deleted');
  // game settings: /config.json is {} until the admin saves; bad input is refused; cross-site refused; reset clears
  assert.deepEqual(await (await fetch(`http://127.0.0.1:${PORT}/config.json`)).json(), {}, 'no config saved yet');
  const cfgPost = (body, h = {}) => fetch(`http://127.0.0.1:${PORT}/admin/config`, { method: 'POST', redirect: 'manual', body, headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64'), ...h } });
  const good = 'lengths=15,0&cash=2500,1500&r_cash=2500&r_jp=on&p0_en=%3Cb%3EBig&p0_ar=&p0_h=2&p0_c=1&p0_lvl=hard&p0_len=15&p0_cash=1500&p0_go2=on&p1_en=';
  assert.equal((await cfgPost(good, { origin: 'https://evil.example' })).status, 403, 'cross-site config refused');
  assert.equal((await cfgPost(good, { origin: 'null' })).status, 403, 'Origin: null refused, server stays up');
  assert.equal((await cfgPost(good.replace('p0_h=2', 'p0_h=8'))).status, 400, 'more than 8 seats refused');
  assert.equal((await cfgPost(good.replace('p0_len=15', 'p0_len=40').replace('p0_cash=1500', 'p0_cash=1700'))).status, 303);
  r = (await (await fetch(`http://127.0.0.1:${PORT}/config.json`)).json()).presets[0];
  assert.deepEqual([r.limit, r.hr.cash], [15, 1500], 'removed length / cash moves to the nearest choice');
  assert.equal((await cfgPost(good.replace('cash=2500,1500', 'cash=abc'))).status, 400, 'bad cash list refused');
  assert.equal((await cfgPost(good)).status, 303);
  r = await (await fetch(`http://127.0.0.1:${PORT}/config.json`)).json();
  assert.deepEqual(r, { lengths: [15, 0], cash: [2500, 1500], rules: { cash: 2500, jp: true, ev: false, go2: false, auc: false, jr: false },
    presets: [{ en: '<b>Big', ar: '<b>Big', h: 2, c: 1, lvl: 'hard', limit: 15, hr: { cash: 1500, jp: false, ev: false, go2: true, auc: false, jr: false } }] }, 'config saved');
  const ahtml = await (await fetch(`http://127.0.0.1:${PORT}/admin`, { headers: { authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64') } })).text();
  assert(ahtml.includes('&#60;b&#62;Big') && !ahtml.includes('<b>Big'), 'admin settings form escapes preset names');
  assert.equal((await cfgPost('reset=1')).status, 303); assert.deepEqual(await (await fetch(`http://127.0.0.1:${PORT}/config.json`)).json(), {}, 'reset to built-in');
  assert.equal((await c.q({ t: 'get', path: 'rooms/XYZ-789' })).data, null, 'room doc gone');
  assert.equal((await c.q({ t: 'set', path: 'rooms/XYZ-789', data: { S: { pl: [], seq: 99 } } })).code, 'gone', 'a late write does not bring a deleted room back');
  assert.deepEqual((await c.q({ t: 'dice', room: ROOM, seq: 7 })).d, seven, 'log survives restart');
  assert.equal((await c.q({ t: 'roll', room: ROOM })).seq, 33, 'seq continues after restart');
  assert.equal((await c.q({ t: 'dice', room: ROOM, seq: 999 })).code, 'not-found');
  assert.equal((await c.q({ t: 'dice', room: 'spg-zzz-999', seq: 1 })).code, 'not-joined');
  // crash (no save on exit): the roll counter must not go back
  assert.equal((await c.q({ t: 'roll', room: ROOM })).seq, 34); srv.kill('SIGKILL'); await sleep(300); srv = await server(); c = await client(); await c.q({ t: 'join', room: ROOM });
  assert.equal((await c.q({ t: 'roll', room: ROOM })).seq, 35, 'roll counter survives a crash right after a roll');
  await c.q({ t: 'leave', room: ROOM }); assert.equal((await c.q({ t: 'roll', room: ROOM })).code, 'not-joined', 'roll after leave must be refused');
  c.close(); srv.kill(); await sleep(300);
  // an unreadable docs.json is moved aside, not overwritten
  fs.writeFileSync(path.join(DATA, 'docs.json'), '{broken'); srv = await server(); srv.kill(); await sleep(300);
  assert(fs.readdirSync(DATA).some(f => f.startsWith('docs.json.bad-')), 'bad docs.json kept aside');
  fs.rmSync(DATA, { recursive: true, force: true }); console.log('server: all checks passed');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1) });
