// The game's own rules (game/src), run on the server without a screen. engine.js is generated from this file by build_vps.py: never edit it by hand.
// One game is loaded at a time (S); every call is synchronous, so rooms never mix.
'use strict';
const crypto = require('crypto');
module.exports = (() => {
const Math = Object.create(globalThis.Math, { random: { value: () => crypto.randomInt(2 ** 32) / 2 ** 32 } });   // dice, decks and computers: not predictable
const el = { dataset: {}, style: {}, head: null, appendChild() {}, addEventListener() {} }; el.head = el;
const document = { ...el, head: el, getElementById: () => el, createElement: () => ({ ...el }) }, window = {}, localStorage = { getItem: () => null, setItem() {} };
const SFX = { play() {} }, ANIM = { on: false }, NETX = {}; let UNDO = null, UIQ, said = null, changed = false;
const fxDice = () => { UIQ.dice = true }, fxPath = (...x) => UIQ.path.push(x), fxTx = (f, t, n) => { if (n > 0) UIQ.tx.push([f, t, n]) };
const go = () => { changed = true }, close = () => {}, open = () => {}, showWin = () => {}, toast = (en, ar) => { said = [en, ar] };
const cpuCard = () => applyCard();
/*GAME*/
const int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const lands = v => Array.isArray(v) && v.length <= 40 && v.every(i => int(i, 0, 39)) ? [...new Set(v)] : null;
const seatOf = dev => S.pl.findIndex(q => q.dev === dev);
const cleanName = v => clean(v).replace(/&[a-z#0-9]+;/gi, '').trim().slice(0, 16);
NET.mine = pid => !!S.pl[pid] && !S.pl[pid].cpu && !S.pl[pid].out && S.pl[pid].dev === NET.dev;

// a move sent by device `dev`; true if the rules allowed it
function act(dev, x, arg) {
  const k = seatOf(dev), q = S.pl[k]; NET.dev = dev;
  if (S.over || typeof x !== 'string') return false;
  if (S.hostDev === dev) { let m;
    if (x === 'netstart') { if (!S.lobby || S.pl.some(p => !p.cpu && !p.dev)) return false;
      S.lobby = false; say(`Online game started! ${nm(P())} goes first.`, `بدأت اللعبة أونلاين! يبدأ ${nm(P())}.`); go(); return true }
    if ((m = x.match(/^netcpu(\d)$/))) { const p = S.pl[+m[1]]; if (!S.lobby || !p || p.dev || p.cpu) return false;
      p.cpu = true; p.n = 'Computer ' + (+m[1] + 1); go(); return true } }
  if (x === 'look') return !!arg && setLook(k, arg.tok, arg.col) && (go(), true);
  if (!q || q.cpu || q.out || S.lobby) return false;
  if (/^(aupass|aub(10|50|100)|tyes|tno|tcounter|tcancel)$/.test(x)) {
    if (x.startsWith('au') ? !S.auc || aucBidder() !== k : !S.trade || (x === 'tcancel' ? S.trade.from : S.trade.to) !== k || (S.trade.ctr && x === 'tyes')) return false;
    EXT_ACTS.some(f => f(x)); TB = null; return changed }
  if (x === 'trgo') { const t0 = S.trade, ctr = !!t0 && !!t0.ctr && t0.to === k, a = arg || {}, give = lands(a.give), get = lands(a.get);
    if (!(ctr ? a.to === t0.from : !t0 && !S.auc && k === S.cur && ['roll', 'end', 'debt'].includes(S.ph))) return false;
    if (!give || !get || !int(a.to, 0, S.pl.length - 1) || a.to === k || !int(a.cashGive, 0, 1e9) || !int(a.cashGet, 0, 1e9) || !(give.length || get.length || a.cashGive || a.cashGet)) return false;
    const t = { from: k, to: a.to, give, get, cashGive: a.cashGive, cashGet: a.cashGet }; S.trade = null;
    if (!tradeValid(t)) say('That trade is no longer possible.', 'لم تعد هذه الصفقة ممكنة.'); proposeTrade(t); go(); return true }
  return k === S.cur && turnAct(x);
}
// the computers' next move, or the end of a person's bidding time
function step() {
  if (S.auc) { const b = aucBidder(); return aucAct(b, S.pl[b].cpu ? cpuBidStep(b) : 0) }
  if (S.trade) { const t = S.trade, c = S.pl[t.to]; if (!c.cpu) return; const r = cpuEval(t.to, t); S.trade = null;
    if (r.ok && tradeValid(t)) applyTrade(t);
    else { if (t.cpuInit) S.decl[t.from + '-' + t.key] = S.round + 4;
      say(`${nm(c)} declined the trade: ${r.why ? r.why[0] : 'not possible.'}`, `${nm(c)} رفض الصفقة: ${r.why ? r.why[1] : 'غير ممكنة.'}`) }
    return go() }
  cpuAct();
}
// ms until step() is due, 0 = the game waits for a person
function due() {
  if (S.over || S.lobby) return 0;
  if (S.auc) return S.pl[aucBidder()].cpu ? 650 : AUC_SECS * 1000 + 1500;
  if (S.trade) return S.pl[S.trade.to].cpu ? 600 : 0;
  return !P().cpu ? 0 : S.ph === 'card' ? 2300 : S.ph === 'roll' ? 700 : 950;
}
function claim(dev, seat, name, away) {   // away(dev): that seat's device is not connected
  const p = int(seat, 0, S.pl.length - 1) && S.pl[seat]; if (!p || seatOf(dev) >= 0 || (p.cpu && !p.tko) || (p.dev && !away(p.dev))) return false;
  p.dev = dev; if (p.tko) { p.cpu = false; delete p.tko } p.n = cleanName(name) || p.n;
  say(`${nm(p)} joined the room.`, `${nm(p)} انضم إلى الغرفة.`); go(); return true }
function takeOver(k, left) { const p = S.pl[k]; if (!p || p.cpu || p.out || S.over || S.lobby) return false; p.cpu = true; p.tko = 1;
  if (left) say(`${nm(p)} left the game — the computer plays for them.`, `غادر ${nm(p)} اللعبة — يلعب الكمبيوتر عنه.`);
  else say(`${nm(p)} is away — the computer plays for them until they're back.`, `${nm(p)} غير متصل — يلعب الكمبيوتر عنه حتى يعود.`); go(); return true }
function back(k) { const p = S.pl[k]; if (!p || !p.tko) return false; p.cpu = false; delete p.tko; if (!S.over) say(`${nm(p)} is back.`, `عاد ${nm(p)}.`); go(); return true }
function host(k) { S.hostDev = S.pl[k].dev; say(`The host left — ${nm(S.pl[k])} is now hosting.`, `غادر المضيف — ${nm(S.pl[k])} هو المضيف الآن.`); go(); return true }
const restore = s => { S = structuredClone(s); go(); return true };

function create(dev, code, a) {   // a: what the create-room screen sends; null if it makes no sense
  const L = a && a.seats, r = (a && a.rules) || {};
  if (!Array.isArray(L) || L.length < 2 || L.length > MAXP || !L.every(c => c && typeof c === 'object') || !int(a.limit, 0, 200) || !int(r.cash, 100, 1e5)) return null;
  const pick = (f, n) => L.every((c, i) => int(c[f], 0, n - 1) && L.findIndex(d => d[f] === c[f]) === i), tk = pick('t', D.toks.length), cl = pick('c', PCOL.length);
  SHUF = a.shuf !== false; const rules = { cash: r.cash }; for (const k of Object.keys(RDEF)) if (k !== 'cash') rules[k] = !!r[k];
  S = newState(playOrder(L.map((c, i) => ({ n: cleanName(c.n) || 'Player ' + (i + 1), cpu: i > 0 && !!c.cpu, lvl: Object.hasOwn(LV, c.lvl) ? c.lvl : 'normal', dev: i ? null : dev, t: tk ? c.t : i, c: cl ? c.c : i }))), a.limit, rules);
  Object.assign(S, { code, hostDev: dev, lobby: true, seq: 1 }); say(`Room ${code} created — waiting for players.`, `أُنشئت الغرفة ${code} — بانتظار اللاعبين.`); return S }

// run fn on a copy of the state: { S, q, toast } with the new state and its animations, or null if nothing changed. A crash leaves the stored game as it was.
function run(state, fn) {
  S = structuredClone(state); UIQ = { dice: false, path: [], tx: [] }; said = null; changed = false; TB = null;
  const ok = fn(); return ok !== false && changed ? { S, q: UIQ, toast: said } : null }
const usable = s => { const c = structuredClone(s); return validS(c) && ['ch', 'cc'].every(k => c.decks && Array.isArray(c.decks[k])) && !!c.decl && c.pl.some(p => !p.out) };   // a stored room the rules can run
// what players may see: not the order of the card decks, nor how high the computers will bid
const view = s => ({ ...s, decks: undefined, auc: s.auc && { ...s.auc, val: {} } });
return { act, step, due: s => { S = s; return due() }, claim, takeOver, back, host, restore, create, run, usable, view, validS };
})();
