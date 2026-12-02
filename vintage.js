/* Original vintage objects, drawn in SVG with soft shading, plus a painted-texture filter shared by every illustration. */
(function () {
  var INK = "#3a2410";
  function svg(vb, inner) { return '<svg viewBox="' + vb + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + inner + "</svg>"; }
  function lin(id, a, b, c) { return '<linearGradient id="' + id + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + a + '"/><stop offset=".45" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>'; }
  var shadow = function (cx, cy, rx) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="6" fill="' + INK + '" opacity=".25"/>'; };
  var S = 'stroke="' + INK + '" stroke-width="2" stroke-linejoin="round"';

  function lantern() {
    return svg("0 0 120 200",
      "<defs>" + lin("lnB", "#5a3a12", "#e0aa45", "#5a3a12") +
      '<radialGradient id="lnG" cx="50%" cy="58%" r="55%"><stop offset="0" stop-color="#fff6cc"/><stop offset=".5" stop-color="#ffc857"/><stop offset="1" stop-color="#c9791f" stop-opacity=".9"/></radialGradient></defs>' +
      shadow(60, 192, 42) +
      '<path d="M42 40 C42 6 78 6 78 40" fill="none" stroke="url(#lnB)" stroke-width="5" stroke-linecap="round"/>' +
      '<rect x="52" y="30" width="16" height="10" rx="3" fill="url(#lnB)" ' + S + "/>" +
      '<path d="M30 58 L90 58 L80 38 L40 38Z" fill="url(#lnB)" ' + S + "/>" +
      '<path d="M30 58 L90 58 L96 150 L24 150Z" fill="url(#lnG)" ' + S + ' stroke-width="2.5"/>' +
      '<path d="M60 58 V150 M43 58 L38 150 M77 58 L82 150" stroke="' + INK + '" stroke-width="2" opacity=".5"/>' +
      '<path d="M60 130 C48 112 55 100 60 84 C65 100 72 112 60 130Z" fill="#fff9e0"/>' +
      '<rect x="20" y="150" width="80" height="10" rx="3" fill="url(#lnB)" ' + S + "/>" +
      '<path d="M26 160 H94 L88 184 Q60 192 32 184Z" fill="url(#lnB)" ' + S + "/>" +
      '<path d="M36 64 L33 140" stroke="#fff" stroke-width="3" opacity=".45" stroke-linecap="round"/>');
  }

  function belltower() {
    return svg("0 0 140 250",
      "<defs>" + '<pattern id="brk" width="14" height="8" patternUnits="userSpaceOnUse"><rect width="14" height="8" fill="#b5653a"/><path d="M0 4H14M7 0V4M0 4V8" stroke="#7a3b20" stroke-width="1"/></pattern>' +
      '<linearGradient id="tsh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".05"/><stop offset=".6" stop-color="#000" stop-opacity=".0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>' +
      lin("bel", "#8a6a14", "#f2cf66", "#8a6a14") + "</defs>" + shadow(70, 244, 54) +
      '<path d="M24 238 L34 112 H106 L116 238Z" fill="url(#brk)" ' + S + "/>" +
      '<rect x="40" y="52" width="60" height="62" fill="url(#brk)" ' + S + "/>" +
      '<path d="M34 54 Q70 -4 106 54Z" fill="#8c3d22" ' + S + "/>" +
      '<path d="M70 12 V-0" stroke="' + INK + '" stroke-width="3"/><path d="M62 5 H78" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M52 114 V74 a18 18 0 0 1 36 0 V114Z" fill="#2b1a10" ' + S + "/>" +
      '<path d="M62 100 Q62 82 70 82 Q78 82 78 100 L80 106 H60Z" fill="url(#bel)" ' + S + "/>" +
      '<path d="M44 238 V186 a12 12 0 0 1 24 0 V238Z M72 238 V186 a12 12 0 0 1 24 0 V238Z" fill="#2b1a10" ' + S + "/>" +
      '<path d="M44 150 H96" stroke="' + INK + '" stroke-width="3"/>' +
      '<path d="M24 238 L34 112 H106 L116 238Z" fill="url(#tsh)"/><rect x="40" y="52" width="60" height="62" fill="url(#tsh)"/>');
  }

  function quill() {
    return svg("0 0 170 210",
      "<defs>" + '<linearGradient id="fth" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#8b6a3d"/><stop offset=".5" stop-color="#f1e0b8"/><stop offset="1" stop-color="#a9814a"/></linearGradient>' +
      '<linearGradient id="ink" x1="0" x2="1"><stop offset="0" stop-color="#0c0a14"/><stop offset=".4" stop-color="#3b3350"/><stop offset="1" stop-color="#0c0a14"/></linearGradient></defs>' + shadow(80, 202, 50) +
      '<path d="M142 6 C98 20 70 60 62 112 C86 100 128 64 142 6Z" fill="url(#fth)" ' + S + "/>" +
      '<path d="M142 6 C112 50 86 92 62 118" fill="none" stroke="' + INK + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path d="M120 24 L104 40 M110 38 L94 58 M100 54 L86 74 M92 70 L78 92" stroke="' + INK + '" stroke-width="1.4" opacity=".5"/>' +
      '<path d="M66 108 L58 132" stroke="' + INK + '" stroke-width="3.5" stroke-linecap="round"/>' +
      '<path d="M52 124 L66 124 L66 142 L52 142Z" fill="#4a3220" ' + S + " transform=\"rotate(-14 59 133)\"/>" +
      '<path d="M44 150 H116 V190 Q116 200 106 200 H54 Q44 200 44 190Z" fill="url(#ink)" ' + S + "/>" +
      '<rect x="58" y="136" width="44" height="16" rx="3" fill="#c9a227" ' + S + "/>" +
      '<ellipse cx="80" cy="150" rx="26" ry="5" fill="#1a1426"/>' +
      '<path d="M54 160 V190" stroke="#fff" stroke-width="3.5" opacity=".35" stroke-linecap="round"/>');
  }

  function watch() {
    var ticks = "", i, a, x1, y1, x2, y2;
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; x1 = 70 + 40 * Math.cos(a); y1 = 108 + 40 * Math.sin(a); x2 = 70 + (i % 3 ? 45 : 49) * Math.cos(a); y2 = 108 + (i % 3 ? 45 : 49) * Math.sin(a); ticks += '<path d="M' + x1.toFixed(1) + " " + y1.toFixed(1) + " L" + x2.toFixed(1) + " " + y2.toFixed(1) + '" stroke="' + INK + '" stroke-width="' + (i % 3 ? 2 : 3.4) + '" stroke-linecap="round"/>'; }
    return svg("0 0 140 190",
      "<defs>" + '<radialGradient id="gld" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#fbe49a"/><stop offset=".55" stop-color="#c9a227"/><stop offset="1" stop-color="#6e5210"/></radialGradient>' +
      '<radialGradient id="fce" cx="45%" cy="40%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#e6d3a4"/></radialGradient></defs>' + shadow(70, 182, 48) +
      '<path d="M70 14 m-14 0 a14 14 0 1 1 28 0 a14 14 0 1 1 -28 0 m5 0 a9 9 0 1 0 18 0 a9 9 0 1 0 -18 0" fill="url(#gld)" fill-rule="evenodd" ' + S + "/>" +
      '<rect x="62" y="26" width="16" height="16" rx="3" fill="url(#gld)" ' + S + "/>" +
      '<circle cx="70" cy="108" r="62" fill="url(#gld)" ' + S + ' stroke-width="2.5"/>' +
      '<circle cx="70" cy="108" r="54" fill="url(#fce)" ' + S + "/>" + ticks +
      '<path d="M70 108 L70 76" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"/><path d="M70 108 L92 118" stroke="' + INK + '" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="70" cy="108" r="4.5" fill="#8a1c1c"/><path d="M40 78 A44 44 0 0 1 66 60" stroke="#fff" stroke-width="4" fill="none" opacity=".55" stroke-linecap="round"/>');
  }

  function books() {
    function bk(x, y, w, h, c1, c2, tilt) {
      return '<g transform="rotate(' + (tilt || 0) + " " + (x + w / 2) + " " + (y + h / 2) + ')"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c1 + '" ' + S + "/>" +
        '<rect x="' + (x + w - 10) + '" y="' + (y + 4) + '" width="8" height="' + (h - 8) + '" fill="#f1e2bd" stroke="' + INK + '" stroke-width="1"/>' +
        '<path d="M' + (x + 14) + " " + y + " V" + (y + h) + " M" + (x + 20) + " " + y + " V" + (y + h) + '" stroke="' + c2 + '" stroke-width="3"/></g>';
    }
    return svg("0 0 210 160", shadow(105, 154, 92) +
      bk(14, 112, 182, 34, "#7a3b20", "#e0b250", 0) + bk(28, 80, 160, 32, "#3d5a45", "#e0b250", -1.5) + bk(20, 50, 170, 30, "#8a2f2a", "#e0b250", 1.2) + bk(34, 22, 140, 28, "#5b4636", "#e0b250", -.8) +
      '<path d="M60 22 L150 22" stroke="#fff" stroke-width="2" opacity=".25"/>');
  }

  function capiz() {
    var panes = "", r, c;
    for (r = 0; r < 5; r++) for (c = 0; c < 4; c++) panes += '<rect x="' + (20 + c * 20) + '" y="' + (18 + r * 20) + '" width="17" height="17" rx="1.5" fill="url(#cpz)" stroke="#5a3418" stroke-width="1.2"/>';
    return svg("0 0 120 170",
      "<defs>" + '<linearGradient id="cpz" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf5"/><stop offset=".5" stop-color="#efe3c8"/><stop offset="1" stop-color="#d9c79d"/></linearGradient>' + lin("wd", "#6a3d1c", "#b97a3c", "#6a3d1c") + "</defs>" + shadow(60, 164, 48) +
      '<rect x="10" y="6" width="100" height="150" rx="4" fill="url(#wd)" ' + S + "/>" + '<rect x="16" y="12" width="88" height="110" fill="#5a3418"/>' + panes +
      '<rect x="16" y="124" width="88" height="26" rx="2" fill="#a56a32" ' + S + "/>" +
      '<path d="M26 137 q8 -8 16 0 q8 8 16 0 q8 -8 16 0 q8 8 16 0" fill="none" stroke="' + INK + '" stroke-width="2"/>');
  }

  function salakot() {
    var weave = "", i;
    for (i = 1; i < 7; i++) weave += '<path d="M' + (100 - i * 13) + " " + (46 + i * 7) + " Q100 " + (58 + i * 7) + " " + (100 + i * 13) + " " + (46 + i * 7) + '" fill="none" stroke="#7a5a1c" stroke-width="1.4" opacity=".6"/>';
    return svg("0 0 200 120",
      "<defs>" + '<linearGradient id="str" x1="0" x2="1"><stop offset="0" stop-color="#b0832e"/><stop offset=".45" stop-color="#f0cf7a"/><stop offset="1" stop-color="#9a6f22"/></linearGradient>' + lin("kn", "#8a6a14", "#f2cf66", "#8a6a14") + "</defs>" + shadow(100, 112, 84) +
      '<path d="M100 8 L186 92 Q100 112 14 92Z" fill="url(#str)" ' + S + "/>" + weave +
      '<path d="M14 92 Q100 112 186 92" fill="none" stroke="' + INK + '" stroke-width="3"/>' +
      '<circle cx="100" cy="9" r="7" fill="url(#kn)" ' + S + "/>" +
      '<path d="M50 96 Q58 112 74 112 M150 96 Q142 112 126 112" fill="none" stroke="#7a2d1c" stroke-width="3" stroke-linecap="round"/>');
  }

  window.OBJ = Object.assign(window.OBJ || {}, { lantern: lantern, belltower: belltower, quill: quill, watch: watch, books: books, capiz: capiz, salakot: salakot });

  /* shared painted texture: gentle brush wobble plus paper grain, applied by CSS to every illustration */
  var d = document.createElement("div");
  d.setAttribute("aria-hidden", "true"); d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  d.innerHTML = '<svg width="0" height="0"><filter id="paint" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="warp"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="warp" scale="3.5" xChannelSelector="R" yChannelSelector="G" result="d"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="9" result="grain"/>' +
    '<feColorMatrix in="grain" type="matrix" values="0 0 0 0 .22  0 0 0 0 .13  0 0 0 0 .04  0 0 0 -1.25 .8" result="gm"/>' +
    '<feComposite in="gm" in2="d" operator="in" result="gin"/><feBlend in="d" in2="gin" mode="multiply"/></filter></svg>';
  (document.body || document.documentElement).appendChild(d);
})();
