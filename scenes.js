/* Original illustrated scenery, one scene per province. Drawn in SVG, no photos. */
(function () {
  function cloud(x, y, s, op, cls) {
    return '<g class="cloud ' + (cls || "") + '" opacity="' + op + '" fill="#fff" transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      '<ellipse cx="0" cy="0" rx="70" ry="22"/><ellipse cx="-34" cy="-14" rx="34" ry="24"/><ellipse cx="14" cy="-24" rx="40" ry="28"/><ellipse cx="52" cy="-8" rx="30" ry="20"/></g>';
  }
  function palm(x, y, h, lean, s, col) {
    var tx = x + lean, ty = y - h, f = "";
    [[-80, -10], [-62, -42], [-24, -62], [24, -62], [62, -42], [80, -10]].forEach(function (d) {
      f += '<path d="M' + tx + " " + ty + " Q" + (tx + d[0] * 0.55 * s) + " " + (ty + (d[1] - 24) * s) + " " + (tx + d[0] * s) + " " + (ty + (d[1] + 46) * s) + '"/>';
    });
    return '<g><path d="M' + x + " " + y + " Q" + (x + lean * 0.15) + " " + (y - h * 0.55) + " " + tx + " " + ty + '" stroke="' + col + '" stroke-width="' + 9 * s + '" fill="none" stroke-linecap="round"/>' +
      '<g stroke="' + col + '" stroke-width="' + 6 * s + '" fill="none" stroke-linecap="round">' + f + "</g></g>";
  }
  function rnd(seed) { var a = seed; return function () { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; }

  /* Albay: Mayon Volcano, morning */
  function mayon() {
    var lines = "";
    [[600, 125, 540, 330, 470, 455], [604, 125, 585, 260, 560, 455], [608, 125, 640, 270, 700, 455], [612, 125, 660, 240, 780, 455]].forEach(function (l) {
      lines += '<path d="M' + l[0] + " " + l[1] + " C" + l[2] + " " + l[3] + " " + l[4] + " " + l[5] + " " + l[4] + " " + l[5] + '" stroke="#2f4a47" stroke-width="3" opacity=".3" fill="none"/>';
    });
    var rows = "";
    for (var i = 0; i < 9; i++) rows += '<path d="M0 ' + (510 + i * 10) + " Q300 " + (488 + i * 10) + " 600 " + (508 + i * 10) + " T1200 " + (500 + i * 10) + '" stroke="#8fd480" stroke-width="2" fill="none" opacity=".7"/>';
    return '<defs><linearGradient id="sky__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#78c0f0"/><stop offset=".62" stop-color="#ffe3be"/><stop offset="1" stop-color="#ffd2a2"/></linearGradient>' +
      '<linearGradient id="cone__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#76878d"/><stop offset=".55" stop-color="#4f6c68"/><stop offset="1" stop-color="#3e7a55"/></linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#sky__)"/><circle cx="930" cy="170" r="58" fill="#fff6c9" opacity=".92"/>' +
      cloud(190, 130, 1, 0.9, "c1") + cloud(840, 96, 0.8, 0.85, "c2") + cloud(1060, 250, 0.6, 0.8, "c1") +
      '<path d="M0 440 Q150 370 300 418 T560 410 L560 600 L0 600Z" fill="#86b8ac"/><path d="M650 420 Q820 360 980 412 T1200 392 L1200 600 L650 600Z" fill="#86b8ac"/>' +
      '<path d="M170 485 C340 458 480 320 578 130 Q602 98 626 130 C730 320 870 458 1030 485Z" fill="url(#cone__)"/>' + lines +
      '<ellipse cx="612" cy="104" rx="58" ry="14" fill="#fff" opacity=".78"/><ellipse cx="646" cy="80" rx="40" ry="10" fill="#fff" opacity=".6"/><ellipse cx="690" cy="60" rx="26" ry="7" fill="#fff" opacity=".4"/>' +
      '<path d="M0 478 Q300 436 600 470 T1200 456 L1200 600 L0 600Z" fill="#4f9d5d"/><path d="M0 522 Q300 492 600 516 T1200 506 L1200 600 L0 600Z" fill="#6bb76a"/>' + rows +
      '<g transform="translate(250 392)"><path d="M0 100 L0 22 Q0 4 14 0 Q28 4 28 22 L28 100Z" fill="#b8694a"/><path d="M8 100 L8 54 Q14 44 20 54 L20 100Z" fill="#6b3b2a"/><rect x="4" y="12" width="20" height="6" fill="#d58a64"/></g>' +
      palm(90, 560, 210, 40, 1.15, "#1f5a3a") + palm(1110, 565, 170, -30, 1, "#1f5a3a") + palm(1010, 540, 120, -18, 0.75, "#2c7048");
  }

  /* Bohol: Chocolate Hills, golden afternoon */
  function bohol() {
    var r = rnd(7), out = "";
    var greens = ["#86b95a", "#9cbf55", "#b7b04c", "#c9a64f", "#8fb85c"];
    for (var row = 0; row < 6; row++) {
      var y = 330 + row * 50, w = 38 + row * 20, h = 52 + row * 22;
      out += '<rect x="0" y="' + y + '" width="1200" height="' + (600 - y) + '" fill="' + (row % 2 ? "#79ad55" : "#86b45a") + '"/>';
      var x = -w * 0.5;
      while (x < 1250) {
        var ww = w * (0.75 + r() * 0.5), hh = h * (0.8 + r() * 0.45);
        var col = greens[Math.floor(r() * greens.length)];
        out += '<path d="M' + (x - ww) + " " + y + " C" + (x - ww * 0.5) + " " + (y - hh * 1.2) + " " + (x + ww * 0.5) + " " + (y - hh * 1.2) + " " + (x + ww) + " " + y + 'Z" fill="' + col + '"/>';
        out += '<path d="M' + (x + ww * 0.1) + " " + (y - hh * 0.9) + " C" + (x + ww * 0.5) + " " + (y - hh * 1) + " " + (x + ww * 0.8) + " " + (y - hh * 0.4) + " " + (x + ww) + " " + y + " L" + (x + ww * 0.2) + " " + y + 'Z" fill="#000" opacity=".08"/>';
        x += ww * 1.55 + r() * w * 0.6;
      }
    }
    return '<defs><linearGradient id="sky__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd0ff"/><stop offset=".7" stop-color="#fff0c4"/><stop offset="1" stop-color="#ffe1a6"/></linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#sky__)"/><circle cx="220" cy="150" r="64" fill="#fff3b8"/><circle cx="220" cy="150" r="92" fill="#fff3b8" opacity=".35"/>' +
      cloud(640, 110, 1.1, 0.9, "c2") + cloud(980, 190, 0.8, 0.85, "c1") + cloud(420, 230, 0.6, 0.8, "c2") +
      '<path d="M0 330 Q200 280 420 320 T820 300 T1200 310 L1200 400 L0 400Z" fill="#9cc7b4"/>' + out +
      palm(1080, 590, 230, -50, 1.2, "#1d5a37") + palm(130, 600, 190, 36, 1, "#1d5a37");
  }

  /* Ifugao: Banaue rice terraces, misty morning */
  function ifugao() {
    var out = "", cols = ["#4e9a48", "#74bb55", "#a2d467", "#5fa84f", "#8cc75e"];
    for (var k = 13; k >= 0; k--) {
      var rx = 90 + k * 62, ry = 60 + k * 30, cy = 640;
      var water = k % 5 === 3;
      out += '<path d="M' + (600 - rx) + " " + cy + " A" + rx + " " + ry + " 0 0 1 " + (600 + rx) + " " + cy + 'Z" fill="' + (water ? "#bfe3e0" : cols[k % cols.length]) + '" stroke="#4a5d2e" stroke-width="2.2"/>';
    }
    return '<defs><linearGradient id="sky__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe3f0"/><stop offset="1" stop-color="#f4f7e4"/></linearGradient>' +
      '<linearGradient id="mist__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#sky__)"/>' + cloud(240, 110, 1, 0.9, "c1") + cloud(980, 140, 0.9, 0.85, "c2") +
      '<path d="M0 360 L150 230 L300 320 L470 190 L640 300 L800 210 L980 310 L1200 220 L1200 600 L0 600Z" fill="#9fc8bd"/>' +
      '<path d="M0 420 L180 300 L360 390 L560 270 L760 380 L960 290 L1200 400 L1200 600 L0 600Z" fill="#6fa79a"/>' + out +
      '<rect x="0" y="300" width="1200" height="110" fill="url(#mist__)"/><rect x="0" y="470" width="1200" height="60" fill="url(#mist__)" opacity=".6"/>' +
      '<g transform="translate(700 448)"><path d="M-30 6 L0 -26 L30 6Z" fill="#c9a15a"/><rect x="-22" y="6" width="44" height="24" fill="#8a5a36"/><rect x="-6" y="14" width="12" height="16" fill="#3f2616"/></g>' +
      palm(1060, 600, 150, -24, 0.9, "#1e5c3a");
  }

  /* Palawan: El Nido karst lagoon, noon */
  function palawan() {
    var sparks = "", r = rnd(3);
    for (var i = 0; i < 40; i++) sparks += '<path d="M' + Math.round(r() * 1100) + " " + Math.round(430 + r() * 150) + " h" + (14 + Math.round(r() * 30)) + '" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>';
    function karst(d, tops) {
      return '<path d="' + d + '" fill="#d9d1be"/><path d="' + d + '" fill="#8e8570" opacity=".35" transform="translate(0 0)" clip-path="inset(0 0 0 50%)"/>' + tops;
    }
    return '<defs><linearGradient id="sky__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5fbcf5"/><stop offset="1" stop-color="#e2f7ff"/></linearGradient>' +
      '<linearGradient id="sea__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3fe0cf"/><stop offset=".6" stop-color="#14a9b0"/><stop offset="1" stop-color="#0b7f98"/></linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#sky__)"/>' + cloud(280, 120, 1.1, 0.95, "c1") + cloud(900, 90, 0.9, 0.9, "c2") + cloud(640, 200, 0.6, 0.8, "c1") +
      '<path d="M0 395 Q250 372 520 392 T1200 380 L1200 420 L0 420Z" fill="#8bc8b8"/>' +
      '<rect x="0" y="410" width="1200" height="190" fill="url(#sea__)"/>' +
      karst("M40 438 L80 300 Q92 228 148 208 L172 146 Q200 112 232 158 L252 232 Q296 272 304 336 L336 438Z", '<path d="M110 226 Q150 190 176 150 Q200 128 226 160 Q214 200 250 236 Q190 214 110 226Z" fill="#3d8f50"/>') +
      karst("M806 446 L846 322 Q858 240 920 202 L958 122 Q990 88 1022 130 L1048 222 Q1104 272 1114 342 L1148 446Z", '<path d="M900 208 Q950 170 962 128 Q990 100 1018 132 Q1010 190 1060 232 Q980 208 900 208Z" fill="#3d8f50"/>') +
      karst("M450 438 L474 366 Q484 322 530 312 L560 340 Q592 372 606 438Z", '<path d="M490 324 Q530 298 556 336 Q520 322 490 324Z" fill="#3d8f50"/>') +
      '<ellipse cx="190" cy="442" rx="170" ry="9" fill="#bff5ee" opacity=".7"/><ellipse cx="980" cy="450" rx="190" ry="9" fill="#bff5ee" opacity=".7"/>' + sparks +
      '<g class="bob"><path d="M420 520 Q520 548 650 520 L630 538 Q530 560 436 540Z" fill="#c8402f"/><path d="M420 520 Q520 548 650 520" stroke="#fff" stroke-width="4" fill="none"/>' +
      '<path d="M370 546 L720 546" stroke="#6b4a2a" stroke-width="5" stroke-linecap="round"/><ellipse cx="372" cy="552" rx="34" ry="6" fill="#6b4a2a"/><ellipse cx="718" cy="552" rx="34" ry="6" fill="#6b4a2a"/>' +
      '<path d="M470 520 L470 472 M600 520 L600 474" stroke="#6b4a2a" stroke-width="4"/><path d="M450 474 L620 474 L606 454 L464 454Z" fill="#ffb81c"/></g>';
  }

  /* Batanes: rolling hills, lighthouse, Ivatan stone house */
  function batanes() {
    var cows = "";
    [[430, 470], [470, 482], [820, 520], [860, 508], [905, 524]].forEach(function (c) {
      cows += '<g transform="translate(' + c[0] + " " + c[1] + ')"><ellipse cx="0" cy="0" rx="9" ry="5" fill="#fff"/><circle cx="-9" cy="-3" r="3.4" fill="#3a3a3a"/><ellipse cx="3" cy="-1" rx="4" ry="2.6" fill="#3a3a3a"/></g>';
    });
    var stones = "";
    for (var i = 0; i < 3; i++) stones += '<path d="M236 ' + (448 + i * 12) + " h92" + '" stroke="#7b7b75" stroke-width="1.5"/>';
    return '<defs><linearGradient id="sky__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6fc0ff"/><stop offset="1" stop-color="#eaf7ff"/></linearGradient>' +
      '<linearGradient id="sea__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a82c0"/><stop offset="1" stop-color="#1b5f9a"/></linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#sky__)"/>' + cloud(220, 110, 1.3, 0.95, "c3") + cloud(760, 150, 1.0, 0.9, "c2") + cloud(1050, 80, 0.8, 0.85, "c3") + cloud(500, 60, 0.7, 0.8, "c2") +
      '<rect x="0" y="262" width="1200" height="90" fill="url(#sea__)"/><path d="M0 262 H1200" stroke="#fff" stroke-width="2" opacity=".5"/>' +
      '<path d="M0 345 Q200 292 430 332 T820 318 T1200 312 L1200 600 L0 600Z" fill="#59a866"/>' +
      '<g transform="translate(700 346)"><path d="M-10 0 L-6 -78 L6 -78 L10 0Z" fill="#fff" stroke="#9aa5ad" stroke-width="1.5"/><rect x="-9" y="-92" width="18" height="14" fill="#2f4152"/><rect x="-12" y="-80" width="24" height="4" fill="#d83a3a"/><path d="M-12 -92 L0 -106 L12 -92Z" fill="#d83a3a"/></g>' +
      '<path d="M0 420 Q260 350 640 408 T1200 380 L1200 600 L0 600Z" fill="#79c05e"/>' +
      '<path d="M-60 600 Q160 372 540 452 T1060 600Z" fill="#8ccf6c"/><path d="M500 600 Q820 450 1260 520 L1260 600Z" fill="#6cb85a"/>' + cows +
      '<g><rect x="236" y="436" width="92" height="52" fill="#a3a39c"/>' + stones + '<path d="M222 438 L282 392 L342 438Z" fill="#d9b46c"/><path d="M222 438 L282 392 L342 438" stroke="#a9833d" stroke-width="3" fill="none"/><rect x="274" y="456" width="16" height="32" fill="#4a3a2a"/><rect x="246" y="450" width="14" height="14" fill="#33414f"/><rect x="304" y="450" width="14" height="14" fill="#33414f"/></g>';
  }

  /* Aklan: Boracay sunset with paraw sails */
  function aklan() {
    function paraw(x, y, s, c1, c2) {
      return '<g class="bob" transform="translate(' + x + " " + y + ") scale(" + s + ')"><path d="M-46 0 Q0 16 46 0 L36 8 Q0 18 -36 8Z" fill="#2b1b3d"/>' +
        '<path d="M-4 0 L-4 -78 L-52 -6Z" fill="' + c1 + '"/><path d="M4 0 L4 -78 L52 -6Z" fill="' + c2 + '"/><path d="M0 0 V-86" stroke="#2b1b3d" stroke-width="3"/></g>';
    }
    var glints = "";
    for (var i = 0; i < 9; i++) glints += '<ellipse cx="' + (600 + (i % 2 ? 8 : -8)) + '" cy="' + (392 + i * 20) + '" rx="' + (64 - i * 4) + '" ry="3" fill="#fff0b0" opacity="' + (0.7 - i * 0.06) + '"/>';
    return '<defs><linearGradient id="sky__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#342a6e"/><stop offset=".45" stop-color="#d94f86"/><stop offset=".85" stop-color="#ffab4a"/><stop offset="1" stop-color="#ffd37a"/></linearGradient>' +
      '<linearGradient id="sea__" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9a5a"/><stop offset=".4" stop-color="#b8508e"/><stop offset="1" stop-color="#4a3283"/></linearGradient></defs>' +
      '<rect width="1200" height="600" fill="url(#sky__)"/><circle cx="600" cy="372" r="74" fill="#ffe28a"/><circle cx="600" cy="372" r="120" fill="#ffe28a" opacity=".25"/>' +
      '<g fill="#ffd2c0" opacity=".55" class="cloud c1"><ellipse cx="260" cy="190" rx="150" ry="14"/><ellipse cx="330" cy="224" rx="110" ry="10"/><ellipse cx="930" cy="160" rx="160" ry="14"/><ellipse cx="880" cy="198" rx="100" ry="9"/></g>' +
      '<rect x="0" y="372" width="1200" height="228" fill="url(#sea__)"/>' + glints +
      paraw(230, 400, 0.8, "#ff5470", "#ffd23f") + paraw(930, 418, 1, "#ffd23f", "#2fd3c4") + paraw(430, 440, 0.55, "#2fd3c4", "#ff5470") +
      '<path d="M0 600 L0 528 Q300 478 660 528 T1200 506 L1200 600Z" fill="#f6d9a8"/><path d="M0 532 Q300 482 660 532 T1200 510" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/>' +
      palm(1030, 548, 230, -44, 1.25, "#1f1233") + palm(130, 572, 170, 34, 0.95, "#1f1233");
  }

  var S = [
    { id: "mayon", slug: "albay", province: "Albay", place: "Mayon Volcano", fn: mayon, blurb: "A near-perfect cone rising over the rice fields of Bicol." },
    { id: "chocolate", slug: "bohol", province: "Bohol", place: "Chocolate Hills", fn: bohol, blurb: "Over a thousand grassy domes that turn brown in the dry season." },
    { id: "terraces", slug: "ifugao", province: "Ifugao", place: "Rice terraces", fn: ifugao, blurb: "Hand-built terraces climbing the Cordillera mountains." },
    { id: "karst", slug: "palawan", province: "Palawan", place: "Limestone lagoons", fn: palawan, blurb: "Karst cliffs and turquoise water on the Last Frontier." },
    { id: "hills", slug: "batanes", province: "Batanes", place: "Rolling hills", fn: batanes, blurb: "Wind-swept pastures, a lighthouse and stone houses at the top of the map." },
    { id: "sunset", slug: "aklan", province: "Aklan", place: "Boracay sunset", fn: aklan, blurb: "Paraw sails glide across the water as the sun goes down." }
  ];

  var count = 0;
  window.SCENES = S;
  window.sceneSVG = function (sc, hidden) {
    var uid = "s" + (count++);
    var inner = sc.fn().replace(/__/g, uid);
    return '<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"' +
      (hidden ? ' aria-hidden="true"' : ' role="img" aria-label="Illustration of ' + sc.place + ", " + sc.province + '"') + ">" + inner + "</svg>";
  };
})();
