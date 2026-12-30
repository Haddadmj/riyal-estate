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
const D = {"sp": [{"t": "go", "en": "GO", "ar": "انطلق"}, {"t": "p", "en": "Al-Ahsa", "ar": "الأحساء", "price": 60, "rents": [2, 10, 30, 90, 160, 250], "house": 50, "color": "#8b5a3c", "light": false, "g": 0, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M4 28 Q20 23 36 28Z\" fill=\"#d0bdb1\"/><g transform=\"translate(13 9) scale(0.3)\"><path d=\"M-2 0 Q -6 30 -4 60 L 4 60 Q 1 30 2 0Z\" fill=\"#563725\"/><path d='M-4 6 L 3 9' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 13 L 3 16' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 20 L 3 23' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 27 L 3 30' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 34 L 3 37' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 41 L 3 44' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 48 L 3 51' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 55 L 3 58' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d=\"M0 0 Q -13.787308542170912 -8.431074487337025 -25.60500157831741 -0.5148526193401874\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -10.72462220366569 -14.999026535611552 -19.917155521093427 -12.712477851850025\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -4.788282006559362 -19.155696691002717 -8.892523726467386 -20.43200814043362\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q 4.788282006559363 -19.155696691002717 8.89252372646739 -20.432008140433616\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q 10.724622203665692 -14.999026535611549 19.917155521093427 -12.712477851850021\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q 13.787308542170912 -8.431074487337025 25.60500157831741 -0.5148526193401883\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -13.155696691002717 -10.788282006559362 -24.43200814043362 -4.892523726467385\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -13.155696691002717 -1.2117179934406357 -24.432008140433616 12.892523726467392\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"-3\" cy=\"3\" r=\"2.4\" fill=\"#563725\"/><circle cx=\"3\" cy=\"4\" r=\"2.4\" fill=\"#563725\"/></g><g transform=\"translate(26 11) scale(0.26)\"><path d=\"M-2 0 Q -6 30 -4 60 L 4 60 Q 1 30 2 0Z\" fill=\"#563725\"/><path d='M-4 6 L 3 9' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 13 L 3 16' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 20 L 3 23' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 27 L 3 30' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 34 L 3 37' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 41 L 3 44' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 48 L 3 51' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d='M-4 55 L 3 58' stroke='#fff' stroke-opacity='.5' stroke-width='1'/><path d=\"M0 0 Q -13.787308542170912 -8.431074487337025 -25.60500157831741 -0.5148526193401874\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -10.72462220366569 -14.999026535611552 -19.917155521093427 -12.712477851850025\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -4.788282006559362 -19.155696691002717 -8.892523726467386 -20.43200814043362\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q 4.788282006559363 -19.155696691002717 8.89252372646739 -20.432008140433616\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q 10.724622203665692 -14.999026535611549 19.917155521093427 -12.712477851850021\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q 13.787308542170912 -8.431074487337025 25.60500157831741 -0.5148526193401883\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -13.155696691002717 -10.788282006559362 -24.43200814043362 -4.892523726467385\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><path d=\"M0 0 Q -13.155696691002717 -1.2117179934406357 -24.432008140433616 12.892523726467392\" stroke=\"#563725\" stroke-width=\"3.2\" fill=\"none\" stroke-linecap=\"round\"/><circle cx=\"-3\" cy=\"3\" r=\"2.4\" fill=\"#563725\"/><circle cx=\"3\" cy=\"4\" r=\"2.4\" fill=\"#563725\"/></g></svg>"}, {"t": "cc", "en": "Community Fund", "ar": "صندوق المجتمع", "icon": "<svg viewBox=\"0 0 24 24\" style=\"color:#1f8a8a\"><path d=\"M3 9h18v11H3Z M3 9l2-5h14l2 5 M10 12h4v3h-4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></svg>"}, {"t": "p", "en": "Qatif", "ar": "القطيف", "price": 60, "rents": [4, 20, 60, 180, 320, 450], "house": 50, "color": "#8b5a3c", "light": false, "g": 0, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M5 21 Q20 26 35 21 L32 26 L8 26Z\" fill=\"#563725\"/><path d=\"M20 4V21\" stroke=\"#563725\" stroke-width=\"1.2\"/><path d=\"M21 5 Q31 12 32 20 L21 20Z\" fill=\"#563725\" opacity=\".8\"/><path d=\"M19 9 Q12 15 10 20 L19 20Z\" fill=\"#563725\" opacity=\".5\"/><path d=\"M2 28 Q7 26 12 28 T22 28 T32 28 T42 28\" fill=\"none\" stroke=\"#563725\" stroke-width=\"1\"/></svg>"}, {"t": "tax", "en": "Zakat", "ar": "الزكاة", "amt": 200}, {"t": "st", "en": "Riyadh Metro", "ar": "مترو الرياض", "price": 200, "icon": "<svg viewBox=\"0 0 24 24\"><path d=\"M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-1 4v4h12V7Zm2 8a1.3 1.3 0 1 0 0 .1Zm8 0a1.3 1.3 0 1 0 0 .1ZM7 18l-2 4h2l2-4Zm8 0 2 4h2l-2-4Z\"/></svg>"}, {"t": "p", "en": "Abha", "ar": "أبها", "price": 100, "rents": [6, 30, 90, 270, 400, 550], "house": 50, "color": "#7fc6e8", "light": true, "g": 1, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M2 28 L13 10 L20 18 L27 8 L38 28Z\" fill=\"#4e7a8f\"/><path d=\"M3 4 L37 15\" stroke=\"#4e7a8f\" stroke-width=\".8\"/><rect x=\"17\" y=\"8.5\" width=\"5\" height=\"4\" rx=\".8\" fill=\"#cbe8f5\" stroke=\"#4e7a8f\" stroke-width=\".8\"/><path d=\"M19.5 7.6V8.5\" stroke=\"#4e7a8f\"/></svg>"}, {"t": "ch", "en": "Chance", "ar": "الحظ", "icon": "<svg viewBox=\"0 0 24 24\" style=\"color:#f08a24\"><text x=\"12\" y=\"19\" text-anchor=\"middle\" font-size=\"22\" font-weight=\"900\" font-family=\"PF,serif\" fill=\"currentColor\">?</text></svg>"}, {"t": "p", "en": "Al-Baha", "ar": "الباحة", "price": 100, "rents": [6, 30, 90, 270, 400, 550], "house": 50, "color": "#7fc6e8", "light": true, "g": 1, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M2 28 L16 8 L26 16 L32 11 L38 28Z\" fill=\"#cbe8f5\"/><path d=\"M5 28 L9 14 L13 28Z\" fill=\"#4e7a8f\"/><path d=\"M6 23 L9 19\" stroke=\"#cbe8f5\" stroke-width=\".6\"/><path d=\"M13 28 L17 10 L21 28Z\" fill=\"#4e7a8f\"/><path d=\"M14 23 L17 15\" stroke=\"#cbe8f5\" stroke-width=\".6\"/><path d=\"M22 28 L26 15 L30 28Z\" fill=\"#4e7a8f\"/><path d=\"M23 23 L26 20\" stroke=\"#cbe8f5\" stroke-width=\".6\"/><path d=\"M29 28 L33 18 L37 28Z\" fill=\"#4e7a8f\"/><path d=\"M30 23 L33 23\" stroke=\"#cbe8f5\" stroke-width=\".6\"/></svg>"}, {"t": "p", "en": "Taif", "ar": "الطائف", "price": 120, "rents": [8, 40, 100, 300, 450, 600], "house": 50, "color": "#7fc6e8", "light": true, "g": 1, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M20 17V28\" stroke=\"#4e7a8f\" stroke-width=\"1.4\"/><ellipse cx=\"15.5\" cy=\"23\" rx=\"4\" ry=\"1.8\" transform=\"rotate(-30 15.5 23)\" fill=\"#4e7a8f\" opacity=\".7\"/><ellipse cx=\"24.5\" cy=\"21\" rx=\"4\" ry=\"1.8\" transform=\"rotate(30 24.5 21)\" fill=\"#4e7a8f\" opacity=\".7\"/><circle cx=\"20\" cy=\"11\" r=\"7.5\" fill=\"#4e7a8f\"/><path d=\"M20 5.5 Q25 7 24 11 Q23 15 18.5 14 Q15 12.5 16.5 9 Q18 6.5 21 8 Q23 10 21 12 Q19 12.5 18.8 10.5\" fill=\"none\" stroke=\"#cbe8f5\" stroke-width=\".9\"/></svg>"}, {"t": "jail", "en": "Jail", "ar": "السجن"}, {"t": "p", "en": "Hail", "ar": "حائل", "price": 140, "rents": [10, 50, 150, 450, 625, 750], "house": 100, "color": "#d9418c", "light": false, "g": 2, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M2 28 Q5 15 9 18 Q13 5 18 13 Q23 3 28 14 Q32 10 38 28Z\" fill=\"#862856\"/><path d=\"M9 18 Q12 22 11 28 M18 13 Q21 20 19 28 M28 14 Q30 20 29 28\" fill=\"none\" stroke=\"#efb3d1\" stroke-width=\".7\"/></svg>"}, {"t": "ut", "en": "Electricity Co.", "ar": "شركة الكهرباء", "price": 150, "icon": "<svg viewBox=\"0 0 24 24\"><path d=\"M13 2 4 14h7l-2 8 9-12h-7Z\"/></svg>"}, {"t": "p", "en": "Tabuk", "ar": "تبوك", "price": 140, "rents": [10, 50, 150, 450, 625, 750], "house": 100, "color": "#d9418c", "light": false, "g": 2, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M2 28 L20 5 L38 28Z\" fill=\"#862856\"/><path d=\"M13.7 13 L20 5 L26.3 13 L23.5 11.5 L21 14.5 L18.5 11.5 L16 14Z\" fill=\"#fff\"/><path d=\"M24 28 L31 19 L38 28Z\" fill=\"#862856\" opacity=\".6\"/></svg>"}, {"t": "p", "en": "Jazan", "ar": "جازان", "price": 160, "rents": [12, 60, 180, 500, 700, 900], "house": 100, "color": "#d9418c", "light": false, "g": 2, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><ellipse cx=\"20\" cy=\"17\" rx=\"8.5\" ry=\"10\" transform=\"rotate(25 20 17)\" fill=\"#862856\"/><path d=\"M22 7.5 Q24 3 28 2 Q27 7 22.5 8\" fill=\"#efb3d1\" stroke=\"#862856\" stroke-width=\".7\"/><ellipse cx=\"17\" cy=\"13\" rx=\"2.2\" ry=\"4\" transform=\"rotate(25 17 13)\" fill=\"#fff\" opacity=\".35\"/></svg>"}, {"t": "st", "en": "Haramain Railway", "ar": "قطار الحرمين السريع", "price": 200, "icon": "<svg viewBox=\"0 0 24 24\"><path d=\"M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-1 4v4h12V7Zm2 8a1.3 1.3 0 1 0 0 .1Zm8 0a1.3 1.3 0 1 0 0 .1ZM7 18l-2 4h2l2-4Zm8 0 2 4h2l-2-4Z\"/></svg>"}, {"t": "p", "en": "Khobar", "ar": "الخبر", "price": 180, "rents": [14, 70, 200, 550, 750, 950], "house": 100, "color": "#f08a24", "light": false, "g": 3, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><rect x=\"18.6\" y=\"13\" width=\"2.8\" height=\"15\" fill=\"#945516\"/><circle cx=\"20\" cy=\"10\" r=\"7\" fill=\"#945516\"/><ellipse cx=\"20\" cy=\"10\" rx=\"7\" ry=\"1.6\" fill=\"#f9d0a7\" opacity=\".7\"/><path d=\"M14 28 H26\" stroke=\"#945516\" stroke-width=\"1.6\"/><path d=\"M20 3 V1\" stroke=\"#945516\"/></svg>"}, {"t": "cc", "en": "Community Fund", "ar": "صندوق المجتمع", "icon": "<svg viewBox=\"0 0 24 24\" style=\"color:#1f8a8a\"><path d=\"M3 9h18v11H3Z M3 9l2-5h14l2 5 M10 12h4v3h-4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></svg>"}, {"t": "p", "en": "Dhahran", "ar": "الظهران", "price": 180, "rents": [14, 70, 200, 550, 750, 950], "house": 100, "color": "#f08a24", "light": false, "g": 3, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><g fill=\"none\" stroke=\"#945516\" stroke-width=\"1.3\"><path d=\"M13 28 L19 3 H21 L27 28\"/><path d=\"M15 20 H25 M16.5 13 H23.5 M17.8 8 H22.2 M15 20 L23.5 13 M25 20 L16.5 13 M16.5 13 L22.2 8 M23.5 13 L17.8 8\"/></g><path d=\"M10 28 H30\" stroke=\"#945516\" stroke-width=\"2\"/><path d=\"M30 24 Q33 20 35 24\" fill=\"none\" stroke=\"#945516\" stroke-width=\"1\"/></svg>"}, {"t": "p", "en": "Dammam", "ar": "الدمام", "price": 200, "rents": [16, 80, 220, 600, 800, 1000], "house": 100, "color": "#f08a24", "light": false, "g": 3, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><g stroke=\"#945516\" fill=\"none\" stroke-width=\"1.5\"><path d=\"M10 28 V6 H35 M10 6 L5 10 M10 12 L16 6\"/><path d=\"M28 6 V14\"/></g><rect x=\"25\" y=\"14\" width=\"6\" height=\"3\" fill=\"#945516\"/><rect x=\"18\" y=\"22\" width=\"8\" height=\"6\" fill=\"#945516\"/><rect x=\"26.5\" y=\"22\" width=\"8\" height=\"6\" fill=\"#f9d0a7\" stroke=\"#945516\" stroke-width=\".7\"/><rect x=\"22\" y=\"16.5\" width=\"8\" height=\"5.5\" fill=\"#945516\" opacity=\".7\"/></svg>"}, {"t": "rest", "en": "Rest Stop", "ar": "استراحة", "icon": "<svg viewBox=\"0 0 100 70\"><g transform=\"translate(50 36)\" fill=\"#b2405a\">\n <path d=\"M-12 18 L12 18 L9 6 Q 14 -4 6 -8 L-6 -8 Q-14 -4 -9 6Z\"/>\n <path d=\"M-6 -8 L-4 -16 L4 -16 L6 -8Z\"/><path d=\"M-4 -16 Q0 -26 4 -16Z\"/><circle cx=\"0\" cy=\"-24\" r=\"2.2\"/>\n <path d=\"M-10 0 Q-24 -2 -30 -14 L-27 -15 Q-21 -6 -9 -5Z\"/>\n <path d=\"M11 -2 Q22 0 18 12 Q16 6 10 6Z\" fill=\"none\" stroke=\"#b2405a\" stroke-width=\"2.4\"/>\n <path d=\"M-9 6 L9 6\" stroke=\"#fff\" stroke-opacity=\".6\" stroke-width=\"1\"/><path d=\"M-10 12 L10 12\" stroke=\"#fff\" stroke-opacity=\".6\" stroke-width=\"1\"/>\n <g transform=\"translate(26 12)\"><path d=\"M-5 -6 L5 -6 L3 6 L-3 6Z\"/></g></g></svg>"}, {"t": "p", "en": "Yanbu", "ar": "ينبع", "price": 220, "rents": [18, 90, 250, 700, 875, 1050], "house": 150, "color": "#d7262e", "light": false, "g": 4, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M9 13 Q17 5 27 13 Q17 21 9 13Z M27 13 L34 8 L34 18Z\" fill=\"#85171c\"/><circle cx=\"13\" cy=\"12\" r=\"1\" fill=\"#fff\"/><circle cx=\"6\" cy=\"8\" r=\"1\" fill=\"none\" stroke=\"#85171c\" stroke-width=\".6\"/><circle cx=\"4\" cy=\"4\" r=\".7\" fill=\"none\" stroke=\"#85171c\" stroke-width=\".6\"/><path d=\"M8 28 V23 M8 25 L5 21 M8 24 L11 20 M30 28 V22 M30 24 L27 20 M30 23 L33 19 M19 28 V25 M19 26 L17 23 M19 26 L21 23\" stroke=\"#85171c\" stroke-width=\"1.2\" fill=\"none\" stroke-linecap=\"round\"/></svg>"}, {"t": "ch", "en": "Chance", "ar": "الحظ", "icon": "<svg viewBox=\"0 0 24 24\" style=\"color:#f08a24\"><text x=\"12\" y=\"19\" text-anchor=\"middle\" font-size=\"22\" font-weight=\"900\" font-family=\"PF,serif\" fill=\"currentColor\">?</text></svg>"}, {"t": "p", "en": "AlUla", "ar": "العُلا", "price": 220, "rents": [18, 90, 250, 700, 875, 1050], "house": 150, "color": "#d7262e", "light": false, "g": 4, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M3 28 Q3 9 17 8 Q30 7 33 15 Q36 23 32 28 L25 28 Q25 18 19 18 Q14 18 14 28Z\" fill=\"#85171c\"/><path d=\"M9 14 Q14 11 20 12 M24 11 Q29 12 31 17\" stroke=\"#efa8ab\" stroke-width=\".7\" fill=\"none\"/><path d=\"M1 28 H39\" stroke=\"#85171c\"/></svg>"}, {"t": "p", "en": "NEOM", "ar": "نيوم", "price": 240, "rents": [20, 100, 300, 750, 925, 1100], "house": 150, "color": "#d7262e", "light": false, "g": 4, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><circle cx=\"31\" cy=\"8\" r=\"4\" fill=\"#efa8ab\"/><path d=\"M2 19 L38 13 L38 16 L2 23Z\" fill=\"#85171c\"/><path d=\"M2 23 L38 16 L38 18 L2 26Z\" fill=\"#85171c\" opacity=\".55\"/><path d=\"M2 28 H38\" stroke=\"#85171c\" stroke-width=\".8\"/></svg>"}, {"t": "st", "en": "North Railway", "ar": "قطار الشمال", "price": 200, "icon": "<svg viewBox=\"0 0 24 24\"><path d=\"M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-1 4v4h12V7Zm2 8a1.3 1.3 0 1 0 0 .1Zm8 0a1.3 1.3 0 1 0 0 .1ZM7 18l-2 4h2l2-4Zm8 0 2 4h2l-2-4Z\"/></svg>"}, {"t": "p", "en": "Obhur", "ar": "أبحر", "price": 260, "rents": [22, 110, 330, 800, 975, 1150], "house": 150, "color": "#f3d21c", "light": true, "g": 5, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M19 3 V21 L31 21Z\" fill=\"#79690e\"/><path d=\"M17 7 V21 L9 21Z\" fill=\"#79690e\" opacity=\".6\"/><path d=\"M6 22 H33 L30 25 H9Z\" fill=\"#79690e\"/><path d=\"M2 28 Q6 26 10 28 T18 28 T26 28 T34 28 T42 28\" fill=\"none\" stroke=\"#79690e\" stroke-width=\"1\"/></svg>"}, {"t": "p", "en": "Al-Balad", "ar": "البلد", "price": 260, "rents": [22, 110, 330, 800, 975, 1150], "house": 150, "color": "#f3d21c", "light": true, "g": 5, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><rect x=\"9\" y=\"3\" width=\"22\" height=\"25\" fill=\"#faeda4\" stroke=\"#79690e\" stroke-width=\"1\"/><rect x=\"11.5\" y=\"6\" width=\"7\" height=\"8\" fill=\"#79690e\"/><path d=\"M12.5 8 H17.5 M12.5 10 H17.5 M12.5 12 H17.5\" stroke=\"#faeda4\" stroke-width=\".5\"/><rect x=\"21.5\" y=\"6\" width=\"7\" height=\"8\" fill=\"#79690e\"/><path d=\"M22.5 8 H27.5 M22.5 10 H27.5 M22.5 12 H27.5\" stroke=\"#faeda4\" stroke-width=\".5\"/><rect x=\"11.5\" y=\"16\" width=\"7\" height=\"8\" fill=\"#79690e\"/><path d=\"M12.5 18 H17.5 M12.5 20 H17.5 M12.5 22 H17.5\" stroke=\"#faeda4\" stroke-width=\".5\"/><rect x=\"21.5\" y=\"16\" width=\"7\" height=\"8\" fill=\"#79690e\"/><path d=\"M22.5 18 H27.5 M22.5 20 H27.5 M22.5 22 H27.5\" stroke=\"#faeda4\" stroke-width=\".5\"/><path d=\"M7 3 H33\" stroke=\"#79690e\" stroke-width=\"1.4\"/></svg>"}, {"t": "ut", "en": "Water Co.", "ar": "شركة المياه", "price": 150, "icon": "<svg viewBox=\"0 0 24 24\"><path d=\"M12 2s7 8 7 13a7 7 0 0 1-14 0c0-5 7-13 7-13Z\"/></svg>"}, {"t": "p", "en": "Jeddah Corniche", "ar": "كورنيش جدة", "price": 280, "rents": [24, 120, 360, 850, 1025, 1200], "house": 150, "color": "#f3d21c", "light": true, "g": 5, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M19.2 27 L20 2 L20.8 27Z\" fill=\"#79690e\"/><path d=\"M20 3 Q12 6 9 16 M20 3 Q28 6 31 16 M20 5 Q15 9 14 17 M20 5 Q25 9 26 17\" fill=\"none\" stroke=\"#79690e\" stroke-width=\".8\" stroke-dasharray=\"1.2 1\"/><path d=\"M2 27 Q7 25 12 27 T22 27 T32 27 T42 27\" fill=\"none\" stroke=\"#79690e\" stroke-width=\"1.2\"/></svg>"}, {"t": "gojail", "en": "Go to Jail", "ar": "اذهب إلى السجن"}, {"t": "p", "en": "Olaya", "ar": "العليا", "price": 300, "rents": [26, 130, 390, 900, 1100, 1275], "house": 200, "color": "#1f9d55", "light": false, "g": 6, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><rect x=\"4\" y=\"14\" width=\"6\" height=\"14\" fill=\"#136134\" opacity=\"0.55\"/><rect x=\"11\" y=\"6\" width=\"6\" height=\"22\" fill=\"#136134\" opacity=\"1\"/><rect x=\"18\" y=\"10\" width=\"5\" height=\"18\" fill=\"#136134\" opacity=\"0.75\"/><rect x=\"24\" y=\"3\" width=\"7\" height=\"25\" fill=\"#136134\" opacity=\"1\"/><rect x=\"32\" y=\"15\" width=\"5\" height=\"13\" fill=\"#136134\" opacity=\"0.55\"/><path d=\"M13.5 8 V27\" stroke=\"#a5d7bb\" stroke-width=\".5\" stroke-dasharray=\"1 1.4\"/><path d=\"M27.5 5 V27\" stroke=\"#a5d7bb\" stroke-width=\".5\" stroke-dasharray=\"1 1.4\"/></svg>"}, {"t": "p", "en": "Diriyah", "ar": "الدرعية", "price": 300, "rents": [26, 130, 390, 900, 1100, 1275], "house": 200, "color": "#1f9d55", "light": false, "g": 6, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M7 28 V11 L10 7 L13 11 V28Z M27 28 V11 L30 7 L33 11 V28Z\" fill=\"#136134\"/><path d=\"M13 28 V15 H27 V28Z\" fill=\"#136134\" opacity=\".8\"/><path d=\"M14 15 l1.5 -2.5 l1.5 2.5Z\" fill=\"#136134\"/><path d=\"M17 15 l1.5 -2.5 l1.5 2.5Z\" fill=\"#136134\"/><path d=\"M20 15 l1.5 -2.5 l1.5 2.5Z\" fill=\"#136134\"/><path d=\"M23 15 l1.5 -2.5 l1.5 2.5Z\" fill=\"#136134\"/><path d=\"M18 28 V22 Q20 19.5 22 22 V28Z\" fill=\"#a5d7bb\"/><rect x=\"9\" y=\"13\" width=\"1.3\" height=\"2\" fill=\"#a5d7bb\"/><rect x=\"29.5\" y=\"13\" width=\"1.3\" height=\"2\" fill=\"#a5d7bb\"/></svg>"}, {"t": "cc", "en": "Community Fund", "ar": "صندوق المجتمع", "icon": "<svg viewBox=\"0 0 24 24\" style=\"color:#1f8a8a\"><path d=\"M3 9h18v11H3Z M3 9l2-5h14l2 5 M10 12h4v3h-4Z\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/></svg>"}, {"t": "p", "en": "KAFD", "ar": "المركز المالي", "price": 320, "rents": [28, 150, 450, 1000, 1200, 1400], "house": 200, "color": "#1f9d55", "light": false, "g": 6, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M5 28 V12 L11 8 V28Z\" fill=\"#136134\" opacity=\".6\"/><path d=\"M12 28 V5 L19 2 V28Z\" fill=\"#136134\"/><path d=\"M20 28 V9 L26 13 V28Z\" fill=\"#136134\" opacity=\".75\"/><path d=\"M27 28 V6 L35 10 V28Z\" fill=\"#136134\"/><path d=\"M14 8 L17 7 M14 12 L17 11 M14 16 L17 15 M29 11 L33 13 M29 15 L33 17\" stroke=\"#a5d7bb\" stroke-width=\".6\"/></svg>"}, {"t": "st", "en": "East Railway", "ar": "قطار الشرق", "price": 200, "icon": "<svg viewBox=\"0 0 24 24\"><path d=\"M7 3h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm-1 4v4h12V7Zm2 8a1.3 1.3 0 1 0 0 .1Zm8 0a1.3 1.3 0 1 0 0 .1ZM7 18l-2 4h2l2-4Zm8 0 2 4h2l-2-4Z\"/></svg>"}, {"t": "ch", "en": "Chance", "ar": "الحظ", "icon": "<svg viewBox=\"0 0 24 24\" style=\"color:#f08a24\"><text x=\"12\" y=\"19\" text-anchor=\"middle\" font-size=\"22\" font-weight=\"900\" font-family=\"PF,serif\" fill=\"currentColor\">?</text></svg>"}, {"t": "p", "en": "Al Faisaliah Tower", "ar": "برج الفيصلية", "price": 350, "rents": [35, 175, 500, 1100, 1300, 1500], "house": 200, "color": "#1d3f9a", "light": false, "g": 7, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M14 28 L19.2 3 H20.8 L26 28Z\" fill=\"#11275f\"/><circle cx=\"20\" cy=\"13\" r=\"3.4\" fill=\"#a4b2d6\" stroke=\"#11275f\" stroke-width=\".9\"/><path d=\"M20 3 V0.5\" stroke=\"#11275f\" stroke-width=\".8\"/><path d=\"M10 28 H30\" stroke=\"#11275f\" stroke-width=\"1.2\"/></svg>"}, {"t": "tax", "en": "Municipal Fees", "ar": "رسوم البلدية", "amt": 100}, {"t": "p", "en": "Kingdom Tower", "ar": "برج المملكة", "price": 400, "rents": [50, 200, 600, 1400, 1700, 2000], "house": 200, "color": "#1d3f9a", "light": false, "g": 7, "icon": "<svg class=\"lic\" viewBox=\"0 0 40 30\"><path d=\"M14 28 L16 5 Q20 0 24 5 L26 28Z\" fill=\"#11275f\"/><path d=\"M17.3 7 Q20 15 22.7 7 Q20 4.5 17.3 7Z\" fill=\"#a4b2d6\"/><path d=\"M10 28 H30\" stroke=\"#11275f\" stroke-width=\"1.2\"/></svg>"}], "ch": [["Advance to GO. Collect SR 200.", "تقدّم إلى انطلق واجمع ٢٠٠ ريال."], ["Advance to Kingdom Tower.", "تقدّم إلى برج المملكة."], ["Advance to Diriyah. If you pass GO, collect SR 200.", "تقدّم إلى الدرعية. إذا مررت على انطلق اجمع ٢٠٠ ريال."], ["Advance to Taif. If you pass GO, collect SR 200.", "تقدّم إلى الطائف. إذا مررت على انطلق اجمع ٢٠٠ ريال."], ["Advance to the nearest railway. If owned, pay the owner twice the rent.", "تقدّم إلى أقرب قطار. إذا كان مملوكًا ادفع لمالكه ضعف الإيجار."], ["Advance to the nearest railway. If owned, pay the owner twice the rent.", "تقدّم إلى أقرب قطار. إذا كان مملوكًا ادفع لمالكه ضعف الإيجار."], ["Advance to the nearest utility. If owned, roll and pay 10× the dice.", "تقدّم إلى أقرب مرفق. إذا كان مملوكًا ارمِ النرد وادفع ١٠ أضعاف الرقم."], ["Your shares pay a dividend. Collect SR 50.", "أسهمك وزّعت أرباحًا. اجمع ٥٠ ريال."], ["GET OUT OF JAIL FREE. Keep this card until needed.", "اخرج من السجن مجانًا. احتفظ بهذه البطاقة حتى تحتاجها."], ["Go back 3 spaces.", "ارجع ٣ مربعات."], ["Go to Jail. Go directly to Jail. Do not pass GO, do not collect SR 200.", "اذهب إلى السجن مباشرة. لا تمرّ على انطلق ولا تجمع ٢٠٠ ريال."], ["General repairs: pay SR 25 per house and SR 100 per hotel.", "صيانة عامة: ادفع ٢٥ ريال عن كل منزل و١٠٠ ريال عن كل فندق."], ["Caught by a speed camera! Pay SR 15.", "رصدك ساهر! ادفع ١٥ ريال."], ["Take a ride on the Riyadh Metro. If you pass GO, collect SR 200.", "اركب مترو الرياض. إذا مررت على انطلق اجمع ٢٠٠ ريال."], ["You treat everyone to kabsa. Pay each player SR 50.", "عزمت الجميع على كبسة. ادفع ٥٠ ريال لكل لاعب."], ["Your Sukuk investment matures. Collect SR 150.", "استحقّت صكوكك الاستثمارية. اجمع ١٥٠ ريال."]], "cc": [["Advance to GO. Collect SR 200.", "تقدّم إلى انطلق واجمع ٢٠٠ ريال."], ["Bank transfer error in your favour. Collect SR 200.", "خطأ بنكي لصالحك. اجمع ٢٠٠ ريال."], ["Clinic visit. Pay SR 50.", "زيارة العيادة. ادفع ٥٠ ريال."], ["You sold your old car online. Collect SR 50.", "بعت سيارتك القديمة أونلاين. اجمع ٥٠ ريال."], ["GET OUT OF JAIL FREE. Keep this card until needed.", "اخرج من السجن مجانًا. احتفظ بهذه البطاقة حتى تحتاجها."], ["Go to Jail. Go directly to Jail. Do not pass GO, do not collect SR 200.", "اذهب إلى السجن مباشرة. لا تمرّ على انطلق ولا تجمع ٢٠٠ ريال."], ["Your annual bonus arrives. Collect SR 100.", "وصلتك المكافأة السنوية. اجمع ١٠٠ ريال."], ["VAT refund. Collect SR 20.", "استرداد ضريبة القيمة المضافة. اجمع ٢٠ ريال."], ["It's your birthday! Collect SR 10 from every player.", "عيد ميلادك! اجمع ١٠ ريال من كل لاعب."], ["Your savings plan matures. Collect SR 100.", "استحقّت خطة ادخارك. اجمع ١٠٠ ريال."], ["Hospital fees. Pay SR 100.", "رسوم المستشفى. ادفع ١٠٠ ريال."], ["School fees. Pay SR 50.", "رسوم المدرسة. ادفع ٥٠ ريال."], ["Freelance consulting fee. Collect SR 25.", "أتعاب استشارة حرّة. اجمع ٢٥ ريال."], ["Street repairs: pay SR 40 per house and SR 115 per hotel.", "إصلاح الشوارع: ادفع ٤٠ ريال عن كل منزل و١١٥ ريال عن كل فندق."], ["Second place at the camel festival. Collect SR 10.", "المركز الثاني في مهرجان الإبل. اجمع ١٠ ريال."], ["You inherit SR 100.", "ورثت ١٠٠ ريال."]], "toks": ["<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M47 93 Q51 62 51 34 L57 34 Q56 62 56 93Z\"/><path d=\"M54 31 Q28 8 6 34 Q30 21 52 36Z\"/><path d=\"M54 29 Q38 2 16 9 Q38 13 51 33Z\"/><path d=\"M54 31 Q80 8 95 36 Q75 21 56 36Z\"/><path d=\"M54 29 Q70 1 88 9 Q68 13 57 33Z\"/><path d=\"M53 31 Q49 12 57 3 Q59 18 56 31Z\"/><circle cx=\"49\" cy=\"39\" r=\"4\"/><circle cx=\"59\" cy=\"40\" r=\"4\"/><path d=\"M26 95 Q52 84 78 95Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M29 92 L71 92 Q73 85 66 81 Q75 70 64 58 Q58 54 58 50 L62 42 L38 42 L42 50 Q42 54 36 58 Q25 70 34 81 Q27 85 29 92Z\"/><path d=\"M37 43 Q37 30 50 28 Q63 30 63 43Z\"/><circle cx=\"50\" cy=\"24\" r=\"4.5\"/><path d=\"M47 22 L50 6 L53 22Z\"/><path d=\"M37 74 Q22 66 15 40 L6 30 L19 33 Q29 56 42 58Z\"/></g><path d=\"M61 47 Q84 46 82 61 Q80 72 67 77\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"6\"/></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M4 60 L16 66 L88 66 L97 55 Q90 82 70 86 L30 86 Q12 82 4 60Z\"/><path d=\"M48 20 L52 20 L53 66 L47 66Z\"/><path d=\"M12 54 L88 7 Q88 38 80 60Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><path fill-rule=\"evenodd\" fill=\"currentColor\" d=\"M7 90 L12 27 L30 27 L35 90Z M12 27 L15 18 L18 27Z M18 27 L21 18 L24 27Z M24 27 L27 18 L30 27Z M65 90 L70 27 L88 27 L93 90Z M70 27 L73 18 L76 27Z M76 27 L79 18 L82 27Z M82 27 L85 18 L88 27Z M30 46 L70 46 L70 90 L58 90 L58 72 Q50 60 42 72 L42 90 L30 90Z M30 46 L35 37 L40 46Z M40 46 L45 37 L50 46Z M50 46 L55 37 L60 46Z M60 46 L65 37 L70 46Z M18 44 L21 37 L24 44Z M76 44 L79 37 L82 44Z M4 90 L96 90 L96 95 L4 95Z\"/></svg>", "<svg viewBox=\"0 0 100 100\"><path fill-rule=\"evenodd\" fill=\"currentColor\" d=\"M8 50 Q10 44 16 41 Q22 37 30 39 L40 42 Q58 22 84 6 Q72 28 62 44 L78 47 L94 44 L89 52 L94 60 L77 58 L63 56 Q72 72 74 92 Q57 76 44 58 Q31 58 22 55 L16 54 Q15 58 12 58 Q12 54 8 50Z M21 44 a2.6 2.6 0 1 0 0.1 0Z\"/></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M10 50 Q14 40 26 34 Q38 16 50 28 Q58 36 64 40 Q70 36 73 24 Q75 15 84 15 L90 17 Q97 21 95 28 L86 30 Q82 32 80 38 Q79 52 71 58 L71 90 L64 90 L63 63 L58 63 L58 90 L51 90 L50 64 L33 64 L32 90 L25 90 L24 64 L22 63 L21 90 L14 90 L15 58 Q9 55 10 50Z\"/><path d=\"M12 50 Q5 58 8 70 L11 70 Q10 60 15 54Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><path fill-rule=\"evenodd\" fill=\"currentColor\" d=\"M30 94 Q32 76 26 66 Q22 61 17 61 L12 59 Q5 56 8 48 Q11 42 18 36 L32 22 Q36 16 40 14 L40 4 L46 12 L51 5 L53 13 Q67 14 75 28 Q85 44 81 64 Q78 80 82 94Z M35 28 a3 3 0 1 0 0.1 0Z M56 17 Q73 27 75 48 Q77 64 73 82 Q71 60 67 46 Q63 30 56 17Z\"/></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M20 40 L80 40 L75 54 L66 54 L58 70 L71 86 L78 86 L78 93 L22 93 L22 86 L29 86 L42 70 L34 54 L25 54Z M44 44 L50 51 L56 44Z M30 44 L35 50 L40 44Z M60 44 L65 50 L70 44Z M46 76 L54 76 L50 82Z\"/></g><g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"4.5\"><path d=\"M42 33 Q34 24 42 17 Q50 10 42 3\"/><path d=\"M58 33 Q66 25 58 18 Q51 12 58 5\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M10 46 Q10 40 16 36 L24 31 L33 35 Q40 41 46 43 L80 41 Q91 41 91 51 L95 66 L90 66 L87 58 L85 61 L85 90 L79 90 L78 66 L73 66 L72 90 L66 90 L65 64 L43 64 L42 90 L36 90 L35 64 L31 64 L30 90 L24 90 L25 57 Q22 51 19 49 Q13 50 10 46Z\"/><path d=\"M25 32 L60 4 L62 7 L29 34Z\"/><path d=\"M21 33 L52 2 L55 4 L25 35Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M11 90 Q14 70 12 56 Q8 36 20 24 Q32 12 48 16 Q60 20 68 30 Q82 30 90 44 Q95 60 94 90 L54 90 Q54 50 37 48 Q22 48 21 70 L20 90Z\"/><path d=\"M2 90 L98 90 L98 95 L2 95Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\" fill-rule=\"evenodd\"><path d=\"M6 66 Q6 54 18 52 L30 50 L40 36 Q44 32 52 32 L70 32 Q76 32 80 38 L88 50 Q96 52 96 62 L96 68 L6 68Z M44 38 L37 50 L58 50 L58 38Z M62 38 L62 50 L82 50 L76 40 Q74 38 70 38Z\"/><path d=\"M15 72 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0Z M22 72 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0Z\"/><path d=\"M65 72 a11 11 0 1 0 22 0 a11 11 0 1 0 -22 0Z M72 72 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M94 33 L82 26 Q76 19 69 21 L66 25 L60 38 Q57 44 52 46 Q38 44 26 48 Q17 52 15 60 Q10 54 9 44 Q4 52 8 62 Q11 67 16 66 L17 90 L22 90 L24 64 Q27 61 30 62 L31 90 L36 90 L38 62 Q48 64 56 61 L60 90 L65 90 L64 60 Q66 55 67 50 L70 90 L75 90 L74 49 Q74 40 77 36 L86 37Z\"/><path d=\"M70 22 Q63 28 64 40 Q69 31 73 25Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path fill-rule=\"evenodd\" d=\"M30 92 Q22 70 30 54 Q33 46 38 42 L35 20 L46 31 Q52 29 58 31 L69 20 L66 42 Q72 48 72 60 Q80 76 74 92Z M41 40 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0Z M57 40 a3 4 0 1 0 6 0 a3 4 0 1 0 -6 0Z\"/><path d=\"M70 92 Q88 90 87 72 Q86 64 91 59 Q97 65 95 75 Q93 95 70 95Z\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><path fill-rule=\"evenodd\" fill=\"currentColor\" d=\"M50 14 Q22 16 20 48 L10 92 L36 92 L38 60 Q50 55 62 60 L64 92 L90 92 L80 48 Q78 16 50 14Z M37 46 Q50 38 63 46 L63 84 Q50 88 37 84Z M22 30 Q50 20 78 30 L77 35 Q50 25 23 35Z\"/></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M28 42 L72 42 Q70 72 50 74 Q30 72 28 42Z\"/><path d=\"M16 78 L84 78 Q80 89 50 89 Q20 89 16 78Z\"/></g><g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"5\"><path d=\"M42 34 Q36 26 42 18 Q48 10 42 3\"/><path d=\"M58 34 Q52 26 58 18 Q64 10 58 3\"/></g></svg>", "<svg viewBox=\"0 0 100 100\"><g fill=\"currentColor\"><path d=\"M50 15 L69 31 L31 31Z\"/><path fill-rule=\"evenodd\" d=\"M33 33 L67 33 L73 75 L27 75Z M40 39 L48 39 L48 69 L36 69Z M52 39 L60 39 L64 69 L52 69Z\"/><path d=\"M23 77 L77 77 L70 90 L30 90Z\"/></g><circle cx=\"50\" cy=\"9\" r=\"5\" fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-width=\"4\"/></svg>"], "sky": "<svg viewBox=\"0 0 100 70\"><g fill=\"currentColor\"><path d=\"M44 60 L46 14 Q50 8 54 14 L56 60Z\"/><path d=\"M47 18 Q50 26 53 18Z\" fill=\"#fff\" opacity=\".8\"/>\n <path d=\"M30 60 L30 28 L36 22 L36 60Z\" opacity=\".75\"/><path d=\"M62 60 L62 24 Q66 16 70 24 L70 60Z\" opacity=\".75\"/>\n <rect x=\"18\" y=\"38\" width=\"9\" height=\"22\" opacity=\".5\"/><rect x=\"73\" y=\"34\" width=\"9\" height=\"26\" opacity=\".5\"/><rect x=\"84\" y=\"44\" width=\"6\" height=\"16\" opacity=\".4\"/><rect x=\"11\" y=\"46\" width=\"6\" height=\"14\" opacity=\".4\"/>\n <path d=\"M6 60 L94 60\" stroke=\"currentColor\" stroke-width=\"1.5\"/></g></svg>"};
const NOTES=[[500,'#f8c99a','#8f4408'],[100,'#efe2c6','#6e4c18'],[50,'#c4dcf2','#22609e'],[20,'#cfe8c4','#235f2e'],[10,'#fbefb0','#765c05'],[5,'#f9d5dc','#93304a'],[1,'#fbfaf4','#6b6b6b']];
const PCOL=['#0d7a5f','#c0392b','#1d4fb8','#b8860b','#7b1fa2','#263238','#00838f','#ad1457','#6b7a12','#d35400'];
const MAXP=8; // player cap (local, online, room check); up to PCOL.length / D.toks.length (10) works as is, higher needs more colours + tokens
const AD='٠١٢٣٤٥٦٧٨٩', a=n=>String(n).replace(/\d/g,d=>AD[d]);
const sr=n=>'SR '+n.toLocaleString('en-US'), sa=n=>a(n)+' ريال';
const M=n=>`<span class="nE">${sr(n)}</span><span class="nA">${sa(n)}</span>`;
// Arabic text: " · " looks like the zero digit (٢٠ · reads as ٢٠٠), so use the Arabic comma
const T=(en,ar)=>`<span class="en">${en}</span><span class="ar">${String(ar).replace(/ · /g,'، ')}</span>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=id=>document.getElementById(id);
// text colour for a #rrggbb background: whichever of dark/white contrasts more (WCAG luminance)
const inkOn=h=>{const c=[1,3,5].map(i=>{const x=parseInt(h.slice(i,i+2),16)/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*c[0]+.7152*c[1]+.0722*c[2]>.179?'#222':'#fff'};
const EFF={ch:[{mv:0},{mv:39},{mv:32},{mv:9},{near:'st'},{near:'st'},{near:'ut'},{gain:50},{free:1},{back:3},{jail:1},{rep:[25,100]},{pay:15},{mv:5},{payall:50},{gain:150}],
 cc:[{mv:0},{gain:200},{pay:50},{gain:50},{free:1},{jail:1},{gain:100},{gain:20},{collect:10},{gain:100},{pay:100},{pay:50},{gain:25},{rep:[40,115]},{gain:10},{gain:100}]};
const shuffle=x=>{for(let i=x.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[x[i],x[j]]=[x[j],x[i]]}return x};
let S=null, lang='both', busy=false;
try{lang=localStorage.getItem('spg-lang')||'both'}catch(e){}

let SHUF=true;
const playOrder=cfg=>{const c=cfg.map((x,k)=>({...x,k}));return SHUF?shuffle(c):c}; // k keeps each seat's colour and token
// house rules: chosen on the setup / create-room screens (HR), stored in S.rules so every online client follows the host
const RDEF={cash:1500,jp:false,go2:false,auc:true,jr:false,ev:true};let HRDEF={...RDEF},HR={...RDEF},CASHES=[1000,1500,2000];  // HRDEF, CASHES: admin-set on the VPS (applyCfg)
const rl=()=>(S&&S.rules)||{...RDEF,ev:false};  // old saves have no S.rules → classic rules; a missing key (ev) reads as off so games in progress don't change
let HRO=false;document.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('hrd'))HRO=e.target.open},true);
const hrN=()=>Object.keys(RDEF).filter(k=>HR[k]!==HRDEF[k]).length;
const hrUI=()=>`<details class="hrd" ${HRO?'open':''}><summary><svg class="chev" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg><b>${T('House rules','قواعد إضافية')}</b> <span class="meta">${hrN()?T(hrN()+' changed',a(hrN())+' معدّلة'):T('standard','القياسية')}</span></summary><div class="mb">${CASHES.map(v=>`<button class="tgl" data-act="hrc${v}" aria-pressed="${HR.cash===v}">${T('Start '+sr(v),'البداية '+sa(v))}</button>`).join('')}</div><div class="mb">${[['jp','Rest Stop jackpot','جائزة الاستراحة'],['ev','Build evenly','البناء بالتساوي'],['go2','Double salary on GO','راتب مضاعف على انطلق'],['auc','Auction declined lands','مزاد على الأرض المتروكة'],['jr','No rent while in Jail','لا إيجار للمالك السجين']].map(([k,e,r])=>`<button class="tgl" data-act="hr${k}" aria-pressed="${HR[k]}">${T(e,r)}</button>`).join('')}</div></details>`;
const shufBtn=()=>`<div class="mb"><button class="tgl" data-act="shuf" aria-pressed="${SHUF}">${T('Shuffle play order','ترتيب لعب عشوائي')}</button></div>`;
// token picker shared by local setup (acts tk/tp) and online create (acts nettk/nettp)
let TKPICK=-1;const tokOf=(c,k)=>c.t??k,colOf=(c,k)=>c.c??k;  // c.t token, c.c colour (index into PCOL); default: seat number
const freeCol=list=>PCOL.findIndex((_,i)=>!list.some((c,j)=>colOf(c,j)===i));
const freeTok=list=>D.toks.findIndex((_,t)=>!list.some((c,j)=>tokOf(c,j)===t));
const tokCell=(list,k,pre)=>`<button class="pc tkb" data-act="${pre}tk${k}" style="background:${PCOL[colOf(list[k],k)]}" aria-expanded="${TKPICK===k}" title="Token and colour · القطعة واللون" aria-label="Choose token and colour">${D.toks[tokOf(list[k],k)]}</button>`;
const tokMenu=(list,k,pre)=>TKPICK!==k?'':`<div class="tkm" role="group" aria-label="Tokens">${D.toks.map((s,t)=>`<button class="pc" data-act="${pre}tp${t}" style="background:${PCOL[colOf(list[k],k)]}" aria-pressed="${tokOf(list[k],k)===t}">${s}</button>`).join('')}</div><div class="tkm" role="group" aria-label="Colours">${PCOL.map((c,i)=>`<button class="pc" data-act="${pre}cp${i}" style="background:${c}" aria-pressed="${colOf(list[k],k)===i}" aria-label="${tl('Colour '+(i+1),'اللون '+a(i+1))}"></button>`).join('')}</div>`;
function pickCol(list,i){const k=TKPICK,o=list.findIndex((c,j)=>j!==k&&colOf(c,j)===i);if(o>=0)list[o].c=colOf(list[k],k);list[k].c=i} // taken colour: the two seats swap; the menu stays open
function pickTok(list,t){const k=TKPICK,o=list.findIndex((c,j)=>j!==k&&tokOf(c,j)===t);if(o>=0)list[o].t=tokOf(list[k],k);list[k].t=t;TKPICK=-1} // taken token: the two seats swap
function newState(cfg,cfgLimit=0,rules=RDEF){
 return {pl:cfg.map((c,i)=>({n:c.n,cpu:c.cpu,lvl:c.lvl||'normal',dev:c.dev||null,cash:rules.cash,pos:0,jail:false,jt:0,free:[],out:false,col:PCOL[c.c??c.k??i],tok:c.t??c.k??i})),
  own:Array(40).fill(-1),h:Array(40).fill(0),m:Array(40).fill(false),cur:0,ph:'roll',again:false,dbl:0,dice:[3,4],
  decks:{ch:shuffle([...Array(16).keys()]),cc:shuffle([...Array(16).keys()])},log:[],bh:32,bt:12,debt:null,pend:null,offer:null,over:false,msg:null,round:1,limit:cfgLimit,rules:{...rules},pot:0,trade:null,decl:{},seq:0,
  stat:cfg.map(()=>({rentIn:0,rentOut:0,buys:0,builds:0,trades:0,auctions:0,jail:0,go:0})),hist:[cfg.map(()=>rules.cash)]};
}
const P=()=>S.pl[S.cur], nm=p=>esc(p.n), say=(en,ar)=>{S.log.unshift({en,ar});S.log.length=Math.min(S.log.length,80);S.msg={en,ar}};
let SAVE_KEY='spg-state';  // extras module may switch this to a per-slot key
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S))}catch(e){}}
// ---- online-room hooks (40_net.js fills these in; defaults = single device) ----
const DEV=(()=>{try{let d=localStorage.getItem('spg-dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('spg-dev',d)}return d}catch(e){return window.SPG_DEV||'local'}})();   // SPG_DEV: the shim's id for this page when storage is blocked
const NET={on:false,host:true,applying:false,
 mine(pid){return !this.on||!S||!S.pl[pid]||S.pl[pid].cpu?this.host||!this.on:S.pl[pid].dev===DEV}, // may THIS device act for seat pid?
 runsCpu(){return !this.on||this.host},  // only the host device drives computer players
 publish(q){}};                        // called by go() (not while applying a remote update) with the animation queue
const srv=()=>!!(NET.on&&NETX.db&&NETX.db.act);  // online on the VPS: the server runs the game (vps/engine.js) and this page only sends moves
const stat=(pid,k,v=1)=>{if(S&&S.stat&&S.stat[pid])S.stat[pid][k]=(S.stat[pid][k]||0)+v};
function actor(){if(!S)return -1;if(S.auc)return aucBidder();if(S.trade)return S.trade.to;return S.cur} // seat whose input the game waits for

let SPEEDF=1; const pace=ms=>Math.round(ms*SPEEDF);  // global animation/CPU pacing (1 = normal, 0.4 = fast)
const EXT_ACTS=[], EXT_RENDER=[];  // module hooks: EXT_ACTS fns (x,btn)=>true if handled; EXT_RENDER fns run after render()
const clean=s=>String(s==null?'':s).replace(/<[^>]*>?/g,'').replace(/[<>]/g,'').slice(0,600);
// ---- validation of anything received ----
// any string the game does not escape must be a plain token (ph, code, device ids...): state values such as round or debt.amt go into innerHTML
const plain=v=>typeof v==='string'?/^[\w-]{0,40}$/.test(v):!v||typeof v!=='object'||Object.values(v).every(plain);
function validS(s){try{
 if(!s||typeof s!=='object'||!Array.isArray(s.pl)||s.pl.length<2||s.pl.length>MAXP)return false;
 {const {pl,log,msg,...rest}=s;if(!plain(rest)||!pl.every(p=>{const {n,col,...o}=p;return plain(o)}))return false}   // n is escaped by nm(), col is checked and log / msg are cleaned below
 for(const k of ['own','h','m'])if(!Array.isArray(s[k])||s[k].length!==40)return false;
 if(!s.own.every(o=>Number.isInteger(o)&&o>=-1&&o<s.pl.length))return false;
 if(!s.h.every(h=>Number.isInteger(h)&&h>=0&&h<=5))return false;
 if(!(Number.isInteger(s.cur)&&s.cur>=0&&s.cur<s.pl.length&&Number.isFinite(s.seq)))return false;
 for(const p of s.pl){if(!p||typeof p.n!=='string'||!Number.isFinite(p.cash)||!Number.isInteger(p.pos)||p.pos<0||p.pos>39)return false;
  if(!/^#[0-9a-fA-F]{6}$/.test(p.col||''))p.col='#555555';if(!(Number.isInteger(p.tok)&&p.tok>=0&&p.tok<D.toks.length))p.tok=0;p.n=p.n.slice(0,24);
  if(p.dev!=null&&typeof p.dev!=='string')p.dev=null}
 if(!Array.isArray(s.dice)||s.dice.length!==2||!s.dice.every(d=>Number.isInteger(d)&&d>=1&&d<=6))s.dice=[1,1];
 const r=s.rules&&typeof s.rules==='object'?s.rules:{};s.rules={cash:Number.isInteger(r.cash)&&r.cash>=100&&r.cash<=1e5?r.cash:RDEF.cash,  // a range, not this device's choices: the host's admin config may differ
 jp:!!r.jp,go2:!!r.go2,auc:r.auc!==false,jr:!!r.jr,ev:!!r.ev};
 if(!(Number.isFinite(s.pot)&&s.pot>=0))s.pot=0;
 if(!Array.isArray(s.log))s.log=[];s.log=s.log.slice(0,80).map(l=>({en:clean(l&&l.en),ar:clean(l&&l.ar)}));
 if(s.msg)s.msg={en:clean(s.msg.en),ar:clean(s.msg.ar)};
 return true}catch(e){return false}}
// token / colour of seat k in the lobby: only ones no other seat uses
function setLook(k,tok,col){const p=S&&S.pl[k];if(!p||!S.lobby)return false;const o=S.pl.filter((_,j)=>j!==k);let ch=false;
 if(Number.isInteger(tok)&&D.toks[tok]&&!o.some(q=>q.tok===tok)&&p.tok!==tok){p.tok=tok;ch=true}
 if(PCOL.includes(col)&&!o.some(q=>q.col===col)&&p.col!==col){p.col=col;ch=true}
 return ch}

// ---------- rules ----------
const grp=g=>D.sp.map((s,i)=>s.g===g&&s.t==='p'?i:-1).filter(i=>i>=0);
const mono=(o,g)=>grp(g).every(i=>S.own[i]===o);
const cnt=(o,t)=>D.sp.filter((s,i)=>s.t===t&&S.own[i]===o).length;
function rentOf(i,ctx={}){
 const s=D.sp[i],o=S.own[i]; if(S.m[i])return 0;
 if(s.t==='p'){const h=S.h[i];return h?s.rents[h]:s.rents[0]*(mono(o,s.g)?2:1)}
 if(s.t==='st'){const r=25*2**(cnt(o,'st')-1);return ctx.near?r*2:r}
 if(s.t==='ut'){const d=ctx.roll||S.dice[0]+S.dice[1];return d*(ctx.near||cnt(o,'ut')===2?10:4)}
 return 0;
}
function canBuild(pid,i){const s=D.sp[i];if(s.t!=='p'||S.own[i]!==pid||S.h[i]>=5)return false;const g=grp(s.g);
 if(!mono(pid,s.g)||g.some(j=>S.m[j]))return false;if(rl().ev&&g.some(j=>S.h[j]<S.h[i]))return false; // build evenly: only on a site with the fewest houses in the set
 if(S.h[i]===4&&g.some(j=>S.h[j]<4))return false; // hotel: every site in the set needs 4 houses first
 if(S.h[i]===4?S.bt<1:S.bh<1)return false;return S.pl[pid].cash>=s.house}
function canSell(pid,i){const s=D.sp[i];if(s.t!=='p'||S.own[i]!==pid||!S.h[i])return false;if(rl().ev&&grp(s.g).some(j=>S.h[j]>S.h[i]))return false;return S.h[i]===5||!grp(s.g).some(j=>S.h[j]===5)} // sell hotels in the set before its houses
function canMort(pid,i){const s=D.sp[i];if(S.own[i]!==pid||S.m[i])return false;return s.t!=='p'||grp(s.g).every(j=>!S.h[j])}
const mortCash=pid=>S.own.reduce((t,o,i)=>t+(canMort(pid,i)?D.sp[i].price/2:0),0); // cash a player could raise right now by mortgaging
const lift=i=>Math.ceil(D.sp[i].price/2*1.1);
function build(i){const s=D.sp[i],p=S.pl[S.own[i]];stat(S.own[i],'builds');SFX.play('build');p.cash-=s.house;if(S.h[i]===4){S.bt--;S.bh+=4}else S.bh--;S.h[i]++;
 say(`${nm(p)} built ${S.h[i]===5?'a hotel':'a house'} on ${s.en} (−${sr(s.house)}).`,`${nm(p)} بنى ${S.h[i]===5?'فندقًا':'منزلًا'} في ${s.ar} (−${sa(s.house)}).`)}
function sell(i){const s=D.sp[i],p=S.pl[S.own[i]],v=s.house/2;
 if(S.h[i]===5){const k=Math.min(4,S.bh);S.bh-=k;S.bt++;S.h[i]=k;p.cash+=v*(5-k);if(k<4)say(`Bank short of houses: the hotel breaks down to ${k}.`,`نقص في منازل البنك: الفندق يتحول إلى ${a(k)} منازل.`)}else{S.h[i]--;S.bh++;p.cash+=v}
 say(`${nm(p)} sold a building on ${s.en} (+${sr(v)}).`,`${nm(p)} باع مبنى في ${s.ar} (+${sa(v)}).`)}
function mort(i){const s=D.sp[i],p=S.pl[S.own[i]];S.m[i]=true;p.cash+=s.price/2;say(`${nm(p)} mortgaged ${s.en} (+${sr(s.price/2)}).`,`${nm(p)} رهن ${s.ar} (+${sa(s.price/2)}).`)}
function unmort(i){const s=D.sp[i],p=S.pl[S.own[i]];p.cash-=lift(i);S.m[i]=false;say(`${nm(p)} lifted the mortgage on ${s.en} (−${sr(lift(i))}).`,`${nm(p)} فكّ رهن ${s.ar} (−${sa(lift(i))}).`)}

// ---------- turn flow ----------
function afterPh(){return S.again&&!P().jail?'roll':'end'}
function finish(){S.ph=S.over?'over':afterPh();S.offer=null;S.pend=null;S.debt=null;go()}
function gainGo(p,exact){const x2=exact&&rl().go2,v=x2?400:200;stat(S.pl.indexOf(p),'go');fxTx(-1,S.pl.indexOf(p),v);p.cash+=v;
 say(x2?`${nm(p)} landed on GO and collected double: ${sr(v)}.`:`${nm(p)} passed GO and collected ${sr(v)}.`,x2?`${nm(p)} وقف على انطلق وجمع راتبًا مضاعفًا: ${sa(v)}.`:`${nm(p)} مرّ على انطلق وجمع ${sa(v)}.`)}
const toPot=v=>{if(rl().jp)S.pot=(S.pot||0)+v}; // Rest Stop jackpot: fees paid to the bank
function move(n){const p=P();p.pos+=n;if(p.pos>=40){p.pos-=40;gainGo(p,!p.pos)}fxPath(S.cur,p.pos,'f');land()}
function goTo(i,ctx){const p=P();if(i<=p.pos)gainGo(p,!i);p.pos=i;fxPath(S.cur,i,'f');land(ctx)}
function jail(){const p=P();stat(S.cur,'jail');p.pos=10;fxPath(S.cur,10,'t');p.jail=true;p.jt=0;S.again=false;say(`${nm(p)} goes to Jail.`,`${nm(p)} يذهب إلى السجن.`);finish()}
function land(ctx={}){
 const p=P(),i=p.pos,s=D.sp[i];
 if(s.t==='p'||s.t==='st'||s.t==='ut'){
  const o=S.own[i];
  if(o<0){if(p.cash+mortCash(S.cur)>=s.price){S.offer=i;S.ph='buy';say(`${nm(p)} landed on ${s.en} — buy it for ${sr(s.price)}${p.cash<s.price?' (mortgage lands to raise the cash)':''}${rl().auc?' or auction it':''}.`,`${nm(p)} وقف على ${s.ar} — اشترِها بـ${sa(s.price)}${p.cash<s.price?' (ارهن أراضيك لتوفير المبلغ)':''}${rl().auc?' أو اطرحها في المزاد':''}.`);return go()}
   if(!rl().auc){say(`${nm(p)} landed on ${s.en} but can't afford it — it stays with the bank.`,`${nm(p)} وقف على ${s.ar} ولا يملك ثمنها — تبقى للبنك.`);return finish()}
   say(`${nm(p)} landed on ${s.en} but can't afford it — it goes to auction.`,`${nm(p)} وقف على ${s.ar} ولا يملك ثمنها — تُطرح في المزاد.`);return startAuction(i)}
  if(o===S.cur||S.m[i]){return finish()}
  if(rl().jr&&S.pl[o].jail){say(`${nm(S.pl[o])} is in Jail — no rent for ${s.en}.`,`${nm(S.pl[o])} في السجن — لا إيجار عن ${s.ar}.`);return finish()}
  let r=rentOf(i,ctx);if(s.t==='ut'&&ctx.near)say(`Dice for the utility: ${ctx.roll}.`,`رمية المرفق: ${a(ctx.roll)}.`);
  say(`${nm(p)} owes ${nm(S.pl[o])} ${sr(r)} rent for ${s.en}.`,`على ${nm(p)} دفع إيجار ${sa(r)} لـ${nm(S.pl[o])} عن ${s.ar}.`);
  stat(o,'rentIn',r);stat(S.cur,'rentOut',r);return charge(r,o);
 }
 if(s.t==='tax'){say(`${nm(p)} pays ${s.en}: ${sr(s.amt)}.`,`${nm(p)} يدفع ${s.ar}: ${sa(s.amt)}.`);return charge(s.amt,-1)}
 if(s.t==='ch'||s.t==='cc'){const k=s.t,idx=S.decks[k].shift();S.pend={k,idx};S.ph='card';return go()}
 if(s.t==='gojail')return jail();
 if(s.t==='rest'&&S.pot){const v=S.pot;S.pot=0;fxTx(-1,S.cur,v);p.cash+=v;say(`${nm(p)} wins the Rest Stop jackpot: ${sr(v)}!`,`${nm(p)} يربح جائزة الاستراحة: ${sa(v)}!`)}
 finish();
}
function afterDebt(){if(S.pendMove){const n=S.pendMove;S.pendMove=0;S.debt=null;return move(n)}finish()}
function charge(amt,to){const p=P();
 if(p.cash>=amt){pay(p,to,amt);return finish()}
 S.debt={amt,to};S.ph='debt';BKC=false;say(`${nm(p)} needs ${sr(amt)} — sell or mortgage to raise cash.`,`${nm(p)} يحتاج ${sa(amt)} — بِع أو ارهن لتوفير المبلغ.`);go()}
