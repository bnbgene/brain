// Paid in Faith: original shirt graphics, drawn in SVG (each 600x600).
// Used by the store page and by render.js, which exports print PNGs.
var PIF = (function () {
  var C = { ink: '#141210', bone: '#f1e8d6', red: '#c8161d', blood: '#8e0f14', orange: '#f26a1b', gold: '#ffc23d', green: '#2f4a33', navy: '#1d2a5c' };

  function rnd(seed) { var s = seed % 2147483647; if (s <= 0) s += 2147483646; return function () { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; }; }

  function tongue(w, h, c) {
    return 'M' + (-w / 2) + ',0 C' + (-w * .62) + ',' + (-h * .42) + ' ' + (c * .2 - w * .1) + ',' + (-h * .5) + ' ' + (c * .7 - w * .08) + ',' + (-h * .72) +
      ' S' + (c - w * .02) + ',' + (-h * .9) + ' ' + c + ',' + (-h) +
      ' C' + (c * .4 + w * .2) + ',' + (-h * .78) + ' ' + (w * .62) + ',' + (-h * .5) + ' ' + (w / 2) + ',0 Z';
  }

  // Ring of flames around an ellipse. Three colour layers with an outer outline.
  function fire(cx, cy, rx, ry, o) {
    o = o || {};
    var r = rnd(o.seed || 7), n = o.n || 19, a0 = o.a0 || 150, a1 = o.a1 || 390, size = o.size || 1;
    var T = [];
    for (var i = 0; i < n; i++) {
      var a = (a0 + (a1 - a0) * i / (n - 1)) * Math.PI / 180;
      var up = Math.max(0, -Math.sin(a));
      var dir = Math.atan2(Math.sin(a) * .35 - .65, Math.cos(a) * .5);
      T.push({ x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a), rot: dir * 180 / Math.PI + 90,
        w: (62 + r() * 26) * size, h: (60 + 85 * up + r() * 50) * size, c: (r() < .5 ? -1 : 1) * (14 + r() * 22) * size });
    }
    var gid = 'f' + (o.seed || 7);
    var defs = '<defs>' +
      '<radialGradient id="' + gid + 'r" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + (rx * 1.9) + '"><stop offset=".35" stop-color="#ff4a1c"/><stop offset=".75" stop-color="#c8161d"/><stop offset="1" stop-color="#6e0709"/></radialGradient>' +
      '<radialGradient id="' + gid + 'o" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + (rx * 1.6) + '"><stop offset=".4" stop-color="#ffb428"/><stop offset="1" stop-color="#ef4e14"/></radialGradient>' +
      '<radialGradient id="' + gid + 'y" gradientUnits="userSpaceOnUse" cx="' + cx + '" cy="' + cy + '" r="' + (rx * 1.35) + '"><stop offset=".5" stop-color="#fff6c4"/><stop offset="1" stop-color="#ffc23d"/></radialGradient></defs>';
    function layer(s, fill, stroke) {
      var core = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx * (.55 + s * .45) + '" ry="' + ry * (.55 + s * .45) + '"/>';
      var t = T.map(function (q) { return '<path transform="translate(' + q.x + ',' + q.y + ') rotate(' + q.rot + ')" d="' + tongue(q.w * s, q.h * s, q.c * s) + '"/>'; }).join('');
      var g = '';
      if (stroke) g += '<g fill="' + C.ink + '" stroke="' + C.ink + '" stroke-width="14" stroke-linejoin="round">' + core + t + '</g>';
      return g + '<g fill="' + fill + '">' + core + t + '</g>';
    }
    return defs + layer(1, 'url(#' + gid + 'r)', true) + layer(.74, 'url(#' + gid + 'o)') + layer(.46, 'url(#' + gid + 'y)');
  }

  var FONTS = "https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;600;800&family=Pirata+One&family=Space+Mono:wght@400;700&family=Permanent+Marker&family=UnifrakturCook:wght@700&family=Yellowtail&family=Herr+Von+Muellerhoff&display=swap";

  function wrap(inner) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">' + inner + '</svg>'; }
  function t(x, y, s, font, size, fill, extra) { return '<text x="' + x + '" y="' + y + '" font-family="' + font + '" font-size="' + size + '" fill="' + fill + '" text-anchor="middle" ' + (extra || '') + '>' + s + '</text>'; }

  // 1. Flame crest: PAID IN / FAITH / EST 2026
  function crest() {
    var shield = 'M175,190 H425 V330 C425,415 365,455 300,488 C235,455 175,415 175,330 Z';
    var s = fire(300, 320, 150, 175, { seed: 11, n: 17, a0: 140, a1: 400 });
    s += '<path d="' + shield + '" fill="' + C.ink + '" stroke="' + C.ink + '" stroke-width="22"/>';
    s += '<path d="' + shield + '" fill="' + C.ink + '" stroke="' + C.red + '" stroke-width="10"/>';
    s += '<path d="M190,205 H410 V330 C410,405 357,440 300,470 C243,440 190,405 190,330 Z" fill="none" stroke="' + C.bone + '" stroke-width="2.5"/>';
    s += '<defs><linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#d9d6d0"/><stop offset=".5" stop-color="#8d8a85"/><stop offset=".62" stop-color="#e9e6e0"/><stop offset="1" stop-color="#b9b5ae"/></linearGradient><linearGradient id="goldg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#ffc23d"/><stop offset=".55" stop-color="#c98a12"/><stop offset="1" stop-color="#ffd76a"/></linearGradient></defs>';
    s += t(300, 278, 'PAID IN', 'Anton', 50, 'url(#goldg)', 'letter-spacing="5" stroke="#3a2205" stroke-width="2"');
    // ribbon with folded tails
    s += '<path d="M72,322 H132 V392 H72 L94,357 Z" fill="' + C.blood + '" stroke="' + C.ink + '" stroke-width="6" stroke-linejoin="round"/>';
    s += '<path d="M528,322 H468 V392 H528 L506,357 Z" fill="' + C.blood + '" stroke="' + C.ink + '" stroke-width="6" stroke-linejoin="round"/>';
    s += '<path d="M112,296 C200,286 400,286 488,296 V370 C400,360 200,360 112,370 Z" fill="' + C.ink + '" stroke="' + C.bone + '" stroke-width="6"/>';
    s += t(305, 359, 'FAITH', 'Anton', 78, C.red, 'letter-spacing="10"');
    s += t(300, 355, 'FAITH', 'Anton', 78, 'url(#chrome)', 'letter-spacing="10" stroke="' + C.ink + '" stroke-width="2"');
    s += t(300, 410, 'EST. 2026', 'Anton', 24, C.bone, 'letter-spacing="6"');
    s += '<path d="M300,422 v34 M290,433 h20" stroke="' + C.red + '" stroke-width="5"/>';
    return wrap(s);
  }

  // 2. Tetelestai receipt
  function receipt() {
    var z = ''; for (var i = 0; i <= 20; i++) z += (150 + i * 15) + ',' + (i % 2 ? 560 : 548) + ' ';
    var s = '<g transform="rotate(-3 300 300)"><polygon points="150,36 450,36 450,548 ' + z.trim().split(' ').reverse().join(' ') + '" fill="' + C.bone + '" stroke="' + C.ink + '" stroke-width="4"/>';
    var m = 'Space Mono';
    s += t(300, 82, 'CALVARY HILL', 'Anton', 34, C.ink, 'letter-spacing="3"');
    s += t(300, 106, 'GOLGOTHA, JERUSALEM', m, 13, C.ink);
    s += '<path d="M170,120 H430" stroke="' + C.ink + '" stroke-dasharray="5 5" stroke-width="2"/>';
    var rows = [['DATE', '~33 AD'], ['TIME', '3:00 PM'], ['ITEM', 'MY SINS'], ['QTY', 'ALL OF THEM'], ['PAID BY', 'JESUS'], ['METHOD', 'GRACE']];
    rows.forEach(function (r, k) { var y = 150 + k * 28; s += '<text x="172" y="' + y + '" font-family="' + m + '" font-size="16" fill="' + C.ink + '">' + r[0] + '</text><text x="428" y="' + y + '" font-family="' + m + '" font-size="16" font-weight="700" fill="' + C.ink + '" text-anchor="end">' + r[1] + '</text>'; });
    s += '<path d="M170,312 H430" stroke="' + C.ink + '" stroke-dasharray="5 5" stroke-width="2"/>';
    s += '<text x="172" y="346" font-family="' + m + '" font-size="18" font-weight="700" fill="' + C.ink + '">BALANCE DUE</text><text x="428" y="346" font-family="' + m + '" font-size="18" font-weight="700" fill="' + C.ink + '" text-anchor="end">$0.00</text>';
    var bars = ''; var r = rnd(33), x = 182;
    while (x < 418) { var w = 2 + Math.floor(r() * 4); bars += '<rect x="' + x + '" y="472" width="' + w + '" height="40" fill="' + C.ink + '"/>'; x += w + 2 + Math.floor(r() * 3); }
    s += bars + t(300, 528, 'JOHN 19:30', m, 14, C.ink, 'font-weight="700" letter-spacing="3"');
    s += '<g transform="rotate(-7 300 404)" opacity=".92"><rect x="172" y="370" width="256" height="66" rx="8" fill="none" stroke="' + C.red + '" stroke-width="6"/>' + t(300, 418, 'PAID IN FULL', 'Anton', 42, C.red, 'letter-spacing="3"') + '</g>';
    s += t(300, 462, 'TETELESTAI', m, 13, C.ink, 'letter-spacing="6"');
    return wrap(s + '</g>');
  }

  // 3. Kingdom note (a faith "bill"; clearly not real money)
  function note() {
    var g = C.green, s = '<rect x="40" y="150" width="520" height="300" rx="14" fill="' + C.bone + '" stroke="' + g + '" stroke-width="8"/>';
    s += '<rect x="58" y="168" width="484" height="264" rx="8" fill="none" stroke="' + g + '" stroke-width="2"/>';
    var guil = ''; for (var i = 0; i < 26; i++) guil += '<ellipse cx="300" cy="300" rx="' + (70 + i * 1.6) + '" ry="' + (96 - i * 1.2) + '" fill="none" stroke="' + g + '" stroke-width=".9" opacity=".55" transform="rotate(' + i * 7 + ' 300 300)"/>';
    s += guil + '<ellipse cx="300" cy="300" rx="62" ry="82" fill="' + C.bone + '" stroke="' + g + '" stroke-width="4"/>';
    for (var k = 0; k < 24; k++) { var a = k * 15 * Math.PI / 180; s += '<path d="M' + (300 + 18 * Math.cos(a)) + ',' + (296 + 18 * Math.sin(a)) + ' L' + (300 + 50 * Math.cos(a)) + ',' + (296 + 60 * Math.sin(a)) + '" stroke="' + C.gold + '" stroke-width="2"/>'; }
    s += '<path d="M300,246 V350 M272,276 H328" stroke="' + g + '" stroke-width="12" stroke-linecap="square"/>';
    s += t(300, 202, 'THE KINGDOM OF HEAVEN', 'Pirata One', 34, g);
    s += t(300, 418, 'PAID IN FAITH', 'Anton', 34, g, 'letter-spacing="6"');
    s += t(140, 300, 'ONE', 'Anton', 46, g) + t(140, 332, 'FAITH', 'Space Mono', 16, g, 'font-weight="700" letter-spacing="4"');
    s += t(460, 300, 'ONE', 'Anton', 46, g) + t(460, 332, 'FAITH', 'Space Mono', 16, g, 'font-weight="700" letter-spacing="4"');
    ['92,214', '508,214', '92,404', '508,404'].forEach(function (p) { var q = p.split(','); s += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="22" fill="none" stroke="' + g + '" stroke-width="3"/>' + t(q[0], +q[1] + 10, '1', 'Anton', 28, g); });
    s += t(140, 372, 'MATT 6:20', 'Space Mono', 13, C.red, 'font-weight="700"') + t(460, 372, 'No. 000777', 'Space Mono', 13, C.red, 'font-weight="700"');
    s += t(300, 122, 'IN GOD WE TRUST', 'Anton', 30, g, 'letter-spacing="8"');
    s += t(300, 500, 'TREASURES IN HEAVEN', 'Anton', 22, g, 'letter-spacing="8"');
    return wrap(s);
  }

  // 4. Paid in full wax seal
  function seal() {
    var r = rnd(5), pts = '';
    for (var i = 0; i < 40; i++) { var a = i / 40 * Math.PI * 2, R = 118 + r() * 16 + (i % 5 === 0 ? 14 : 0); pts += (300 + R * Math.cos(a)) + ',' + (318 + R * Math.sin(a)) + ' '; }
    var s = t(300, 150, 'PAID IN FULL', 'Anton', 86, C.ink, 'letter-spacing="2"');
    s += '<polygon points="' + pts + '" fill="' + C.red + '" stroke="' + C.blood + '" stroke-width="6" stroke-linejoin="round"/>';
    s += '<circle cx="300" cy="318" r="92" fill="' + C.blood + '"/><circle cx="300" cy="318" r="84" fill="' + C.red + '" stroke="#e0464b" stroke-width="3"/>';
    s += '<path d="M300,252 V384 M262,296 H338" stroke="' + C.blood + '" stroke-width="22" stroke-linecap="round"/><path d="M298,250 V382 M260,294 H336" stroke="#e85257" stroke-width="7" stroke-linecap="round"/>';
    s += t(300, 500, 'Paid In Full', 'Herr Von Muellerhoff', 84, C.ink);
    s += t(300, 545, 'JOHN 19:30', 'Inter', 16, C.ink, 'font-weight="800" letter-spacing="4"');
    return wrap(s);
  }

  // 5. No luck, all God
  function dice() {
    var s = fire(300, 300, 95, 80, { seed: 21, n: 13, a0: 180, a1: 360, size: .9 });
    function die(x, y, sc, rot, face) {
      var g = '<g transform="translate(' + x + ',' + y + ') rotate(' + rot + ') scale(' + sc + ')">';
      g += '<path d="M0,-60 L60,-30 L0,0 L-60,-30 Z" fill="#fff" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>';
      g += '<path d="M-60,-30 L0,0 V70 L-60,40 Z" fill="#e9e4dc" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>';
      g += '<path d="M60,-30 L0,0 V70 L60,40 Z" fill="#d6cfc4" stroke="' + C.ink + '" stroke-width="5" stroke-linejoin="round"/>';
      var p = [[0, -30]]; if (face === 3) p = [[-24, -32], [0, -30], [24, -28]];
      p.forEach(function (q) { g += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="9" ry="5" fill="' + C.ink + '"/>'; });
      [[-42, -2], [-18, 26], [-30, 12]].forEach(function (q) { g += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="5" ry="7" fill="' + C.red + '"/>'; });
      [[18, 10], [42, 40], [18, 40], [42, 10]].forEach(function (q) { g += '<ellipse cx="' + q[0] + '" cy="' + q[1] + '" rx="5" ry="7" fill="' + C.ink + '"/>'; });
      return g + '</g>';
    }
    s += die(262, 292, 1.05, -12, 1) + die(352, 336, .9, 14, 3);
    s += t(140, 470, 'NO LUCK', 'Permanent Marker', 54, C.bone, 'transform="rotate(-8 140 470)"');
    s += t(440, 470, 'ALL GOD', 'Permanent Marker', 54, C.bone, 'transform="rotate(-8 440 470)"');
    s += t(300, 548, 'PROVERBS 16:33', 'Inter', 16, C.red, 'font-weight="800" letter-spacing="4"');
    return wrap(s);
  }

  // 6. Know Jesus, Know Peace
  function peace() {
    var s = '', w = ['KNOW', 'JESUS', 'KNOW', 'PEACE'];
    w.forEach(function (x, i) {
      var y = 150 + i * 112;
      s += t(306, y + 6, x, 'Permanent Marker', 118, C.ink, 'transform="rotate(-4 300 ' + y + ')"');
      s += t(300, y, x, 'Permanent Marker', 118, i % 2 ? C.red : C.gold, 'transform="rotate(-4 300 ' + y + ')"');
    });
    s += t(300, 572, 'JOHN 14:27', 'Inter', 16, C.bone, 'font-weight="800" letter-spacing="4"');
    return wrap(s);
  }

  // 7. Faith over everything
  function over() {
    var s = '<path d="M300,196 V420 M246,256 H354" stroke="#8d8a86" stroke-width="30"/><path d="M300,196 V420 M246,256 H354" stroke="' + C.ink + '" stroke-width="18"/>';
    for (var k = 0; k < 16; k++) { var a = k * 22.5 * Math.PI / 180; s += '<path d="M' + (300 + 30 * Math.cos(a)) + ',' + (256 + 30 * Math.sin(a)) + ' L' + (300 + 70 * Math.cos(a)) + ',' + (256 + 70 * Math.sin(a)) + '" stroke="#bdb8b0" stroke-width="2"/>'; }
    s += t(300, 170, 'Faith', 'UnifrakturCook', 140, '#d9d4cc', 'stroke="' + C.ink + '" stroke-width="6" paint-order="stroke"');
    s += t(300, 470, 'Over Everything', 'UnifrakturCook', 76, '#d9d4cc', 'stroke="' + C.ink + '" stroke-width="5" paint-order="stroke"');
    s += t(300, 540, 'PROVERBS 3:5-6', 'Inter', 16, C.red, 'font-weight="800" letter-spacing="4"');
    return wrap(s);
  }

  // 8. Without Christ I am nothing
  function nothing() {
    var s = t(300, 170, 'WITHOUT', 'Anton', 110, C.ink, 'letter-spacing="2"');
    s += t(300, 300, 'Christ', 'Yellowtail', 150, C.red, 'stroke="' + C.ink + '" stroke-width="4" paint-order="stroke"');
    s += t(300, 360, 'I AM', 'Anton', 52, C.ink, 'letter-spacing="10"');
    s += t(300, 480, 'Nothing', 'Yellowtail', 140, C.navy);
    s += t(300, 548, 'JOHN 15:5', 'Anton', 28, C.ink, 'letter-spacing="8"');
    return wrap(s);
  }

  // 9. B.I.C. Believer In Christ (own lettering, not the pen brand's logo)
  function bic() {
    var s = '<ellipse cx="300" cy="170" rx="90" ry="20" fill="none" stroke="' + C.gold + '" stroke-width="12"/>';
    s += t(300, 360, 'B.I.C.', 'Pirata One', 200, C.bone, 'stroke="' + C.ink + '" stroke-width="8" paint-order="stroke"');
    s += t(300, 430, 'BELIEVER IN CHRIST', 'Anton', 42, C.gold, 'letter-spacing="8"');
    s += t(300, 480, 'ROMANS 10:9', 'Inter', 16, C.bone, 'font-weight="800" letter-spacing="4"');
    return wrap(s);
  }


  // Brand mark: the "P ball" from the Instagram profile picture, redrawn
  function logo() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="49" fill="#fff"/>' +
      '<circle cx="46" cy="56" r="34" fill="' + C.ink + '"/><circle cx="56" cy="46" r="20" fill="#fff"/>' +
      '<text x="56" y="56" font-family="Inter" font-weight="800" font-size="28" text-anchor="middle" fill="' + C.ink + '">P</text>' +
      '<circle cx="24" cy="34" r="3" fill="' + C.ink + '"/></svg>';
  }

  var designs = [
    { id: 'crest', name: 'Paid in Faith Flame Tee', price: 45, tee: 'black', fn: crest, tag: 'Drop 001', blurb: 'The first one. Flame crest with FAITH across the middle, the way you pictured it. Heavyweight washed black tee.' },
    { id: 'crest-ls', name: 'Paid in Faith Flame Long Sleeve', price: 55, tee: 'black', long: true, fn: crest, tag: 'Drop 001', blurb: 'Same flame crest on a black long sleeve with ribbed cuffs.' },
    { id: 'receipt', name: 'Tetelestai Receipt Tee', price: 45, tee: 'black', fn: receipt, tag: 'New idea', blurb: 'A receipt from Calvary: item, my sins. Paid by Jesus. Balance due $0.00. "Tetelestai" is the Greek word in John 19:30 that was written on paid bills.' },
    { id: 'note', name: 'Kingdom Note Tee', price: 45, tee: 'bone', fn: note, tag: 'New idea', blurb: 'A banknote from the Kingdom of Heaven, worth one faith. Treasures in heaven, Matthew 6:20.' },
    { id: 'seal', name: 'Paid In Full Seal Tee', price: 42, tee: 'bone', fn: seal, tag: 'From your board', blurb: 'Red wax seal with a cross, signed "Paid In Full". John 19:30.' },
    { id: 'dice', name: 'No Luck All God Tee', price: 42, tee: 'black', fn: dice, tag: 'From your board', blurb: 'Flaming dice. The lot is cast, but every decision is from the Lord. Proverbs 16:33.' },
    { id: 'over', name: 'Faith Over Everything Tee', price: 42, tee: 'black', fn: over, tag: 'From your board', blurb: 'Blackletter Faith over a radiant cross. Proverbs 3:5-6.' },
    { id: 'peace', name: 'Know Jesus Know Peace Tee', price: 42, tee: 'black', fn: peace, tag: 'From your board', blurb: 'Loud marker lettering. John 14:27.' },
    { id: 'nothing', name: 'Without Christ Tee', price: 42, tee: 'bone', fn: nothing, tag: 'From your board', blurb: 'Without Christ I am nothing. John 15:5.' },
    { id: 'bic', name: 'B.I.C. Believer In Christ Tee', price: 40, tee: 'black', fn: bic, tag: 'Coming soon', soon: true, blurb: 'Believer In Christ, in our own lettering with a halo and wings.' }
  ];

  var TEE = 'M138,22 C160,44 240,44 262,22 L332,48 L396,124 L346,166 L320,146 L320,438 L80,438 L80,146 L54,166 L4,124 L68,48 Z';
  var LS = 'M138,22 C160,44 240,44 262,22 L332,48 C352,120 372,250 384,400 L346,408 C334,300 326,220 320,180 L320,438 L80,438 L80,180 C74,220 66,300 54,408 L16,400 C28,250 48,120 68,48 Z';

  function mock(d, side) {
    var black = d.tee === 'black', fill = black ? '#1f1d1b' : '#ece5d6', edge = black ? '#0d0c0b' : '#cfc6b4';
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 460" role="img" aria-label="' + d.name + '"><defs><filter id="w' + d.id + '"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 ' + (black ? 1 : 0) + ' 0 0 0 0 ' + (black ? 1 : 0) + ' 0 0 0 0 ' + (black ? 1 : 0) + ' 0 0 0 .07 0"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs>';
    var p = d.long ? LS : TEE;
    s += '<path d="' + p + '" fill="' + fill + '" stroke="' + edge + '" stroke-width="3" stroke-linejoin="round"/>';
    if (d.long) s += '<path d="M54,394 L16,386 M346,394 L384,386" stroke="' + edge + '" stroke-width="10"/>';
    s += '<path d="M138,22 C160,44 240,44 262,22 C246,60 154,60 138,22 Z" fill="' + edge + '"/>';
    s += '<path d="M80,146 L80,438 L320,438 L320,146" fill="none" stroke="' + edge + '" stroke-width="2" opacity=".6"/>';
    if (side !== 'back') s += d.fn().replace('<svg ', '<svg x="105" y="74" width="190" height="190" ');
    else s += crest().replace('<svg ', '<svg x="165" y="66" width="70" height="70" ');
    s += '<path d="' + p + '" filter="url(#w' + d.id + ')" fill="#000"/>';
    return s + '</svg>';
  }

  return { C: C, FONTS: FONTS, designs: designs, mock: mock, logo: logo };
})();
if (typeof module !== 'undefined') module.exports = PIF;
