// Server test: run with `npm test` in vps/. Starts server.js on a spare port with a temp data dir, several times (to check data survives a restart).
'use strict';
const { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), W = require('ws'), game = require('./engine');
const PORT = 18000 + (process.pid % 1000), DATA = fs.mkdtempSync(path.join(os.tmpdir(), 'spg-test-'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function server(extra = {}) {
  const p = spawn(process.execPath, [path.join(__dirname, 'server.js')], { env: { ...process.env, PORT, DATA_DIR: DATA, ADMIN_TOKEN: '', ...extra }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) { try { if ((await fetch(`http://127.0.0.1:${PORT}/healthz`)).ok) return p } catch (e) {} await sleep(100) }
  p.kill(); throw new Error('server did not start');
}
function client() {
  return new Promise((res, rej) => { const w = new W(`ws://127.0.0.1:${PORT}/ws`), pend = {}, docs = []; let id = 1;
    w.on('message', r => { const m = JSON.parse(r); if (m.t === 'doc') docs.push(m.data); if (pend[m.id]) { pend[m.id](m); delete pend[m.id] } });
    w.on('error', rej); w.on('open', () => res({ q: m => new Promise(ok => { const i = id++; pend[i] = ok; w.send(JSON.stringify({ ...m, id: i })) }), docs, close: () => w.close() })) });
}
// the shipped page's check of a received game state: markup in any field that is not escaped refuses the whole state
function stateChecks() {
  const { validS } = game;
  const pl = n => ({ n, cpu: false, lvl: 'normal', dev: 'dev_-1', cash: 1500, pos: 0, free: ['ch'], out: false, col: '#0d7a5f', tok: 1 });
  const state = () => ({ pl: [pl('<b>Ali & "Co"'), pl('سارة')], own: Array(40).fill(-1), h: Array(40).fill(0), m: Array(40).fill(false), cur: 0, seq: 1, ph: 'roll', dice: [3, 4], round: 1, limit: 20, bh: 32, bt: 12, code: 'ABC-234', hostDev: 'dev_-1',
    log: [{ en: "Ali's turn. — <i>x", ar: 'دور' }], msg: { en: 'a', ar: 'b' }, debt: { amt: 50, to: 'all' }, pend: { k: 'ch', idx: 1 }, auc: { i: 1, bid: 0, lead: -1, in: [0, 1], turn: 0, val: {} }, trade: { from: 0, to: 1, give: [], get: [1], cashGive: 5, cashGet: 0, key: 1 }, hist: [[1500, 1500]], stat: [{ rentIn: 1 }, {}], decl: { '0-1': 4 } });
  const ok = state(); assert(validS(ok), 'a normal game state is accepted'); assert(!/[<>]/.test(ok.log[0].en), 'log text loses its markup');
  const X = '<img src=x onerror=alert(1)>';
  for (const p of ['round', 'limit', 'bh', 'bt', 'offer', 'ph', 'code', 'newField', 'debt.amt', 'auc.bid', 'trade.cashGive', 'trade.give.0', 'stat.0.rentIn', 'hist.0.0', 'm.3', 'pl.0.lvl', 'pl.0.jt', 'pl.1.free.0']) {
    const s = state(), ks = p.split('.'), last = ks.pop(); ks.reduce((o, k) => o[k], s)[last] = X; assert(!validS(s), 'markup refused in ' + p) }
}
const seats = (...cpu) => ({ seats: cpu.map((c, i) => ({ n: 'P' + i, cpu: !!c, lvl: c || undefined, t: i, c: i })), limit: 0, rules: { cash: 1500, jp: true, auc: true, ev: true }, shuf: false });
// a running game with devices a, b, c on the seats that are not computers
function started(...cpu) { let S = game.create('a', 'ABC-234', seats(...cpu)); cpu.forEach((c, i) => { if (i && !c) S = game.run(S, () => game.claim('abcdefgh'[i], i, '', () => false)).S });
  return game.run(S, () => game.act('a', 'netstart')).S }
const on = (S, over) => ({ ...structuredClone(S), ...over });
function ruleChecks() {
  const S = started(0, 0, 0), no = (s, dev, x, arg, why) => assert.equal(game.run(s, () => game.act(dev, x, arg)), null, why), yes = (s, dev, x, arg) => { const r = game.run(s, () => game.act(dev, x, arg)); assert(r, x + ' accepted'); return r.S };
  for (const x of ['end', 'buy', 'skip', 'cardok', 'paydebt', 'bankrupt', 'jpay', 'jcard', 'aub100', 'tyes', 'undo', 'b1', 'm1', 'm99', 'netstart', 'netcpu1', '__proto__', '']) no(S, 'a', x, null, x + ' refused before the roll');
  no(S, 'b', 'roll', null, 'not your turn'); no(S, 'zz', 'roll', null, 'not in the game'); no(S, null, 'roll', null, 'no device'); assert(yes(S, 'a', 'roll').log.length > S.log.length);
  const own = S.own.slice(); own[1] = 0; own[3] = 0; own[6] = 1; const T = on(S, { own }), deal = o => ({ to: 1, give: [], get: [6], cashGive: 100, cashGet: 0, ...o });
  no(on(S, { ph: 'buy', offer: 39, pl: S.pl.map(p => ({ ...p, cash: 10 })) }), 'a', 'buy', null, 'cannot buy without the money');
  no(on(T, { h: T.h.map((h, i) => i === 1 ? 1 : h) }), 'a', 'b1', null, 'build evenly'); no(T, 'a', 'm6', null, 'not your land'); no(T, 'b', 'm6', null, 'only on your turn');
  let r = yes(T, 'a', 'b1'); assert.deepEqual([r.h[1], r.bh, r.pl[0].cash], [1, 31, 1450]); r = yes(T, 'a', 'm1'); assert.equal(r.pl[0].cash, 1530); no(r, 'a', 'm1', null, 'mortgaged once');
  // trades: only the shape the page sends, and only what each side has
  for (const bad of [{ cashGive: -500 }, { cashGive: 0.5 }, { cashGive: '100' }, { cashGet: NaN }, { to: 0 }, { to: 7 }, { get: [99] }, { get: 'x' }, { get: [], cashGive: 0 }]) no(T, 'a', 'trgo', deal(bad), 'trade refused: ' + JSON.stringify(bad));
  no(T, 'b', 'trgo', deal({ to: 0, get: [1] }), 'offers only on your turn');
  for (const bad of [{ cashGive: 5000 }, { get: [3] }, { give: [6] }]) { r = yes(T, 'a', 'trgo', deal(bad)); assert(!r.trade && r.own + '' === own + '', 'impossible trade dropped') }
  r = yes(T, 'a', 'trgo', deal({ key: 1, cpuInit: true, from: 1 })); assert(r.trade && r.trade.from === 0 && !r.trade.cpuInit); no(r, 'a', 'tyes', null, 'cannot accept your own offer'); no(r, 'c', 'tyes', null, 'nor someone else\'s'); no(r, 'a', 'roll', null, 'the game waits for the answer');
  const done = yes(r, 'b', 'tyes'); assert.deepEqual([done.own[6], done.pl[0].cash, done.pl[1].cash], [0, 1400, 1600]);
  const c = yes(r, 'b', 'tcounter'); no(c, 'b', 'trgo', deal({ to: 2 }), 'a counter-offer goes back to the same player'); r = yes(c, 'b', 'trgo', { to: 0, give: [6], get: [], cashGive: 0, cashGet: 300 }); assert.equal(yes(r, 'a', 'tyes').pl[1].cash, 1800);
  // auction: only the bidder, only the three steps, never above the cash
  const A = on(S, { ph: 'auction', auc: { i: 5, bid: 0, lead: -1, in: [1, 2, 0], turn: 0, val: { 2: 777 } } });
  for (const x of ['aub0.5', 'aub-50', 'aub7', 'aub1000', 'aub']) no(A, 'b', x, null, x); no(A, 'a', 'aub10', null, 'not the bidder'); assert.equal(yes(A, 'b', 'aub100').auc.bid, 100);
  const v = JSON.stringify(game.view(A)); assert(!v.includes('decks') && !v.includes('777'), 'card order and computer limits are not sent out');
  assert(!game.usable(on(S, { pl: S.pl.map(p => ({ ...p, out: true })) })) && !game.usable(on(S, { decks: null })) && game.usable(S));
  assert(game.run(S, () => game.takeOver(1)) && !game.run(S, () => game.claim('d', 1, '', () => false)) && game.run(S, () => game.claim('d', 1, '', () => true)), 'a seat is taken only when its device is away');
  for (const bad of [null, {}, { ...seats(0), seats: [{}] }, { ...seats(0, 0), rules: { cash: 1e9 } }, { ...seats(0, 0), limit: 1.5 }, { ...seats(0, 0), seats: [null, null] }]) assert.equal(game.create('a', 'ABC-234', bad), null);
}
// random and hostile moves from every device: whatever is accepted leaves a legal game, and a refusal changes nothing
function fuzz(games) { let moves = 0, over = 0, trades = 0; const R = n => Math.random() * n | 0, any = L => L[R(L.length)];
  const X = ['roll', 'jroll', 'jpay', 'jcard', 'buy', 'buy', 'skip', 'cardok', 'end', 'paydebt', 'bankrupt', 'aupass', 'aub10', 'aub50', 'aub100', 'tyes', 'tno', 'tcounter', 'tcancel'];
  for (let g = 0; g < games; g++) { let S = started(0, 0, g % 2 && 'hard', g % 3 && 'normal'); S.limit = 6;   // short, so that games finish
    for (let n = 0; n < 6000 && !S.over; n++) { const who = S.auc ? S.auc.in[S.auc.turn % S.auc.in.length] : S.trade ? S.trade.to : S.cur, dev = R(4) ? S.pl[who].dev : any(['a', 'b', 'zz']), x = R(5) ? any(X) : R(3) ? any(['b', 's', 'm', 'u']) + R(42) : 'trgo', to = R(5);
      const arg = { to, give: S.own.map((o, i) => i).filter(i => !R(25)), get: S.own.map((o, i) => i).filter(i => S.own[i] === to && !R(3)), cashGive: any([0, 50, 300, -10, 1e8]), cashGet: any([0, 20, 5000]) };
      const cpu = game.due(S) && !R(4), before = JSON.stringify(S), r = game.run(S, cpu ? game.step : () => game.act(dev, x, arg)); assert.equal(JSON.stringify(S), before); if (!r) continue;
      const N = r.S; moves++; if (N.stat.some((s, i) => s.trades > S.stat[i].trades)) trades++;
      assert(N.pl.every(p => Number.isInteger(p.cash) && p.cash >= 0 && !(p.out && p.cash)), 'whole, non-negative money'); assert(game.usable(N), 'valid state after ' + x);
      const b = N.h.reduce((t, h) => [t[0] + (h === 5), t[1] + (h < 5 ? h : 0)], [0, 0]); assert.deepEqual([N.bt + b[0], N.bh + b[1]], [12, 32], 'buildings add up after ' + x);
      const total = s => s.pl.reduce((t, p) => t + p.cash, 0); if (!cpu && /^t|^end$|^cardok$/.test(x) === false && !['roll', 'jroll', 'bankrupt'].includes(x) && x[0] !== 's' && x[0] !== 'm') assert(total(N) <= total(S), x + ' made no money');
      if (x === 'tyes' && !cpu) assert(total(N) <= total(S), 'a trade makes no money'); S = N } if (S.over) over++ }
  assert(over > games / 4 && trades, `games finish (${over}) and trades happen (${trades})`); return moves }
(async () => {
  stateChecks(); ruleChecks(); fuzz(20);
  let srv = await server(), c = await client(), r;
  r = await fetch(`http://127.0.0.1:${PORT}/`); const page = await r.text(), pcsp = r.headers.get('content-security-policy') || '', scripts = [...page.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)];
  assert(scripts.length >= 3 && scripts.every(m => pcsp.includes(`'sha256-${require('crypto').createHash('sha256').update(m[1]).digest('base64')}'`)), 'every script of the page is allowed by hash');
  assert(!/unsafe/.test(pcsp.match(/script-src [^;]*/)[0]), 'no other inline script runs');
  const adm = auth => fetch(`http://127.0.0.1:${PORT}/admin?json`, auth ? { headers: { authorization: 'Basic ' + Buffer.from((auth.includes(':') ? '' : 'mohammad:') + auth).toString('base64') } } : {});
  assert.equal((await adm('')).status, 404, 'admin page off without ADMIN_TOKEN');
  r = await fetch(`http://127.0.0.1:${PORT}/%E0%A4%A`); assert.equal(r.status, 400, 'malformed URL -> 400');
  assert.equal(await (await fetch(`http://127.0.0.1:${PORT}/healthz`)).text(), 'ok', 'server still alive after a malformed URL');
  // device ids: proven by a secret token, first token owns the id; presence and writes carry only the proven id
  const TOK = 'secret-token-0001';
  assert.equal((await c.q({ t: 'hello', dev: 'dev1', tok: TOK })).t, 'ack');
  const c3 = await client(); assert.equal((await c3.q({ t: 'hello', dev: 'dev1', tok: 'another-token-0002' })).code, 'permission-denied', 'someone else\'s device id refused');
  await c3.q({ t: 'join', room: 'spg-zzz-999' }); r = await c3.q({ t: 'pres', room: 'spg-zzz-999', data: { spg: { dev: 'dev1' } } }); assert.equal(r.t, 'ack');
  // rooms: made by the server, changed only by moves it checks
  assert.equal((await c3.q({ t: 'act', x: 'create', arg: seats(0, 0) })).code, 'permission-denied', 'no room without a proven device');
  assert.equal((await c.q({ t: 'act', x: 'create', arg: { seats: [] } })).code, 'invalid-argument');
  const code = (await c.q({ t: 'act', x: 'create', arg: seats(0, 0) })).code, ROOM = 'spg-' + code.toLowerCase(), doc = 'rooms/' + code; assert(/^[A-Z]{3}-[2-9]{3}$/.test(code));
  const get = async () => (await c.q({ t: 'get', path: doc })).data.S, move = (who, x, seq, arg) => who.q({ t: 'act', code, x, seq, arg });
  for (const t of ['set', 'roll', 'csub']) assert.equal((await c.q({ t, path: doc, room: ROOM, data: { base: 1, S: { ...await get(), seq: 99 } } })).code, 'unknown', t + ': the old way to write a room is gone');
  assert.equal((await c.q({ t: 'get', path: 'devs/dev1' })).code, 'invalid-argument', 'only rooms can be read');
  let f = await client(); await f.q({ t: 'hello', dev: 'dev2', tok: 'token-of-dev2-xxxx' }); f.q({ t: 'sub', path: doc }); await c.q({ t: 'join', room: ROOM }); await f.q({ t: 'join', room: ROOM });
  assert.equal((await move(c, 'netstart', 1)).code, 'refused', 'not before everyone is seated'); assert.equal((await move(f, 'claim', 1, { seat: 0 })).code, 'refused', 'a connected player keeps the seat');
  assert.equal((await move(f, 'claim', 1, { seat: 1, name: '<b>Sara</b>' })).t, 'ack'); assert.equal((await get()).pl[1].n, 'Sara'); assert.equal((await move(f, 'netstart', 2)).code, 'refused', 'only the host starts');
  assert.equal((await move(c, 'netstart', 2)).t, 'ack'); let S = await get(); assert(!S.lobby && !S.decks && S.seq === 3);
  assert.equal((await move(f, 'roll', 3)).code, 'refused', 'not your turn'); assert.equal((await move(c3, 'roll', 3)).code, 'permission-denied', 'no proven device');
  const two = await Promise.all([move(c, 'roll', 3), move(c, 'roll', 3)]); assert.deepEqual(two.map(x => x.code || x.t), ['ack', 'stale'], 'a double tap rolls once');
  S = await get(); assert.equal(S.seq, 4); assert(f.docs.length && f.docs.at(-1).S.seq === 4 && f.docs.at(-1).q.dice && !f.docs.at(-1).S.decks, 'the other player is sent the move');
  // undo: the last buy / build of the same player only
  assert.equal((await move(c, 'undo', S.seq)).code, 'refused', 'a roll cannot be undone'); c3.close();
  // rate limit: the error carries the request id (so the client's promise settles)
  const c2 = await client(), many = await Promise.all(Array.from({ length: 700 }, () => c2.q({ t: 'get', path: doc })));
  assert(many.some(x => x.code === 'rate-limited'), 'rate limit hits'); assert(many.every(x => x.t === 'ack' || x.code === 'rate-limited'), 'every request answered by id'); c2.close();
  c.close(); f.close(); srv.kill(); await sleep(300);   // SIGTERM: the server saves before exiting
  // rooms the next start finds in the file: an open one, an ended one, one with a hostile name, a broken one, and one ready for undo and for computers
  const store = JSON.parse(fs.readFileSync(path.join(DATA, 'docs.json'))), put = (k, s) => { store['rooms/' + k] = { data: { code: k, S: { ...s, code: k } }, at: Date.now() } }, G = started(0, 0);
  assert.equal(store[doc].data.S.seq, 4, 'the game is saved'); delete store[doc];
  put('XYZ-789', on(G, { round: 3 })); put('QVR-222', on(G, { over: true })); put('XSS-222', on(G, { round: 1, pl: G.pl.map(p => ({ ...p, n: '<img src=x onerror=alert(1)>' })) })); put('BAD-222', on(G, { round: '<script>alert(2)</script>' }));
  put('BUY-222', { ...on(G, { ph: 'buy', offer: 1 }), hostDev: 'dev1', pl: G.pl.map((p, i) => ({ ...p, dev: 'dev' + (i + 1) })) }); store['rooms/OLD-222'] = { data: {}, at: Date.now() };
  fs.writeFileSync(path.join(DATA, 'docs.json'), JSON.stringify(store));
  srv = await server({ ADMIN_TOKEN: 's3cret', AWAY_MS: '900' }); c = await client();
  assert.equal((await c.q({ t: 'hello', dev: 'dev1', tok: 'another-token-0002' })).code, 'permission-denied', 'device binding survives restart');
  assert.equal((await c.q({ t: 'hello', dev: 'dev1', tok: TOK })).t, 'ack');
  const go = (x, seq, k = 'BUY-222') => c.q({ t: 'act', code: k, x, seq }), at = async () => (await c.q({ t: 'get', path: 'rooms/BUY-222' })).data;
  assert.equal((await go('buy', G.seq)).t, 'ack'); let b = await at(); assert.deepEqual([b.S.own[1], b.S.pl[0].cash, b.undo], [0, 1440, true]);
  assert.equal((await go('undo', b.S.seq)).t, 'ack'); b = await at(); assert.deepEqual([b.S.own[1], b.S.pl[0].cash, b.undo, b.S.ph], [-1, 1500, false, 'buy'], 'undo gives land and money back'); assert.equal((await go('undo', b.S.seq)).code, 'refused', 'once');
  assert.equal((await go('roll', G.seq, 'BAD-222')).code, 'refused', 'a stored room that is not a valid game cannot be played'); assert.equal((await go('roll', 1, 'OLD-222')).code, 'not-found'); assert.equal((await go('roll', 1, 'NOP-222')).code, 'not-found');
  assert.equal((await c.q({ t: 'get', path: 'rooms/OLD-222' })).data, null);
  // dev2 stays away: the computer takes the seat and plays it; dev2 comes back and has it again; then the host goes and dev2 hosts
  await c.q({ t: 'join', room: 'spg-buy-222' }); for (let i = 0; i < 40 && !(await at()).S.pl[1].tko; i++) await sleep(100); assert((await at()).S.pl[1].tko, 'computer plays for the missing player');
  f = await client(); await f.q({ t: 'hello', dev: 'dev2', tok: 'token-of-dev2-xxxx' }); await f.q({ t: 'join', room: 'spg-buy-222' }); b = (await at()).S; assert(!b.pl[1].tko && !b.pl[1].cpu, 'back in the seat at once');
  await c.q({ t: 'leave', room: 'spg-buy-222' }); for (let i = 0; i < 40 && (await at()).S.hostDev !== 'dev2'; i++) await sleep(100); assert.equal((await at()).S.hostDev, 'dev2', 'a new host is chosen');
  let s1; for (let i = 0; i < 80; i++) { s1 = (await at()).S; if (s1.pl[0].tko && s1.log.some(l => /P0 (bought|put)/.test(l.en))) break; await sleep(100) } assert(s1.log.some(l => /P0 (bought|put)/.test(l.en)), 'the server plays the computer\'s move'); f.close();
  assert.equal((await adm('')).status, 401, 'admin needs a password'); assert.equal((await adm('wrong')).status, 401, 'wrong password refused');
  assert.equal((await adm('someone:s3cret')).status, 401, 'only the admin user');
  assert(!(await (await adm('s3cret')).json()).some(x => x.code === 'QVR-222'), 'ended games are not listed'); for (const k of ['BUY-222', 'BAD-222']) await fetch(`http://127.0.0.1:${PORT}/admin/delete`, { method: 'POST', redirect: 'manual', body: 'code=' + k, headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64') } });
  r = await fetch(`http://127.0.0.1:${PORT}/admin`, { headers: { authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64') } });
  const html = await r.text(), csp = r.headers.get('content-security-policy') || '';
  assert(!/<img/.test(html) && html.includes('&#60;img src=x'), 'admin page escapes room data');
  assert(/script-src 'nonce-/.test(csp) && !/unsafe-inline/.test(csp) && !/onsubmit=/.test(html), 'admin page has a CSP without inline handlers');
  r = await (await adm('s3cret')).json(); assert.deepEqual(r.map(x => [x.code, x.round, x.online]).sort(), [['XSS-222', 1, 0], ['XYZ-789', 3, 0]], 'admin lists open rooms with online count, not ended ones');
  const del = (h = {}) => fetch(`http://127.0.0.1:${PORT}/admin/delete`, { method: 'POST', redirect: 'manual', body: 'code=XYZ-789', headers: { 'content-type': 'application/x-www-form-urlencoded', authorization: 'Basic ' + Buffer.from('mohammad:s3cret').toString('base64'), ...h } });
  assert.equal((await del({ origin: 'https://evil.example' })).status, 403, 'cross-site delete refused');
  assert.equal((await adm('s3cret')).status, 200); assert.equal((await del()).status, 303);
  assert.deepEqual((await (await adm('s3cret')).json()).map(x => x.code), ['XSS-222'], 'room deleted');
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
  assert.equal((await go('roll', 1, 'XYZ-789')).code, 'not-found', 'a late move does not bring a deleted room back');
  c.close(); srv.kill(); await sleep(300);
  // an unreadable docs.json is moved aside, not overwritten
  fs.writeFileSync(path.join(DATA, 'docs.json'), '{broken'); srv = await server(); srv.kill(); await sleep(300);
  assert(fs.readdirSync(DATA).some(f => f.startsWith('docs.json.bad-')), 'bad docs.json kept aside');
  fs.rmSync(DATA, { recursive: true, force: true }); console.log('server: all checks passed');
})().catch(e => { console.error('FAIL:', e.message); process.exit(1) });