function pay(p,to,amt){fxTx(S.pl.indexOf(p),to,amt);p.cash-=amt;if(to==='all'){const o=S.pl.filter(q=>q!==p&&!q.out),each=amt/o.length;o.forEach(q=>q.cash+=each)}else if(to>=0)S.pl[to].cash+=amt;else toPot(amt)}
function applyCard(){
 const {k,idx}=S.pend,e=EFF[k][idx],p=P(),others=S.pl.filter(q=>q!==p&&!q.out);
 if(!e.free)S.decks[k].push(idx);
 const c=D[k][idx];say(`${nm(p)}: ${c[0]}`,`${nm(p)}: ${c[1]}`);S.pend=null;
 if(e.mv!==undefined)return goTo(e.mv);
 if(e.near){let i=p.pos;do{i=(i+1)%40}while(D.sp[i].t!==e.near);const ctx={near:e.near};if(e.near==='ut')ctx.roll=1+(Math.random()*6|0)+1+(Math.random()*6|0);return goTo(i,ctx)}
 if(e.gain){p.cash+=e.gain;return finish()}
 if(e.pay)return charge(e.pay,-1);
 if(e.free){p.free.push(k);return finish()}
 if(e.back){p.pos=(p.pos+37)%40;fxPath(S.cur,p.pos,'b');return land()}
 if(e.jail)return jail();
 if(e.rep){let h=0,t=0;S.own.forEach((o,i)=>{if(o===S.cur){if(S.h[i]===5)t++;else h+=S.h[i]}});return charge(h*e.rep[0]+t*e.rep[1],-1)}
 if(e.payall)return charge(e.payall*others.length,'all');
 if(e.collect){others.forEach(q=>{const v=Math.min(q.cash,e.collect);q.cash-=v;p.cash+=v});return finish()}
 finish();
}
const dice2=()=>[1+(Math.random()*6|0),1+(Math.random()*6|0)];
function roll(){roll2(dice2())}
function roll2(d){
 const p=P();S.dice=d;fxDice();
 say(`${nm(p)} rolled ${d[0]} + ${d[1]}.`,`${nm(p)} رمى ${a(d[0])} + ${a(d[1])}.`);
 if(p.jail){
  if(d[0]===d[1]){p.jail=false;S.again=false;say(`Doubles — ${nm(p)} is free!`,`رقمان متشابهان — خرج ${nm(p)} من السجن!`);return move(d[0]+d[1])}
  p.jt++;if(p.jt<3){S.again=false;return finish()}
  p.jail=false;S.again=false;say(`Third try — ${nm(p)} pays ${sr(50)} to leave Jail.`,`المحاولة الثالثة — ${nm(p)} يدفع ${sa(50)} للخروج.`);
  if(p.cash>=50){p.cash-=50;toPot(50);return move(d[0]+d[1])}S.pendMove=d[0]+d[1];return charge(50,-1);
 }
 S.again=d[0]===d[1];if(S.again){S.dbl++;if(S.dbl===3){S.dbl=0;say('Three doubles in a row!','ثلاث مرات متشابهة متتالية!');return jail()}}else S.dbl=0;
 move(d[0]+d[1]);
}
function leaveJail(how){const p=P();
 if(how==='pay'){p.cash-=50;toPot(50);say(`${nm(p)} paid ${sr(50)} to leave Jail.`,`${nm(p)} دفع ${sa(50)} للخروج من السجن.`)}
 else{const k=p.free.shift();S.decks[k].push(EFF[k].findIndex(e=>e.free));say(`${nm(p)} used a Get Out of Jail Free card.`,`${nm(p)} استخدم بطاقة الخروج المجاني.`)}
 p.jail=false;p.jt=0;go()}
