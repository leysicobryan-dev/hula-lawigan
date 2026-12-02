/* Original 2D illustrations of everyday Philippine life, drawn in SVG (flat colours, no gradients). */
(function () {
  var NAVY = "#0b2447", BLUE = "#1a4fa0", RED = "#d7263d", GOLD = "#f4c430", GLOW = "#fff6c9", CHROME = "#c0c8d4", GLASS = "#cfeaff";
  function pt(cx, cy, r, a) { return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }
  function f1(v) { return v.toFixed(1); }
  function star(cx, cy, ro, ri, n, rot) {
    var out = [];
    for (var i = 0; i < n * 2; i++) { var p = pt(cx, cy, i % 2 ? ri : ro, rot + Math.PI * i / n); out.push(f1(p[0]) + "," + f1(p[1])); }
    return out.join(" ");
  }
  function wheel(cx, cy, r) {
    var sp = "";
    for (var i = 0; i < 4; i++) { var a = Math.PI * i / 4, p = pt(cx, cy, r * 0.6, a), q = pt(cx, cy, r * 0.6, a + Math.PI); sp += '<path d="M' + f1(p[0]) + " " + f1(p[1]) + " L" + f1(q[0]) + " " + f1(q[1]) + '" stroke="#6b7686" stroke-width="2"/>'; }
    return '<g class="wheel"><circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#1b1f2a"/><circle cx="' + cx + '" cy="' + cy + '" r="' + f1(r * 0.62) + '" fill="#c6ced9"/>' + sp + '<circle cx="' + cx + '" cy="' + cy + '" r="' + f1(r * 0.2) + '" fill="#6b7686"/></g>';
  }
  function svg(vb, inner, extra) { return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"' + (extra || "") + ">" + inner + "</svg>"; }
  var S = 'stroke="' + NAVY + '" stroke-width="2" stroke-linejoin="round"';

  function jeepney() {
    var win = "";
    for (var i = 0; i < 6; i++) win += '<rect x="' + (26 + i * 33) + '" y="46" width="26" height="22" rx="3" fill="' + GLASS + '" ' + S + "/>";
    return svg("0 0 340 150",
      '<ellipse cx="170" cy="130" rx="156" ry="7" fill="' + NAVY + '" opacity=".18"/>' +
      '<g class="veh-body">' +
      '<path d="M30 28 V18 H196" stroke="' + NAVY + '" stroke-width="3" fill="none"/>' +
      '<rect x="186" y="10" width="66" height="16" rx="2" fill="' + NAVY + '"/><text x="219" y="22" text-anchor="middle" font-size="9" font-weight="700" letter-spacing=".6" fill="' + GOLD + '" font-family="Georgia, serif">LAWIGAN</text>' +
      '<rect x="14" y="36" width="214" height="66" rx="6" fill="' + RED + '" ' + S + "/>" +
      '<rect x="10" y="28" width="222" height="12" rx="5" fill="' + GOLD + '" ' + S + "/>" + win +
      '<rect x="14" y="76" width="214" height="8" fill="' + BLUE + '"/><path d="M14 88 H228" stroke="#fff" stroke-width="2"/>' +
      '<text x="24" y="99" font-size="11" font-weight="700" font-style="italic" fill="#fff" font-family="Georgia, serif">Hula-Lawigan</text>' +
      '<path d="M228 56 L268 56 Q300 60 314 86 L318 102 L228 102Z" fill="' + GOLD + '" ' + S + "/>" +
      '<path d="M238 80 H304" stroke="' + RED + '" stroke-width="4"/>' +
      '<path d="M228 40 L256 40 L268 56 L228 56Z" fill="' + GLASS + '" ' + S + "/>" +
      '<rect x="306" y="84" width="12" height="16" fill="' + CHROME + '" ' + S + '/><path d="M306 90 H318 M306 95 H318" stroke="' + NAVY + '" stroke-width="1.5"/>' +
      '<circle cx="313" cy="78" r="5" fill="' + GLOW + '" ' + S + "/>" +
      '<path d="M278 58 V42" stroke="' + NAVY + '" stroke-width="2"/><path d="M278 42 L292 47 L278 52Z" fill="' + RED + '"/>' +
      '<rect x="298" y="100" width="28" height="7" rx="2" fill="' + CHROME + '" ' + S + '/><rect x="4" y="100" width="20" height="7" rx="2" fill="' + CHROME + '" ' + S + "/>" +
      '<path d="M40 104 A22 22 0 0 1 84 104Z" fill="' + NAVY + '"/><path d="M246 104 A22 22 0 0 1 290 104Z" fill="' + NAVY + '"/>' +
      "</g>" + wheel(62, 108, 18) + wheel(268, 108, 18));
  }

  function sorbetes() {
    var cx = 100, cy = 62, R = 84, cols = [RED, "#fff", BLUE, GOLD, RED, "#fff", BLUE, GOLD], w = "";
    for (var i = 0; i < 8; i++) {
      var a0 = Math.PI + Math.PI * i / 8, a1 = Math.PI + Math.PI * (i + 1) / 8, p0 = pt(cx, cy, R, a0), p1 = pt(cx, cy, R, a1);
      w += '<path d="M' + cx + " " + cy + " L" + f1(p0[0]) + " " + f1(p0[1]) + " A" + R + " " + R + " 0 0 1 " + f1(p1[0]) + " " + f1(p1[1]) + 'Z" fill="' + cols[i] + '" stroke="' + NAVY + '" stroke-width="1.5"/>';
    }
    return svg("0 -28 200 218",
      '<ellipse cx="100" cy="182" rx="80" ry="6" fill="' + NAVY + '" opacity=".18"/>' +
      '<g class="umb">' + '<rect x="98" y="60" width="4" height="48" fill="#8a6a3b"/>' + w + '<circle cx="100" cy="-22" r="3.5" fill="' + GOLD + '" ' + S + "/></g>" +
      '<path d="M46 112 L18 98" stroke="#8a6a3b" stroke-width="5" stroke-linecap="round"/><g class="bell"><circle cx="16" cy="96" r="6" fill="' + GOLD + '" ' + S + "/></g>" +
      '<rect x="46" y="106" width="108" height="56" rx="4" fill="' + BLUE + '" ' + S + "/>" +
      '<rect x="42" y="96" width="116" height="12" rx="3" fill="' + GOLD + '" ' + S + '/><text x="100" y="105.5" text-anchor="middle" font-size="8.5" font-weight="700" letter-spacing="1" fill="' + NAVY + '" font-family="Georgia, serif">SORBETES</text>' +
      '<path d="M89 126 L111 126 L100 156Z" fill="#e0a95a" ' + S + '/><circle cx="93" cy="121" r="9" fill="#ff8fb1" ' + S + '/><circle cx="107" cy="121" r="9" fill="#fff" ' + S + '/><circle cx="100" cy="112" r="9" fill="#ffe08a" ' + S + "/>" +
      '<path d="M56 162 L50 178 M144 162 L150 178" stroke="' + NAVY + '" stroke-width="3"/>' + wheel(76, 166, 14) + wheel(124, 166, 14));
  }

  function parol() {
    var tails = [[34, 64, BLUE], [60, 80, RED], [86, 64, GOLD]], t = "";
    tails.forEach(function (d) {
      t += '<path d="M' + (d[0] - 6) + " 112 L" + (d[0] + 6) + " 112 L" + (d[0] + 2) + " " + (112 + d[1]) + " L" + (d[0] - 2) + " " + (112 + d[1]) + 'Z" fill="' + d[2] + '" ' + S + '/><circle cx="' + d[0] + '" cy="' + (114 + d[1]) + '" r="4" fill="' + d[2] + '" ' + S + "/>";
    });
    return svg("0 0 120 210",
      '<path d="M60 0 V24" stroke="' + NAVY + '" stroke-width="2"/>' + t +
      '<polygon points="' + star(60, 70, 48, 22, 5, -Math.PI / 2) + '" fill="' + GOLD + '" ' + S + "/>" +
      '<polygon points="' + star(60, 70, 35, 16, 5, -Math.PI / 2) + '" fill="' + RED + '" ' + S + "/>" +
      '<polygon points="' + star(60, 70, 21, 10, 5, -Math.PI / 2) + '" fill="' + BLUE + '" ' + S + "/>" +
      '<circle class="glow" cx="60" cy="70" r="7" fill="' + GLOW + '"/>');
  }

  function carabao() {
    return svg("0 0 230 140",
      '<ellipse cx="120" cy="130" rx="92" ry="6" fill="' + NAVY + '" opacity=".18"/>' +
      '<g class="tail"><path d="M196 58 Q216 68 211 100" stroke="#46505c" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="211" cy="105" rx="4.5" ry="8" fill="#2b323b"/></g>' +
      '<g fill="#46505c"><rect x="76" y="80" width="15" height="48" rx="4"/><rect x="98" y="80" width="15" height="48" rx="4"/><rect x="150" y="80" width="15" height="48" rx="4"/><rect x="172" y="80" width="15" height="48" rx="4"/></g>' +
      '<g fill="#2b323b"><rect x="76" y="120" width="15" height="8" rx="2"/><rect x="98" y="120" width="15" height="8" rx="2"/><rect x="150" y="120" width="15" height="8" rx="2"/><rect x="172" y="120" width="15" height="8" rx="2"/></g>' +
      '<ellipse cx="130" cy="68" rx="72" ry="33" fill="#55606e"/>' +
      '<path d="M64 52 Q44 56 34 78 L22 96 Q20 106 32 108 L48 106 Q60 100 66 88Z" fill="#55606e"/>' +
      '<ellipse cx="28" cy="100" rx="14" ry="9" fill="#3a424d"/><circle cx="22" cy="100" r="1.8" fill="#14181e"/>' +
      '<circle cx="49" cy="76" r="3.2" fill="#f2efe4"/><circle cx="48.5" cy="76" r="1.5" fill="#14181e"/>' +
      '<ellipse cx="68" cy="58" rx="9" ry="5" transform="rotate(25 68 58)" fill="#46505c"/>' +
      '<path d="M50 56 Q64 28 96 38" stroke="#e8e0cd" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M82 33 Q90 34 96 38" stroke="#9a917c" stroke-width="8" fill="none" stroke-linecap="round"/>');
  }

  function tricycle() {
    return svg("0 0 240 130",
      '<ellipse cx="124" cy="122" rx="108" ry="6" fill="' + NAVY + '" opacity=".18"/>' +
      '<g class="veh-body">' +
      '<path d="M126 106 L144 80 L178 76 L198 106" stroke="' + NAVY + '" stroke-width="5" fill="none" stroke-linejoin="round"/>' +
      '<rect x="132" y="70" width="36" height="8" rx="3" fill="' + NAVY + '"/><rect x="152" y="84" width="22" height="16" rx="3" fill="#6b7686" ' + S + "/>" +
      '<path d="M190 66 L200 106" stroke="' + NAVY + '" stroke-width="4"/><path d="M184 58 L198 54" stroke="' + NAVY + '" stroke-width="4" stroke-linecap="round"/><circle cx="205" cy="64" r="6" fill="' + GLOW + '" ' + S + "/>" +
      '<path d="M34 100 V58 Q34 46 46 46 H122 Q134 46 136 60 L138 100Z" fill="' + RED + '" ' + S + "/>" +
      '<rect x="48" y="54" width="62" height="24" rx="3" fill="' + GLASS + '" ' + S + '/><path d="M34 84 H138" stroke="' + BLUE + '" stroke-width="6"/>' +
      '<path d="M26 46 Q26 32 44 32 H150 Q164 32 166 46Z" fill="' + GOLD + '" ' + S + "/>" +
      '<circle cx="150" cy="58" r="7" fill="#8a6a3b" ' + S + "/>" +
      "</g>" + wheel(62, 108, 16) + wheel(126, 106, 18) + wheel(200, 106, 18));
  }

  function halohalo() {
    function xl(y) { return 20 + (y - 60) * 10 / 90 + 2; }
    function xr(y) { return 90 - (y - 60) * 10 / 90 - 2; }
    function slice(y0, y1, c) { return '<path d="M' + f1(xl(y0)) + " " + y0 + " L" + f1(xr(y0)) + " " + y0 + " L" + f1(xr(y1)) + " " + y1 + " L" + f1(xl(y1)) + " " + y1 + 'Z" fill="' + c + '"/>'; }
    return svg("0 0 110 176",
      '<ellipse cx="55" cy="168" rx="34" ry="5" fill="' + NAVY + '" opacity=".18"/>' +
      '<rect x="62" y="6" width="9" height="44" rx="2" transform="rotate(18 66 28)" fill="#e6c58a" ' + S + "/>" +
      slice(132, 156, "#7d4bc9") + slice(118, 132, GOLD) + slice(104, 118, "#ff7aa8") + slice(90, 104, "#7fd18b") + slice(62, 90, "#ffffff") +
      '<path d="M22 64 Q38 38 56 44 Q76 36 88 64Z" fill="#fff" ' + S + "/>" +
      '<circle cx="56" cy="38" r="14" fill="#8f5bd8" ' + S + '/><path d="M48 33 Q52 28 58 29" stroke="#c9a8f2" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M20 60 L90 60 L80 150 Q79 158 71 158 H39 Q31 158 30 150Z" fill="none" ' + S + "/>" +
      '<rect x="46" y="158" width="18" height="6" fill="#e8f4ff" ' + S + '/><rect x="34" y="164" width="42" height="5" rx="2" fill="#e8f4ff" ' + S + "/>");
  }

  function bunting() {
    var colors = [BLUE, "#ffffff", RED, GOLD], flags = "", n = 0, seg, k;
    for (seg = 0; seg < 4; seg++) {
      for (k = 0; k < 6; k++) {
        var s = (k + 0.5) / 6, x = seg * 300 + s * 300, y = 6 + 40 * s * (1 - s) * 0.5 * 2 * 0.5;
        flags += '<g class="flag" style="transform-origin:' + f1(x) + "px " + f1(y) + "px;animation-delay:" + ((n * 0.17) % 2).toFixed(2) + 's"><polygon points="' + f1(x - 15) + "," + f1(y) + " " + f1(x + 15) + "," + f1(y) + " " + f1(x) + "," + f1(y + 32) + '" fill="' + colors[n % 4] + '" stroke="' + NAVY + '" stroke-width="1.4" stroke-linejoin="round"/></g>';
        n++;
      }
    }
    return svg("0 0 1200 54", '<path d="M0 6 Q150 26 300 6 T600 6 T900 6 T1200 6" stroke="' + NAVY + '" stroke-width="2" fill="none"/>' + flags, ' preserveAspectRatio="xMidYMin slice"');
  }

  function sampaguita() {
    var out = "", i, j;
    for (i = 0; i <= 28; i++) {
      var t = i / 28, x = t * 1200, y = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 80 + t * t * 6;
      out += '<g transform="translate(' + f1(x) + " " + f1(y) + ')">';
      for (j = 0; j < 5; j++) { var a = j * Math.PI * 2 / 5; out += '<ellipse cx="' + f1(Math.cos(a) * 6) + '" cy="' + f1(Math.sin(a) * 6) + '" rx="5" ry="3" transform="rotate(' + f1(a * 180 / Math.PI) + " " + f1(Math.cos(a) * 6) + " " + f1(Math.sin(a) * 6) + ')" fill="#fff" stroke="#9fb3c9" stroke-width=".8"/>'; }
      out += '<circle r="2.2" fill="' + GOLD + '"/></g>';
    }
    return svg("0 0 1200 92", '<path d="M0 6 Q600 154 1200 6" stroke="#3f8a56" stroke-width="2.5" fill="none"/>' + out, ' preserveAspectRatio="xMidYMin slice"');
  }

  window.OBJ = { jeepney: jeepney, sorbetes: sorbetes, parol: parol, carabao: carabao, tricycle: tricycle, halohalo: halohalo, bunting: bunting, sampaguita: sampaguita };
})();
