/* Home page: live mini-quiz, ticker, fact widget, stats. */
(function () {
  var H = window.HL, P = H.P;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* scenic stage */
  var SC = window.SCENES, cur = 0, timer = 0, paused = false;
  var scenesEl = $("scenes"), dotsEl = $("dots");
  SC.forEach(function (sc, i) {
    var d = document.createElement("div"); d.className = "scene" + (i === 0 ? " on" : ""); d.innerHTML = window.sceneSVG(sc, false);
    d.setAttribute("aria-hidden", i === 0 ? "false" : "true"); scenesEl.appendChild(d);
    var b = document.createElement("button"); b.type = "button"; b.className = "dot-btn";
    b.setAttribute("aria-label", "Show " + sc.place + ", " + sc.province); b.setAttribute("aria-pressed", i === 0 ? "true" : "false");
    b.addEventListener("click", function () { go(i); restart(); }); dotsEl.appendChild(b);
  });
  function go(i) {
    cur = (i + SC.length) % SC.length;
    [].forEach.call(scenesEl.children, function (el, j) { el.classList.toggle("on", j === cur); el.setAttribute("aria-hidden", j === cur ? "false" : "true"); });
    [].forEach.call(dotsEl.children, function (el, j) { el.setAttribute("aria-pressed", j === cur ? "true" : "false"); });
    $("capProv").textContent = SC[cur].province; $("capPlace").textContent = SC[cur].place;
    $("cap").href = "provinces.html#" + SC[cur].slug;
  }
  function restart() { clearInterval(timer); if (!paused && !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches)) timer = setInterval(function () { go(cur + 1); }, 7000); }
  $("pause").addEventListener("click", function () {
    paused = !paused; this.textContent = paused ? "Play" : "Pause"; this.setAttribute("aria-pressed", paused ? "true" : "false"); restart();
  });
  go(0); restart();

  /* postcards */
  $("postcards").innerHTML = SC.map(function (sc) {
    return '<a class="sticker postcard" href="provinces.html#' + sc.slug + '"><div class="pic">' + window.sceneSVG(sc, true) + '</div><div class="txt"><span class="place">' + esc(sc.place) + "</span><h3>" + esc(sc.province) + "</h3><p>" + esc(sc.blurb) + "</p></div></a>";
  }).join("");

  /* stats */
  var count = function (g) { return P.filter(function (p) { return p.g === g; }).length; };
  var stats = [
    [P.length, "Provinces"], [Object.keys(H.REGIONS).length, "Regions"],
    [count("Luzon"), "in Luzon"], [count("Visayas"), "in Visayas"], [count("Mindanao"), "in Mindanao"]
  ];
  $("stats").innerHTML = stats.map(function (s) {
    return '<div class="sticker stat"><b>' + s[0] + "</b><span>" + s[1] + "</span></div>";
  }).join("");

  /* fact widget */
  var lastFact = -1;
  function showFact() {
    var i; do { i = Math.floor(Math.random() * P.length); } while (i === lastFact);
    lastFact = i; var p = P[i];
    $("factText").textContent = p.f;
    $("factFrom").innerHTML = "Identify the province, then <a href=\"provinces.html#" + p.slug + "\">view the entry for " + esc(p.n) + "</a>.";
  }
  $("factBtn").addEventListener("click", showFact);
  showFact();

  /* mini quiz: three seal questions when seals exist, otherwise Clue Detective */
  var picks, useSeals = false;
  var round = 0, score = 0, answered = false;
  function renderRound() {
    answered = false;
    var q = H.makeQuestion(useSeals ? "seal" : "guess", picks[round], Math.random);
    $("tryNum").textContent = round + 1;
    $("tryClue").textContent = q.prompt;
    $("trySeal").hidden = !q.seal;
    if (q.seal) {
      var img = $("trySealImg");
      img.src = q.seal;
      /* show only the centre of the seal until the player answers (see SEAL_ZOOM in game.js) */
      var clip = img.parentNode;
      if (!clip.classList.contains("seal-clip")) {
        clip = document.createElement("span"); clip.className = "seal-clip";
        clip.style.cssText = "display:block;width:150px;height:150px;border-radius:50%;overflow:hidden;";
        img.parentNode.insertBefore(clip, img); clip.appendChild(img);
      }
      img.style.objectFit = "cover";
      img.style.transition = "none";
      img.style.transform = "scale(" + ((q.prov && q.prov.slug === "sultan-kudarat") ? 1.8 : 1.6) + ")";
    }
    $("tryResult").textContent = "";
    $("tryNext").hidden = true;
    var box = $("tryOpts"); box.innerHTML = "";
    box.className = "options two";
    q.options.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "opt";
      b.innerHTML = '<span class="key">' + (i + 1) + "</span><span></span>";
      b.lastChild.textContent = o;
      b.addEventListener("click", function () { pick(i, q); });
      box.appendChild(b);
    });
  }
  function pick(i, q) {
    if (answered) return; answered = true;
    var ok = q.options[i] === q.answer;
    [].forEach.call($("tryOpts").children, function (b, j) {
      b.disabled = true;
      if (q.options[j] === q.answer) b.classList.add("right"); else if (j === i) b.classList.add("wrong");
    });
    if (ok) { score++; H.sound.good(); } else { H.sound.bad(); }
    if (q.seal) { var im = $("trySealImg"); void im.offsetWidth; im.style.transition = "transform .8s ease"; im.style.transform = "scale(1)"; }
    $("tryScore").textContent = score;
    var p = q.prov;
    $("tryResult").innerHTML = "<strong>" + (ok ? "Correct." : "Incorrect.") + "</strong>" + esc(p.n) + ", capital " + esc(p.c) + ", " + esc(p.r) + ".";
    var next = $("tryNext"); next.hidden = false;
    next.textContent = round === 2 ? "View score" : "Next question";
    next.focus();
  }
  $("tryNext").addEventListener("click", function () {
    if (round < 2) { round++; renderRound(); return; }
    $("tryClue").textContent = "You answered " + score + " of 3 correctly. The full game covers all 82 provinces in several modes.";
    $("trySeal").hidden = true;
    $("tryOpts").innerHTML = "";
    $("tryResult").innerHTML = '<a class="btn btn-small" href="play.html">Begin the full game</a>';
    $("tryNext").hidden = true;
  });
  picks = H.shuffle(P, Math.random).slice(0, 3);
  renderRound();
  H.loadSeals().then(function (n) {
    if (n < 4) return;
    var withSeal = P.filter(function (p) { return H.seals[p.slug]; });
    picks = H.shuffle(withSeal, Math.random).slice(0, 3);
    useSeals = true; round = 0; score = 0; $("tryScore").textContent = 0;
    renderRound();
    $("lede").textContent = "Identify each province from a circular image, then learn the history behind it. Hula-Lawigan covers the capitals, regions and cultural heritage of all 82 provinces.";
    $("heroEyebrow").textContent = "82 provinces · 17 regions · 10 game modes";
  });
})();