function endTurn(){S.again=false;S.dbl=0;let n=S.cur;do{n=(n+1)%S.pl.length}while(S.pl[n].out);if(n<=S.cur){S.round++;if(S.hist)S.hist.push(S.pl.map(q=>q.out?0:worth(q)))}S.cur=n;S.ph='roll';
 if(S.limit&&S.round>S.limit)return timeUp();
 say(`${nm(P())}'s turn.`,`دور ${nm(P())}.`);go()}
// a move of the current player, from the buttons or (online) from the server: every rule is checked here. Returns true if it was played
function turnAct(x){const p=P(),ph=S.ph,jl=ph==='roll'&&p.jail;if(S.trade||S.auc||S.over)return false;
 if((x==='roll'||x==='jroll')&&ph==='roll')roll();
 else if(x==='jpay'&&jl&&p.cash>=50)leaveJail('pay');
 else if(x==='jcard'&&jl&&p.free.length)leaveJail('card');
 else if(x==='buy'&&ph==='buy'&&p.cash>=D.sp[S.offer].price)buy();
 else if(x==='skip'&&ph==='buy')skip();
 else if(x==='cardok'&&ph==='card')applyCard();
 else if(x==='end'&&ph==='end')endTurn();
 else if(x==='paydebt'&&ph==='debt'&&p.cash>=S.debt.amt){const d=S.debt;pay(p,d.to,d.amt);say(`${nm(p)} paid ${sr(d.amt)}.`,`${nm(p)} دفع ${sa(d.amt)}.`);afterDebt()}
 else if(x==='bankrupt'&&ph==='debt'&&worth(p)<S.debt.amt)bankrupt();
 else{const m=x.match(/^([bsmu])(\d{1,2})$/),i=m?+m[2]:40,k=S.cur;if(i>39||!['roll','end','debt','buy'].includes(ph))return false;
  if(m[1]==='b'&&canBuild(k,i))build(i);else if(m[1]==='s'&&canSell(k,i))sell(i);else if(m[1]==='m'&&canMort(k,i))mort(i);
  else if(m[1]==='u'&&S.own[i]===k&&S.m[i]&&p.cash>=lift(i))unmort(i);else return false;go()}
 return true}
