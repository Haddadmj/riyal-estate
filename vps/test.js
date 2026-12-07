// Server dice test: run with `npm test` in vps/. Starts server.js on a spare port with a temp data dir, twice (to check the roll log survives a restart).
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
  r = await c.q({ t: 'roll', room: ROOM }); assert.equal(r.code, 'not-joined', 'roll before join must be refused');
  await c.q({ t: 'join', room: ROOM });
  for (let i = 1; i <= 30; i++) { r = await c.q({ t: 'roll', room: ROOM }); assert.equal(r.seq, i); assert(r.d.length === 2 && r.d.every(x => Number.isInteger(x) && x >= 1 && x <= 6), 'dice 1-6') }
  const seven = (await c.q({ t: 'dice', room: ROOM, seq: 7 })).d;
  r = await c.q({ t: 'get', path: 'dice/' + ROOM }); assert.equal(r.code, 'invalid-argument', 'dice log must not be readable as a doc');
  r = await c.q({ t: 'set', path: 'dice/' + ROOM, data: { next: 1, log: [] } }); assert.equal(r.code, 'invalid-argument', 'dice log must not be writable');
  c.close(); await sleep(1200); srv.kill(); await sleep(300);   // 1.2 s: let the debounced save finish
  srv = await server({ ADMIN_TOKEN: 's3cret' }); c = await client(); await c.q({ t: 'join', room: ROOM });
  await c.q({ t: 'set', path: 'rooms/XYZ-789', data: { S: { pl: [{ n: 'Ali', cash: 1500 }], round: 3 } } });
  await c.q({ t: 'set', path: 'rooms/OVR-111', data: { S: { pl: [{ n: 'Old' }], over: true } } });
  assert.equal((await adm('')).status, 401, 'admin needs a password'); assert.equal((await adm('wrong')).status, 401, 'wrong password refused');
  assert.equal((await adm('someone:s3cret')).status, 401, 'only the admin user');
  r = await (await adm('s3cret')).json(); assert.deepEqual(r.map(x => [x.code, x.round, x.online]), [['XYZ-789', 3, 0]], 'admin lists open rooms with online count, not ended ones');
  const del = (h = {}) => fetch(`http://127.0.0.1:${PORT}/admin/delete`, { method: 'POST', redirect: 'manual', body: 'code=XYZ-789', headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64'), ...h } });
  assert.equal((await del({ origin: 'https://evil.example' })).status, 403, 'cross-site delete refused');
  assert.equal((await adm('s3cret')).status, 200); assert.equal((await del()).status, 303);
  assert.deepEqual(await (await adm('s3cret')).json(), [], 'room deleted');
  assert.equal((await c.q({ t: 'get', path: 'rooms/XYZ-789' })).data, null, 'room doc gone');
  assert.deepEqual((await c.q({ t: 'dice', room: ROOM, seq: 7 })).d, seven, 'log survives restart');
  assert.equal((await c.q({ t: 'roll', room: ROOM })).seq, 31, 'seq continues after restart');
  assert.equal((await c.q({ t: 'dice', room: ROOM, seq: 999 })).code, 'not-found');
  assert.equal((await c.q({ t: 'dice', room: 'spg-zzz-999', seq: 1 })).code, 'not-joined');
  await c.q({ t: 'leave', room: ROOM }); assert.equal((await c.q({ t: 'roll', room: ROOM })).code, 'not-joined', 'roll after leave must be refused');
  c.close(); srv.kill(); fs.rmSync(DATA, { recursive: true, force: true }); console.log('server dice: all checks passed');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1) });