let BKC=false; // bankruptcy asked once: the action bar shows the confirm buttons
function bankrupt(){const p=P(),to=S.debt?S.debt.to:-1,cr=typeof to==='number'&&to>=0?S.pl[to]:null,ids=S.own.map((o,i)=>o===S.cur?i:-1).filter(i=>i>=0);let bv=0;
 ids.forEach(i=>{if(S.h[i]){bv+=S.h[i]*D.sp[i].house/2;if(S.h[i]===5)S.bt++;else S.bh+=S.h[i];S.h[i]=0}
  if(cr)S.own[i]=to;else{S.own[i]=-1;S.m[i]=false}});
 const fee=cr?Math.min(mfee(ids),p.cash+bv+cr.cash):0; // creditor: buildings go back to the bank for half their cost; 10% fee on mortgaged lots received
 if(cr){cr.cash+=p.cash+bv-fee;cr.free.push(...p.free)}else p.free.forEach(k=>S.decks[k].push(EFF[k].findIndex(e=>e.free)));
 p.cash=0;p.free=[];p.out=true;S.debt=null;S.pendMove=0;BKC=false;
 say(`${nm(p)} is bankrupt${cr?' — everything goes to '+nm(cr):''}.`,`${nm(p)} أعلن إفلاسه${cr?' — وتذهب ممتلكاته إلى '+nm(cr):''}.`);
 if(bv&&cr)say(`The bank buys back the buildings: ${nm(cr)} gets ${sr(bv)}.`,`البنك يشتري المباني: ${nm(cr)} يحصل على ${sa(bv)}.`);
 if(fee)say(`${nm(cr)} pays the bank ${sr(fee)} (10% fee on the mortgaged lands received).`,`${nm(cr)} يدفع للبنك ${sa(fee)} (رسوم ١٠٪ على الأراضي المرهونة المستلمة).`);
 const alive=S.pl.filter(q=>!q.out);if(alive.length===1){S.over=true;S.ph='over';say(`${nm(alive[0])} wins the game!`,`${nm(alive[0])} فاز باللعبة!`);go();return showWin(alive[0])}
 if(!cr&&rl().auc&&ids.length){S.aucQ=ids;return startAuction(S.aucQ.shift())} // lands back with the bank go to auction one by one; aucEnd then ends the turn
 endTurn()}
const worth=p=>{const pi=S.pl.indexOf(p);return p.cash+S.own.reduce((t,o,i)=>o===pi?t+(S.m[i]?0:D.sp[i].price/2)+(S.h[i]?S.h[i]*D.sp[i].house/2:0):t,0)};

function timeUp(){const alive=S.pl.filter(q=>!q.out).sort((x,y)=>worth(y)-worth(x));S.over=true;S.ph='over';
 say(`Time's up after ${S.limit} rounds — ${nm(alive[0])} is the richest and wins!`,`انتهت الجولات (${a(S.limit)}) — ${nm(alive[0])} الأغنى وهو الفائز!`);go();showWin(alive[0])}
// ---------- computer players ----------
const LV={easy:{keep:300,buildKeep:600,skip:.3,jailPay:700},normal:{keep:120,buildKeep:350,skip:0,jailPay:450},hard:{keep:40,buildKeep:180,skip:0,jailPay:200}};
const lv=p=>LV[p.lvl]||LV.normal;
function cpuBuild(pid){let n=0,p=S.pl[pid],K=lv(p).buildKeep;S.own.forEach((o,i)=>{if(o===pid&&S.m[i]&&D.sp[i].t==='p'&&mono(pid,D.sp[i].g)&&p.cash-lift(i)>=K)unmort(i)});while(n++<20){const opts=S.own.map((o,i)=>o===pid&&canBuild(pid,i)&&p.cash-D.sp[i].house>=K?i:-1).filter(i=>i>=0);if(!opts.length)break;build(opts.sort((x,y)=>S.h[x]-S.h[y])[0])}
 S.own.forEach((o,i)=>{if(o===pid&&S.m[i]&&p.cash-lift(i)>=500)unmort(i)})}
// raise cash: mortgage lands outside full sets (cheapest first), then sell buildings evenly, then mortgage set lands
function cpuRaise(pid,need){const p=S.pl[pid],inSet=i=>D.sp[i].t==='p'&&mono(pid,D.sp[i].g);let n=0;while(p.cash<need&&n++<80){
 const m=S.own.map((o,i)=>canMort(pid,i)?i:-1).filter(i=>i>=0).sort((x,y)=>inSet(x)-inSet(y)||D.sp[x].price-D.sp[y].price);if(m.length&&!inSet(m[0])){mort(m[0]);continue}
 const s=S.own.map((o,i)=>canSell(pid,i)?i:-1).filter(i=>i>=0).sort((x,y)=>S.h[y]-S.h[x]);if(s.length){sell(s[0]);continue}
 if(!m.length)break;mort(m[0])}}
function cpuAct(){busy=false;if(!S||ANIM.on)return;const p=P();if(!p.cpu||S.over)return;
 if(S.trade||S.ph==='auction')return;if(S.ph==='roll'){if(cpuTradeTurn())return;cpuBuild(S.cur);if(p.jail){if(p.free.length)return leaveJail('card');if(p.cash>=lv(p).jailPay&&S.round<=12)return leaveJail('pay')}return roll()}
 if(S.ph==='buy'){const s=D.sp[S.offer],L=lv(p);if(p.cash-s.price>=(rl().auc?L.keep:L.keep/2)&&Math.random()>=L.skip)return buy();return skip()}  // no auctions: no second chance at a lower price, so keep a smaller reserve
 if(S.ph==='card')return cpuCard();
 if(S.ph==='debt'){cpuRaise(S.cur,S.debt.amt);if(p.cash>=S.debt.amt){const d=S.debt;pay(p,d.to,d.amt);return afterDebt()}return bankrupt()}
 if(S.ph==='end'){cpuBuild(S.cur);return endTurn()}}
function buy(){const p=P(),i=S.offer,s=D.sp[i];stat(S.cur,'buys');SFX.play('buy');fxTx(S.cur,-1,s.price);p.cash-=s.price;S.own[i]=S.cur;say(`${nm(p)} bought ${s.en} for ${sr(s.price)}.`,`${nm(p)} اشترى ${s.ar} بـ${sa(s.price)}.`);finish()}
function skip(){const s=D.sp[S.offer];if(!rl().auc){say(`${nm(P())} passed on ${s.en} — it stays with the bank.`,`${nm(P())} ترك ${s.ar} — تبقى للبنك.`);return finish()}say(`${nm(P())} put ${s.en} up for auction.`,`${nm(P())} طرح ${s.ar} في المزاد.`);SFX.play('bid');return startAuction(S.offer)}

// ===== Auctions + trading (owned by the auction/trade helper) =====
const sfx=n=>{try{SFX.play(n)}catch(e){}};
const ownsIn=(pid,g)=>grp(g).filter(j=>S.own[j]===pid).length;
const pname=i=>({en:D.sp[i].en,ar:D.sp[i].ar});
const humans=()=>S.pl.filter(q=>!q.out&&!q.cpu).length;
const LVL=pid=>(S.pl[pid]&&S.pl[pid].lvl)||'normal';
const mfee=ids=>ids.reduce((t,i)=>t+(S.m[i]?Math.ceil(D.sp[i].price/2*0.1):0),0); // official 10% fee when a mortgaged property changes hands
const st_=(pid,k)=>{try{stat(pid,k)}catch(e){}};
const waitTxt=pid=>T(`Waiting for ${nm(S.pl[pid])}…`,`بانتظار ${nm(S.pl[pid])}…`);
let aucSig='',trSig='';
const tradable=(pid,i)=>S.own[i]===pid&&(D.sp[i].t!=='p'||grp(D.sp[i].g).every(j=>!S.h[j]));
(()=>{const st=document.createElement('style');st.textContent=`
.auc-st{display:flex;justify-content:space-between;gap:10px;align-items:center;margin:10px 0;padding:10px 12px;border-radius:12px;background:var(--bg)}
.auc-st .big{font:900 24px/1.1 Cairo;font-variant-numeric:tabular-nums;white-space:nowrap}
.auc-who{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}
.auc-who span{padding:4px 10px;border-radius:20px;font-size:13px;font-weight:700;border:2px solid var(--line)}
.auc-who span.now{border-color:var(--gold);background:#fff3cf;color:#3a2a00}.auc-who span.gone{opacity:.4;text-decoration:line-through}
.auc-deed .dic{display:none!important}.auc-cash{font-size:14px;color:var(--mute)}
.auc-grid{display:grid;gap:14px;align-items:start}
@media (min-width:720px){.auc-grid{grid-template-columns:270px minmax(0,1fr)}}
@media (max-width:719px){.auc-side{order:-1}} /* phones: bidding first, deed below */
.auc-deed .deed td{padding:3px 8px;font-size:13px}.auc-deed .dh{padding:6px}.auc-deed .dh .n{font-size:19px}.auc-deed .df{font-size:12px;padding:6px 8px}
.auc-side .auc-st{margin-top:0}.auc-side .mb button{min-width:70px}
.auc-tm{margin:10px 0 0}.auc-tm .bar{height:8px;border-radius:6px;background:var(--line);overflow:hidden}.auc-tm .bar i{display:block;height:100%;background:#0d5a48;transition:width .25s linear}
.auc-tm.low .bar i{background:var(--red)}.auc-tm .t{font-size:13px;font-weight:700;margin-bottom:4px;font-variant-numeric:tabular-nums}
.tb-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:12px;margin-top:8px}
.tb-col{border:1px solid var(--line);border-radius:12px;padding:10px}
.tb-col h4{margin:0 0 6px;font-size:15px}
.tb-p{display:flex;align-items:center;gap:8px;width:100%;text-align:start;background:transparent;color:var(--ink);border:2px solid var(--line);margin:4px 0;padding:6px 10px;min-height:44px;font-weight:600}
.tb-p[aria-pressed=true]{border-color:#0d5a48;background:light-dark(#e3f2ea,#14352b)}
.tb-p .sw{width:10px;height:26px;border-radius:2px;flex:none}.tb-p small{display:block;color:var(--mute);font-weight:400}
.tb-cash{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin-top:8px}
.tb-cash b{min-width:86px;font-variant-numeric:tabular-nums;white-space:nowrap}
.tb-cash input{font-size:16px;min-height:44px}  /* under 16px iOS zooms the page */
.tb-cash button{min-height:44px;min-width:44px;padding:2px 8px;font-size:13px;background:var(--line);color:var(--ink)}
.tr-sum{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:start;margin:10px 0}
.tr-sum>div{border:1px solid var(--line);border-radius:12px;padding:8px 10px;font-size:14px}
.tr-sum .arrow{align-self:center;font-weight:900;font-size:20px}
.tr-sum ul{margin:4px 0 0;padding-inline-start:18px}`;document.head.appendChild(st)})();

// ---------- AUCTIONS ----------
let aucTimer=null;
const AUC_SECS=15;let aucClock=null,aucClockSig='',aucDeadline=0; // per-bidder countdown for humans; auto-pass at 0
function aucClockStop(){clearInterval(aucClock);aucClock=null;aucClockSig=''}
function aucClockStart(pid){if(aucClockSig===aucSig&&aucClock)return;aucClockStop();aucClockSig=aucSig;aucDeadline=Date.now()+AUC_SECS*1000;
 const tick=()=>{const el=$('auct');const left=Math.max(0,aucDeadline-Date.now());
  if(el){const sec=Math.ceil(left/1000);el.classList.toggle('low',sec<=5);el.querySelector('i').style.width=(left/(AUC_SECS*10))+'%';el.querySelector('.t').innerHTML=T(`${sec}s left to bid`,`${a(sec)} ث متبقية للمزايدة`)}
  if(left<=0){const sig=aucClockSig;aucClockStop();if(S&&S.auc&&aucSig===sig&&aucBidder()===pid&&NET.mine(pid)&&!srv())aucAct(pid,0)}};
 tick();aucClock=setInterval(tick,250)}
function aucValue(pid,i){const s=D.sp[i];let v=s.price;
 const L=LVL(pid);
 if(s.t==='p'){const mine=ownsIn(pid,s.g);if(mine>0)v*=L==='hard'?1.6*1.3:1.6;if(S.pl.some((q,k)=>k!==pid&&!q.out&&ownsIn(k,s.g)>=2))v*=L==='hard'?1.5:1.25}
 else if(s.t==='st')v*=1+.3*cnt(pid,'st');else if(s.t==='ut')v*=1+.4*cnt(pid,'ut');
 if(L==='easy')v*=.8;
 return Math.round(v*(0.9+Math.random()*0.2))}
function startAuction(i){
 const order=[];for(let k=1;k<=S.pl.length;k++){const id=(S.cur+k)%S.pl.length;if(!S.pl[id].out)order.push(id)}
 const val={};order.forEach(id=>{if(S.pl[id].cpu)val[id]=aucValue(id,i)});
 S.auc={i,bid:0,lead:-1,in:order,turn:0,val};S.ph='auction';S.offer=null;
 const s=D.sp[i];say(`Auction for ${s.en} — bidding starts.`,`مزاد على ${s.ar} — بدأت المزايدة.`);sfx('bid');
 go();}
const aucBidder=()=>{const A=S.auc;return A.in[A.turn%A.in.length]};
const aucOver=()=>{const A=S.auc;return !A.in.length||(A.in.length===1&&A.lead===A.in[0])};
function aucAct(pid,step){const A=S.auc;if(!A||aucBidder()!==pid)return;const s=D.sp[A.i],q=S.pl[pid],idx=A.turn%A.in.length;
 if(step>0&&A.bid+step<=q.cash){A.bid+=step;A.lead=pid;A.turn=idx+1;sfx('bid');
  say(`${nm(q)} bids ${sr(A.bid)} for ${s.en}.`,`${nm(q)} يزايد بـ${sa(A.bid)} على ${s.ar}.`)}
 else{A.in.splice(idx,1);A.turn=idx;say(`${nm(q)} passes.`,`${nm(q)} ينسحب.`)}
 save();aucNext()}
function aucNext(){const A=S.auc;if(!A)return;
 if(aucOver())return aucEnd();
 if(A.in.length&&aucBidder()===A.lead)A.turn++;  // safety: the leader never bids against themself
 go()}
function aucSchedule(){const A=S.auc;if(!A||aucTimer||aucOver()||!NET.runsCpu())return;const pid=aucBidder();if(!S.pl[pid].cpu)return;
 aucTimer=setTimeout(()=>{aucTimer=null;if(!S.auc||aucBidder()!==pid||!S.pl[pid].cpu)return;aucAct(pid,cpuBidStep(pid))},pace(humans()?650:220))}
function cpuBidStep(pid){const A=S.auc,q=S.pl[pid];let max=Math.min(A.val[pid]??aucValue(pid,A.i),q.cash-80);
 for(const st of [100,50,10]){const nb=A.bid+st;if(nb<=max&&(st===10||nb<=max*(st===100?.7:.85)))return st}return 0}
function aucEnd(){const A=S.auc,s=D.sp[A.i];clearTimeout(aucTimer);aucTimer=null;
 if(A.lead>=0){const w=S.pl[A.lead];w.cash-=A.bid;S.own[A.i]=A.lead;sfx('sold');
  say(`${nm(w)} wins the auction: ${s.en} for ${sr(A.bid)}.`,`${nm(w)} فاز بالمزاد: ${s.ar} بـ${sa(A.bid)}.`)}
 else say(`No bids — ${s.en} stays with the bank.`,`لا مزايدات — تبقى ${s.ar} مع البنك.`);
 if(A.lead>=0)st_(A.lead,'auctions');S.auc=null;aucSig='';aucClockStop();if(['auction'].includes($('ov').dataset.k))close();
 if(S.aucQ){if(S.aucQ.length)return startAuction(S.aucQ.shift());delete S.aucQ;return endTurn()} // bankrupt player's lands: next one, then the next turn
 finish()}
function showAuc(){const A=S.auc;if(!A)return;const s=D.sp[A.i],pid=aucBidder(),q=S.pl[pid],me=!q.cpu&&NET.mine(pid)&&!aucOver();aucSig=JSON.stringify([A.i,A.bid,A.lead,A.in,A.turn]);
 const ord=[];for(let k=1;k<=S.pl.length;k++){const id=(S.cur+k)%S.pl.length;if(!S.pl[id].out)ord.push(id)}
 const chips=ord.map(id=>`<span class="${id===pid?'now':''} ${A.in.includes(id)?'':'gone'}">${nm(S.pl[id])}${id===A.lead?' ★':''}</span>`).join('');
 const hand=!NET.on&&me&&pid!==S.cur&&humans()>1?`<p class="meta">${T(`Hand the device to ${nm(q)}.`,`أعطِ الجهاز لـ${nm(q)}.`)}</p>`:'';
 const steps=[10,50,100].map(st=>`<button data-act="aub${st}" ${me&&A.bid+st<=q.cash?'':'disabled'}>${T('+'+st,'+'+a(st))}</button>`).join('');
 open(`<h3>${T('Auction','مزاد')}</h3><div class="auc-grid"><div class="auc-deed">${deedHTML(A.i)}</div><div class="auc-side">
 <div class="auc-st"><div><div class="meta">${T('High bid','أعلى عرض')}</div><div class="big">${M(A.bid)}</div></div><div style="text-align:end"><div class="meta">${T('Leader','المتصدّر')}</div><b>${A.lead>=0?nm(S.pl[A.lead]):T('No bids yet','لا عروض بعد')}</b></div></div>
 <div class="auc-who">${chips}</div>
 <div style="margin:8px 0"><b>${T(`${nm(q)}'s turn to bid`,`دور ${nm(q)} في المزايدة`)}</b><div class="auc-cash">${q.cpu?T('Thinking…','يفكّر…'):me?`<b>${M(q.cash)}</b> ${T('available','متاح')}`:waitTxt(pid)}</div></div>${hand}
 ${me?`${NET.on?'<div class="auc-tm" id="auct"><div class="t"></div><div class="bar"><i></i></div></div>':''}<div class="mb">${steps}<button class="alt" data-act="aupass">${T('Pass','انسحاب')}</button></div>`:''}</div></div>`,'auction');
 if(me&&NET.on)aucClockStart(pid);else aucClockStop()}  // countdown only online, where others wait on this bidder

// ---------- TRADING ----------
const ownAfter=t=>{const o=S.own.slice();t.give.forEach(i=>o[i]=t.to);t.get.forEach(i=>o[i]=t.from);return o};
function propVal(pid,i,receiving,after){const s=D.sp[i],L=LVL(pid);let v=S.m[i]?s.price/2:s.price;
 if(s.t==='p'){const g=grp(s.g);
  if(receiving){if(g.every(j=>after[j]===pid))v*=L==='hard'?3.9:3}
  else{if(ownsIn(pid,s.g)>=2)v*=2.5;const other=after[i];if(g.every(j=>after[j]===other))v*=L==='hard'?4.5:3}}  // completing a rival's set: worth far more than its price
 else if(s.t==='st')v*=receiving?1+.25*S.own.filter((o,j)=>after[j]===pid&&D.sp[j].t==='st').length:1+.25*(cnt(pid,'st')-1);
 return v}
// evaluate trade t from the point of view of CPU player `pid` (either side)
function cpuEval(pid,t){const after=ownAfter(t),isTo=pid===t.to;
 const recvIds=isTo?t.give:t.get,giveIds=isTo?t.get:t.give,cashIn=isTo?t.cashGive:t.cashGet,cashOut=isTo?t.cashGet:t.cashGive;
 const L=LVL(pid),fee=mfee(recvIds);
 const gain=recvIds.reduce((s,i)=>s+propVal(pid,i,true,after),0)+cashIn,lose=giveIds.reduce((s,i)=>s+propVal(pid,i,false,after),0)+cashOut+fee;
 if((cashOut>0||fee>0)&&S.pl[pid].cash-cashOut+cashIn-fee<50)return{ok:false,why:['That would leave me short of cash.','هذا سيتركني بلا نقد كافٍ.']};
 if(giveIds.some(i=>D.sp[i].t==='p'&&ownsIn(pid,D.sp[i].g)>=2)&&gain<lose*1.1)return{ok:false,why:['That breaks up a colour set I\'m building.','هذا يفكّك مجموعة أبنيها.']};
 if(gain-lose>=lose*(({easy:0,normal:0.1,hard:0.25}[L]??0.1)+(Math.sin(pid*12.9898+S.round*78.233)*43758.5453%1+1)%1*.15))return{ok:true}; // hidden margin, fixed per computer per round: resending a declined offer can't roll a yes
 return{ok:false,why:['Not enough value for me.','العرض غير كافٍ بالنسبة لي.']}}
const liq=ids=>ids.reduce((s,i)=>s+(S.m[i]?0:D.sp[i].price/2),0); // what the lands would raise (as in worth())
function tradeValid(t){const a1=S.pl[t.from],b1=S.pl[t.to];if(!a1||!b1||a1.out||b1.out)return false;
 // a player in debt may only trade if it doesn't lower what they can raise, so they can't gift it all away from the creditor
 if(S.ph==='debt'&&(t.from===S.cur?t.cashGet-t.cashGive-mfee(t.get)+liq(t.get)-liq(t.give):t.to===S.cur?t.cashGive-t.cashGet-mfee(t.give)+liq(t.give)-liq(t.get):0)<0)return false;
 return t.give.every(i=>tradable(t.from,i))&&t.get.every(i=>tradable(t.to,i))&&a1.cash>=t.cashGive&&b1.cash>=t.cashGet
  &&a1.cash-t.cashGive+t.cashGet>=mfee(t.get)&&b1.cash-t.cashGet+t.cashGive>=mfee(t.give)}
const listNames=(ids,ar)=>ids.length?ids.map(i=>ar?D.sp[i].ar:D.sp[i].en).join(ar?'، ':', '):'';
function tradeText(t){const parts=(ids,c,ar)=>[listNames(ids,ar),c?(ar?sa(c):sr(c)):''].filter(Boolean).join(ar?' + ':' + ')||(ar?'لا شيء':'nothing');
 return [`${nm(S.pl[t.from])} gives ${parts(t.give,t.cashGive)} ⇄ ${nm(S.pl[t.to])} gives ${parts(t.get,t.cashGet)}.`,
  `${nm(S.pl[t.from])} يعطي ${parts(t.give,t.cashGive,1)} ⇄ ${nm(S.pl[t.to])} يعطي ${parts(t.get,t.cashGet,1)}.`]}
function feeLine(t){const fa=mfee(t.get),fb=mfee(t.give);if(!fa&&!fb)return '';
 const one=(pid,f)=>f?T(`${nm(S.pl[pid])} pays ${sr(f)}`,`${nm(S.pl[pid])} يدفع ${sa(f)}`):'';
 return `<p class="meta"><b>${T('Mortgage fee (10% to the bank)','رسوم الرهن (١٠٪ للبنك)')}:</b> ${[one(t.from,fa),one(t.to,fb)].filter(Boolean).join(' · ')}</p>`}
function applyTrade(t){const fa=mfee(t.get),fb=mfee(t.give);t.give.forEach(i=>S.own[i]=t.to);t.get.forEach(i=>S.own[i]=t.from);
 S.pl[t.from].cash+=t.cashGet-t.cashGive-fa;S.pl[t.to].cash+=t.cashGive-t.cashGet-fb;UNDO=null;sfx('coin');st_(t.from,'trades');st_(t.to,'trades');
 const [en,ar]=tradeText(t);say('Trade done: '+en,'تمّت الصفقة: '+ar);
 if(fa||fb)say(`Mortgage fees paid to the bank: ${[fa?nm(S.pl[t.from])+' '+sr(fa):'',fb?nm(S.pl[t.to])+' '+sr(fb):''].filter(Boolean).join(', ')}.`,`رسوم رهن مدفوعة للبنك: ${[fa?nm(S.pl[t.from])+' '+sa(fa):'',fb?nm(S.pl[t.to])+' '+sa(fb):''].filter(Boolean).join('، ')}.`)}
function transfer(i,from,to,price){applyTrade({from:to,to:from,give:[],get:[i],cashGive:price,cashGet:0})}
// resolve a proposal: returns true if it waits for a human answer
function proposeTrade(t){
 if(!tradeValid(t))return false;
 const tgt=S.pl[t.to];
 if(tgt.cpu&&!NET.runsCpu()){S.trade=t;sfx('click');go();return true}
 if(tgt.cpu){const r=cpuEval(t.to,t);
  if(!t.cpuInit)toast(r.ok?`${nm(tgt)} accepted your trade.`:`${nm(tgt)} declined: ${r.why[0]}`,r.ok?`${nm(tgt)} قبل صفقتك.`:`${nm(tgt)} رفض: ${r.why[1]}`);  // the dialog closes, so say how it went
  if(r.ok){applyTrade(t)}else{if(t.cpuInit)S.decl[t.from+'-'+t.key]=S.round+(LVL(t.from)==='hard'?2:4);
   say(`${nm(tgt)} declined the trade: ${r.why[0]}`,`${nm(tgt)} رفض الصفقة: ${r.why[1]}`);sfx('click')}
  return false}
 S.trade=t;sfx('click');go();return true}
function cpuTradeTurn(){const pid=S.cur,me=S.pl[pid],L=LVL(pid);if(!NET.runsCpu())return false;if(L==='easy'&&Math.random()>.15)return false;
 const extra=L==='hard'?80:200,cool=L==='hard'?2:4;
 for(let g=0;g<8;g++){const ids=grp(g),miss=ids.filter(j=>S.own[j]!==pid);if(ids.length<2||miss.length!==1)continue;
  const i=miss[0],o=S.own[i];if(o<0||o===pid||S.pl[o].out||ids.some(j=>S.h[j])||(S.decl[pid+'-'+i]||0)>=S.round)continue;
  const want=Math.ceil(D.sp[i].price*(S.pl[o].cpu?3.8:2)/10)*10+50;let t=null; // a computer seller wants ~3.3-3.75x for a set-completing lot (propVal)
  if(me.cash>=want+extra)t={from:pid,to:o,give:[],get:[i],cashGive:want,cashGet:0};
  else{const spare=S.own.map((ow,j)=>ow===pid&&tradable(pid,j)&&!(D.sp[j].t==='p'&&(D.sp[j].g===g||ownsIn(pid,D.sp[j].g)>=2||grp(D.sp[j].g).every(k=>k===j||S.own[k]===o)))?j:-1).filter(j=>j>=0).sort((x,y)=>D.sp[y].price-D.sp[x].price)[0];
   if(spare!==undefined){const c=Math.max(0,Math.ceil((want-D.sp[spare].price)/10)*10);if(me.cash>=c+150)t={from:pid,to:o,give:[spare],get:[i],cashGive:c,cashGet:0}}}
  if(!t)continue;t.cpuInit=true;t.key=i;
  if(S.pl[o].cpu){proposeTrade(t);return false}
  return proposeTrade(t)}
 return false}
function showTrade(){const t=S.trade;if(!t)return;const A=S.pl[t.from],B=S.pl[t.to],me=!B.cpu&&NET.mine(t.to);trSig=JSON.stringify(t);
 const box=(p,ids,c)=>`<div><b>${nm(p)}</b> ${T('gives','يعطي')}<ul>${ids.map(i=>`<li>${D.sp[i].en} <span class="ar">${D.sp[i].ar}</span>${S.m[i]?' · '+T('mortgaged','مرهون'):''}</li>`).join('')}${c?`<li>${M(c)}</li>`:''}${!ids.length&&!c?`<li>${T('nothing','لا شيء')}</li>`:''}</ul></div>`;
 open(`<h3>${T('Trade offer','عرض تبادل')}</h3><p>${T(`${nm(A)} proposes a trade to ${nm(B)}.`,`${nm(A)} يعرض صفقة على ${nm(B)}.`)}</p>
 <div class="tr-sum">${box(A,t.give,t.cashGive)}<div class="arrow">⇄</div>${box(B,t.get,t.cashGet)}</div>
 ${peekBtn()}${feeLine(t)}${me?(NET.on?'':`<p class="meta">${T(`Hand the device to ${nm(B)} to decide.`,`أعطِ الجهاز لـ${nm(B)} ليقرّر.`)}</p>`)+`<div class="mb"><button data-act="tyes">${T('Accept','قبول')}</button><button class="alt" data-act="tcounter">${T('Counter-offer','عرض مضاد')}</button><button class="alt" data-act="tno">${T('Decline','رفض')}</button></div>`:`<p><b>${B.cpu?T(`${nm(B)} is thinking…`,`${nm(B)} يفكّر…`):waitTxt(t.to)}</b></p>${!A.cpu&&NET.mine(t.from)?`<div class="mb"><button class="alt" data-act="tcancel">${T('Withdraw offer','اسحب العرض')}</button></div>`:''}`}`,'trade')}

// trade builder for the current human player
let TB=null;
const canTradeNow=()=>S&&!S.over&&!P().cpu&&NET.mine(S.cur)&&['roll','end','debt'].includes(S.ph)&&!S.trade&&!S.auc;
// builder still usable? (a counter-offer is built by the player who received the offer, possibly off-turn)
const builderOk=()=>TB&&S&&!S.over&&(TB.counter?S.trade&&S.trade.ctr:!S.trade)&&!S.auc&&!S.pl[TB.from].out&&!S.pl[TB.from].cpu&&NET.mine(TB.from)&&(TB.from!==S.cur||['roll','end','debt'].includes(S.ph));
const ctrTB=t=>({from:t.to,to:t.from,give:new Set(t.get),get:new Set(t.give),cg:t.cashGet,ct:t.cashGive,counter:true}); // counter-offer starts from the offer, sides swapped
function openBuilder(partner,getIds){const me=S.cur;const others=S.pl.map((q,k)=>k).filter(k=>k!==me&&!S.pl[k].out);if(!others.length)return;
 TB={from:me,to:others.includes(partner)?partner:others[0],give:new Set(),get:new Set(getIds||[]),cg:0,ct:0};showBuilder()}
function showBuilder(){const me=TB.from,P0=S.pl[me],Q=S.pl[TB.to];
 const others=TB.counter?[TB.to]:S.pl.map((q,k)=>k).filter(k=>k!==me&&!S.pl[k].out);
 const rows=(pid,set,pre)=>{const ids=S.own.map((o,i)=>tradable(pid,i)?i:-1).filter(i=>i>=0);
  return ids.length?ids.map(i=>`<button class="tb-p" data-act="${pre}${i}" aria-pressed="${set.has(i)}"><span class="sw" style="background:${D.sp[i].color||'#333'}"></span><span>${D.sp[i].en} <span class="ar">${D.sp[i].ar}</span><small>${M(D.sp[i].price)}${S.m[i]?' · '+T('mortgaged','مرهون'):''}</small></span></button>`).join(''):`<p class="meta">${T('No tradable properties.','لا عقارات قابلة للتبادل.')}</p>`};
 const cash=(side,v,max)=>`<div class="tb-cash"><b>${T('Cash','نقد')}</b><input type="number" inputmode="numeric" min="0" max="${max}" step="10" value="${v}" data-cash="${side}" aria-label="Cash amount · مبلغ النقد" style="width:6.5em">${[-100,-50,-10,10,50,100].map(d=>`<button data-act="trc${side}${d}" ${v+d<0||v+d>max?'disabled':''}>${d>0?'+':''}${d}</button>`).join('')}</div>`;
 const empty=!TB.give.size&&!TB.get.size&&!TB.cg&&!TB.ct,fl=feeLine({from:me,to:TB.to,give:[...TB.give],get:[...TB.get]});
 open(`<h3>${TB.counter?T('Counter-offer','عرض مضاد'):T('Propose a trade','اقترح صفقة')}</h3>${TB.counter?`<p class="meta">${T(`Edit the deal, then send it back to ${nm(Q)}.`,`عدّل الصفقة ثم أرسلها إلى ${nm(Q)}.`)}</p>`:''}
 <p class="meta">${T('Trade with','التبادل مع')}</p><div class="mb">${others.map(k=>`<button class="tgl" data-act="trp${k}" aria-pressed="${k===TB.to}">${nm(S.pl[k])}</button>`).join('')}</div>
 <div class="tb-cols"><div class="tb-col"><h4>${T('You give','تعطي')}</h4>${rows(me,TB.give,'trg')}${cash('g',TB.cg,P0.cash)}</div>
 <div class="tb-col"><h4>${T(`${nm(Q)} gives`,`${nm(Q)} يعطي`)}</h4>${rows(TB.to,TB.get,'trt')}${cash('t',TB.ct,Q.cash)}</div></div>
 ${fl}<p class="meta">${T('Properties in colour sets with buildings can\'t be traded. Mortgages stay with the property; whoever receives a mortgaged property pays the bank 10% of its mortgage.','لا يمكن تبادل عقارات من مجموعة فيها مبانٍ. يبقى الرهن مع العقار، ومن يستلم عقارًا مرهونًا يدفع للبنك ١٠٪ من قيمة رهنه.')}</p>
 ${peekBtn()}<div class="mb"><button data-act="trgo" ${empty?'disabled':''}>${TB.counter?T('Send counter-offer','أرسل العرض المضاد'):T('Propose','اعرض الصفقة')}</button><button class="alt" data-act="trx">${T('Cancel','إلغاء')}</button></div>`,'tradeb')}

EXT_ACTS.push((x,b)=>{
 if(!S)return false;
 // auction
 if(x.startsWith('au')){const A=S.auc;if(!A)return true;const pid=aucBidder();if(S.pl[pid].cpu||!NET.mine(pid))return true;
  if(x==='aupass')aucAct(pid,0);else{const st=+x.slice(3);if(st)aucAct(pid,st)}return true}
 // trade answer
 if((x==='tyes'||x==='tno'||x==='tcounter')&&S.trade&&(S.pl[S.trade.to].cpu||!NET.mine(S.trade.to)))return true;
 if(x==='tcancel'&&S.trade){const t=S.trade;if(S.pl[t.from].cpu||!NET.mine(t.from))return true;S.trade=null;close();say(`${nm(S.pl[t.from])} withdrew the trade offer.`,`${nm(S.pl[t.from])} سحب عرض التبادل.`);busy=false;go();return true}
 if(x==='tyes'&&S.trade){const t=S.trade;S.trade=null;close();if(tradeValid(t))applyTrade(t);else say('That trade is no longer possible.','لم تعد هذه الصفقة ممكنة.');busy=false;go();return true}
 if(x==='tno'&&S.trade){const t=S.trade;S.trade=null;if(t.cpuInit)S.decl[t.from+'-'+t.key]=S.round+4;close();say(`${nm(S.pl[t.to])} declined the trade.`,`${nm(S.pl[t.to])} رفض الصفقة.`);busy=false;go();return true}
 if(x==='tcounter'&&S.trade){const t=S.trade;if(t.ctr)return true;t.ctr=1;if(t.cpuInit)S.decl[t.from+'-'+t.key]=S.round+4; // the offer stays open while it is countered, so the game waits
  say(`${nm(S.pl[t.to])} is making a counter-offer.`,`${nm(S.pl[t.to])} يقدّم عرضًا مضادًا.`);TB=ctrTB(t);busy=false;go();return true}
 // builder
 if(x==='trade'){if(canTradeNow())openBuilder();return true}
 if(/^offer\d+$/.test(x)){const i=+x.slice(5);if(canTradeNow()&&S.own[i]>=0&&S.own[i]!==S.cur)openBuilder(S.own[i],tradable(S.own[i],i)?[i]:[]);return true}
 if(!TB||$('ov').dataset.k!=='tradeb')return x.startsWith('tr');
 let m;
 if(m=x.match(/^trp(\d+)$/)){if(TB.counter)return true;TB={from:TB.from,to:+m[1],give:TB.give,get:new Set(),cg:TB.cg,ct:0};sfx('click');showBuilder();return true}
 if(m=x.match(/^tr([gt])(\d+)$/)){const set=m[1]==='g'?TB.give:TB.get,i=+m[2];set.has(i)?set.delete(i):set.add(i);showBuilder();return true}
 if(m=x.match(/^trc([gt])(-?\d+)$/)){const d=+m[2];if(m[1]==='g')TB.cg=Math.max(0,Math.min(S.pl[TB.from].cash,TB.cg+d));else TB.ct=Math.max(0,Math.min(S.pl[TB.to].cash,TB.ct+d));showBuilder();return true}
 if(x==='trx'){const c=TB.counter&&S.pl[TB.from];TB=null;close();if(!c)return render(),true;if(srv())return netAct('tno');
  S.trade=null;say(`${nm(c)} declined the trade.`,`${nm(c)} رفض الصفقة.`);busy=false;go();return true}
 if(x==='trgo'){const t={from:TB.from,to:TB.to,give:[...TB.give],get:[...TB.get],cashGive:TB.cg,cashGet:TB.ct};if(srv()){TB=null;close();return netAct('trgo',t)}if(TB.counter)S.trade=null;TB=null;close();busy=false;
  if(!tradeValid(t))say('That trade is no longer possible.','لم تعد هذه الصفقة ممكنة.');if(!proposeTrade(t))go();return true}
 return false});

EXT_RENDER.push(()=>{if(!S)return;const k=$('ov').dataset.k;
 if(k==='auction'&&!S.auc){aucSig='';close()}
 if(k==='trade'&&!S.trade){trSig='';close()}
 if(k==='tradeb'&&!builderOk()){TB=null;close()}
 if(S.ph==='auction'&&S.auc){const A=S.auc;if(k!=='auction'||aucSig!==JSON.stringify([A.i,A.bid,A.lead,A.in,A.turn]))showAuc();aucSchedule();return}
 if(S.trade){const t=S.trade;
  if(t.ctr&&!S.pl[t.to].cpu&&NET.mine(t.to)){if(!TB)TB=ctrTB(t);if($('ov').dataset.k!=='tradeb')showBuilder()} // the counter window can't be lost: it comes back until sent or cancelled
  else if(k!=='trade'||trSig!==JSON.stringify(t))showTrade();
  if(S.pl[t.to]&&S.pl[t.to].cpu&&NET.runsCpu()&&!cpuRespT)cpuRespT=setTimeout(()=>{cpuRespT=null;const t2=S.trade;if(!t2||!S.pl[t2.to].cpu)return;
   const r=cpuEval(t2.to,t2);S.trade=null;if(r.ok&&tradeValid(t2))applyTrade(t2);else{if(t2.cpuInit)S.decl[t2.from+'-'+t2.key]=S.round+4;say(`${nm(S.pl[t2.to])} declined the trade: ${r.why?r.why[0]:'not possible.'}`,`${nm(S.pl[t2.to])} رفض الصفقة: ${r.why?r.why[1]:'غير ممكنة.'}`)}
   close();busy=false;go()},pace(600))}});
let cpuRespT=null;
// typed cash amount: update the draft without redrawing, so the next click (e.g. Propose) still lands
document.addEventListener('input',e=>{const i=e.target.closest&&e.target.closest('[data-cash]');if(!i||!TB||!S)return;
 const g=i.dataset.cash==='g',v=Math.max(0,Math.min(S.pl[g?TB.from:TB.to].cash,Math.floor(+i.value||0)));if(g)TB.cg=v;else TB.ct=v;
 const b=document.querySelector('[data-act="trgo"]');if(b)b.disabled=!TB.give.size&&!TB.get.size&&!TB.cg&&!TB.ct});
document.addEventListener('change',e=>{if(e.target.closest&&e.target.closest('[data-cash]')&&TB&&S)e.target.value=e.target.dataset.cash==='g'?TB.cg:TB.ct});
// keep auction / trade answers from being dismissed with Escape
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&(['auction','trade'].includes($('ov').dataset.k)||$('ov').dataset.k==='tradeb'&&TB&&TB.counter))e.stopImmediatePropagation()},true);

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
