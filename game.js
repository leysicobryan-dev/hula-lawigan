/* Hula-Lawigan game engine. */
(function () {
  var H = window.HL, P = H.P, sound = H.sound, store = H.store;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var MODES = [
    { id: "seal-spotter", name: "Picture Identification", group: "main", color: "coral", desc: "Identify the province shown in the circular image. Hints are available at a cost in points.", types: ["seal"], n: 10, secs: 30 },
    { id: "capital-quest", name: "Capitals", color: "sun", desc: "Name the capital of each province.", types: ["capital", "capprov", "capregion", "capinreg", "capital", "capgroup", "capprov"], n: 10, secs: 15 },
    { id: "region-rush", name: "Regions", color: "ink", desc: "Match each province to its administrative region.", types: ["region", "regprov", "samereg", "region", "group", "regprov"], n: 10, secs: 18 },
    { id: "clue-detective", name: "Heritage Clues", color: "teal", desc: "Identify a province from a description of its geography or heritage.", types: ["guess", "known", "knownreg", "descr", "guess", "known", "knownreg"], n: 10, secs: 25 },
    { id: "island-sprint", name: "Island Groups", color: "leaf", desc: "Classify provinces as Luzon, Visayas or Mindanao against the clock.", kind: "sprint", secs: 60 },
    { id: "odd-one-out", name: "Odd One Out", color: "teal", desc: "Spot the province that does not belong to a region or island group.", types: ["notin", "notgroup", "samename", "notin", "notgroup"], n: 10, secs: 18 },
    { id: "geo-facts", name: "Records and Numbers", color: "ink", desc: "Superlatives, firsts, dates and counts: the largest, the northernmost, the newest.", types: ["trivia", "count", "trivia", "trivia", "count"], n: 10, secs: 20 },
    { id: "true-false", name: "True or False", color: "leaf", desc: "Twelve quick statements about capitals and regions. Decide whether each is true.", types: ["tf"], n: 12, secs: 10 },
    { id: "mixed-bag", name: "Mixed Challenge", color: "sun", desc: "A varied set of twenty questions drawn from every question type.", types: ["capital", "capprov", "capregion", "capgroup", "capinreg", "region", "regprov", "samereg", "notin", "notgroup", "samename", "group", "guess", "known", "knownreg", "descr", "tf", "count", "trivia", "seal"], mix: true, n: 20, secs: 20 },
    { id: "daily-dare", name: "Daily Challenge", group: "main", color: "ink", desc: "Ten picture questions, identical for every player each day.", types: ["seal"], n: 10, secs: 30, seeded: true }
  ];
  var RANKS = [
    ["Baguhan", "Beginner. Continued practice will build familiarity."],
    ["Manlalakbay", "Traveler. A sound working knowledge of the provinces."],
    ["Tagapagtuklas", "Discoverer. A broad and growing command of the provinces."],
    ["Dalubhasa", "Expert. A thorough command of the provinces."],
    ["Bayani", "Hero. A perfect round."]
  ];

  var S = null, raf = 0, deadline = 0, totalMs = 0, nextTimer = 0;

  function show(id) {
    ["menu", "stage", "results"].forEach(function (s) { $(s).hidden = s !== id; });
    window.scrollTo(0, 0);
  }

  /* ---------- menu ---------- */
  function bestFor(m) { return parseInt(store.get("hl-best-" + m.id, "0"), 10) || 0; }
  function meta(m) {
    if (m.kind === "sprint") return "60 seconds · as many as possible";
    return m.n + " questions · " + m.secs + " seconds each";
  }
  function sealCount() { return Object.keys(H.seals).length; }
  function renderMenu() {
    var today = H.todayStr();
    $("modes").innerHTML = ""; $("modes2").innerHTML = "";
    MODES.forEach(function (m) {
      var b = document.createElement("button");
      var main = m.group === "main";
      b.type = "button"; b.className = "sticker mode-card c-" + m.color + (main ? " feature" : "");
      var best = bestFor(m);
      var line = best ? "Best score: " + best : "Not played yet";
      if (m.id === "seal-spotter") line = (sealCount() ? sealCount() + " of " + P.length + " images added" : "Placeholder images until pictures are added") + (best ? " · Best: " + best : "");
      if (m.seeded) {
        var d = store.get("hl-daily-" + today, "");
        if (d) line = "Today's score: " + d;
      }
      b.innerHTML = '<div class="top"></div><div class="body"><h3>' + esc(m.name) + "</h3><p>" + esc(m.desc) +
        '</p><span class="meta">' + esc(meta(m)) + '</span><span class="meta">' + esc(line) + '</span><span class="go">Play →</span></div>';
      b.addEventListener("click", function () { start(m.id); });
      (main ? $("modes") : $("modes2")).appendChild(b);
    });
  }

  /* ---------- timer ---------- */
  function stopTimer() { cancelAnimationFrame(raf); raf = 0; }
  function startTimer(ms, onEnd) {
    stopTimer(); totalMs = ms; deadline = performance.now() + ms;
    (function tick() {
      var left = Math.max(0, deadline - performance.now());
      S.left = left;
      $("bar").style.transform = "scaleX(" + (left / totalMs) + ")";
      $("bar").classList.toggle("low", left < 5000);
      $("timeText").textContent = Math.ceil(left / 1000) + "s";
      if (left <= 0) { onEnd(); return; }
      raf = requestAnimationFrame(tick);
    })();
  }

  /* ---------- game flow ---------- */
  function start(id) {
    var m = MODES.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    var pool = P;
    clearTimeout(nextTimer); stopTimer();
    var rnd = m.seeded ? H.mulberry32(H.hashStr("hula-" + H.todayStr())) : Math.random;
    S = { m: m, n: Math.min(m.n || 0, pool.length), i: 0, score: 0, streak: 0, best: 0, right: 0, answered: 0, log: [], missed: [], fifty: 2, locked: false, q: null, left: 0 };
    if (m.kind === "sprint") {
      S.queue = H.shuffle(P, rnd); S.qi = 0;
    } else {
      var types = m.mix ? H.shuffle(m.types, rnd) : m.types;
      var seenQ = {};
      S.qs = H.shuffle(pool, rnd).slice(0, S.n).map(function (p, i) {
        var q, tries = 0;
        do { q = H.makeQuestion(types[i % types.length], p, rnd); tries++; } while (seenQ[q.prompt + "|" + q.answer] && tries < 12);
        seenQ[q.prompt + "|" + q.answer] = 1;
        return q;
      });
    }
    $("modeName").textContent = m.name;
    $("fifty").hidden = m.kind === "sprint";
    $("quit").textContent = "Quit to menu";
    updateHud();
    show("stage");
    if (m.kind === "sprint") {
      startTimer(m.secs * 1000, finish);
      nextSprint();
    } else {
      nextQuestion();
    }
  }

  function updateHud() {
    $("score").textContent = S.score;
    $("streak").textContent = S.streak;
    $("streakBlock").classList.toggle("hot", S.streak >= 3);
    $("progress").textContent = S.m.kind === "sprint" ? "Answered " + S.answered : "Question " + Math.min(S.i + 1, S.n) + " of " + S.n;
  }

  /* Picture questions: the circle first shows only the centre of the seal (the lettering sits on the outer ring),
     then zooms out to the full seal once the player answers. Change SEAL_ZOOM_DEFAULT for all seals,
     or add an entry to SEAL_ZOOM for one province, e.g. { "abra": 1.8 }. Bigger number = more hidden. */
  var SEAL_ZOOM_DEFAULT = 1.6;
  var SEAL_ZOOM = { "sultan-kudarat": 1.8 };
  function sealZoom(q) { return (q.prov && SEAL_ZOOM[q.prov.slug]) || SEAL_ZOOM_DEFAULT; }
  function maskSealImg(img, z) {
    img.style.transition = "none";
    img.style.transformOrigin = "50% 50%";
    img.style.transform = "scale(" + z + ")";
    img.draggable = false;
  }
  function revealSealImg(img) {
    if (!img) return;
    void img.offsetWidth;
    img.style.transition = "transform .8s ease";
    img.style.transform = "scale(1)";
    img.alt = "Full image of the province seal";
  }

  function renderQuestion(q) {
    S.q = q; S.locked = false;
    $("kicker").textContent = q.kicker;
    var pr = $("prompt");
    pr.textContent = q.prompt;
    pr.className = q.long ? "long" : (q.type === "island" ? "big" : "");
    $("feedback").innerHTML = "";
    S.hints = 0; S.used50 = false;
    $("hints").innerHTML = "";
    var isPic = q.type === "seal";
    $("sealWrap").hidden = !isPic;
    if (isPic) {
      var c = $("circle");
      if (q.seal) {
        c.innerHTML = '<img alt="Circular image of a province, name hidden" src="' + esc(q.seal) + '">';
        maskSealImg(c.firstChild, sealZoom(q));
      }
      else { c.innerHTML = H.placeholder(); }
      $("phNote").hidden = !!q.seal;
    }
    $("hint").hidden = !isPic;
    $("hint").disabled = false;
    $("hint").textContent = "Show a hint (" + (isPic ? q.hints.length : 0) + " available)";
    $("qcard").classList.remove("flash-ok", "flash-bad");
    $("next").hidden = true;
    var box = $("options"); box.innerHTML = "";
    box.className = "options " + (q.options.length === 3 ? "" : "two");
    q.options.forEach(function (o, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "opt";
      b.innerHTML = '<span class="key">' + (i + 1) + "</span><span></span>";
      b.lastChild.textContent = o;
      b.addEventListener("click", function () { answer(i); });
      box.appendChild(b);
    });
    $("fifty").disabled = S.fifty <= 0 || q.options.length < 4;
    $("fifty").textContent = "Remove two options (" + S.fifty + " left)";
    updateHud();
  }

  function nextQuestion() {
    if (S.i >= S.n) { finish(); return; }
    renderQuestion(S.qs[S.i]);
    startTimer(S.m.secs * 1000, function () { answer(-1); });
  }

  function nextSprint() {
    var p = S.queue[S.qi % S.queue.length]; S.qi++;
    renderQuestion(H.makeQuestion("island", p, Math.random));
    var first = $("options").firstChild; if (first && S.qi === 1) first.blur();
  }

  function answer(idx) {
    if (!S || S.locked || !S.q) return;
    S.locked = true;
    var sprint = S.m.kind === "sprint";
    if (!sprint) stopTimer();
    var q = S.q, timedOut = idx < 0;
    var ok = !timedOut && q.options[idx] === q.answer;
    [].forEach.call($("options").children, function (b, j) {
      b.disabled = true;
      if (q.options[j] === q.answer) b.classList.add("right"); else if (j === idx) b.classList.add("wrong");
    });
    if (q.type === "seal" && q.seal) revealSealImg($("circle").firstChild);
    var gain = 0;
    S.answered++;
    if (ok) {
      S.streak++; S.best = Math.max(S.best, S.streak); S.right++;
      var base = Math.max(25, (q.type === "seal" ? 100 - 25 * S.hints : 100) - (S.used50 ? 25 : 0));
      gain = sprint ? 10 + Math.min(S.streak, 10) : base + Math.round((S.left / totalMs) * 50) + Math.min(S.streak - 1, 5) * 10;
      S.score += gain; sound.good();
    } else {
      S.streak = 0; S.missed.push(q); sound.bad();
    }
    S.log.push(ok);
    $("fifty").disabled = true; $("hint").disabled = true;
    if (sprint) {
      updateHud();
      $("qcard").classList.add(ok ? "flash-ok" : "flash-bad");
      nextTimer = setTimeout(function () { if (S && S.m.kind === "sprint" && !$("stage").hidden) nextSprint(); }, 450);
      return;
    }
    S.i++;
    updateHud();
    $("progress").textContent = "Question " + Math.min(S.i, S.n) + " of " + S.n;
    $("feedback").innerHTML = "<strong>" + (ok ? "Correct. +" + gain + " points" + (S.hints ? " (" + S.hints + (S.hints === 1 ? " hint" : " hints") + " used)" : "") : (timedOut ? "Time expired." : "Incorrect.")) + "</strong>" + esc(q.explain);
    var nx = $("next"); nx.hidden = false;
    nx.textContent = S.i >= S.n ? "See results" : "Next question";
    nx.focus();
  }

  function hint() {
    if (!S || S.locked || !S.q || !S.q.hints || S.hints >= S.q.hints.length) return;
    var li = document.createElement("li");
    li.textContent = S.q.hints[S.hints];
    $("hints").appendChild(li);
    S.hints++;
    var left = S.q.hints.length - S.hints;
    $("hint").disabled = left === 0;
    $("hint").textContent = left ? "Show another hint (" + left + " left)" : "No hints remaining";
  }

  function fifty() {
    if (!S || S.locked || S.fifty <= 0 || !S.q || S.q.options.length < 4) return;
    S.fifty--; S.used50 = true;
    var wrong = [];
    [].forEach.call($("options").children, function (b, j) { if (S.q.options[j] !== S.q.answer) wrong.push(b); });
    H.shuffle(wrong, Math.random).slice(0, 2).forEach(function (b) { b.disabled = true; b.classList.add("dim"); });
    $("fifty").textContent = "Remove two options (" + S.fifty + " left)";
    $("fifty").disabled = true;
  }

  /* ---------- results ---------- */
  function rankFor() {
    var m = S.m, i;
    if (m.kind === "sprint") {
      i = S.right < 8 ? 0 : S.right < 14 ? 1 : S.right < 20 ? 2 : S.right < 26 ? 3 : 4;
    } else {
      var acc = S.right / S.n;
      i = acc < 0.4 ? 0 : acc < 0.6 ? 1 : acc < 0.8 ? 2 : acc < 1 ? 3 : 4;
    }
    return RANKS[i];
  }

  function finish() {
    if (!S) return;
    clearTimeout(nextTimer); stopTimer();
    var m = S.m, sprint = m.kind === "sprint";
    var rank = rankFor();
    $("resMode").textContent = m.name + (m.seeded ? " · " + H.todayStr() : "");
    $("resRank").textContent = rank[0];
    $("resGloss").textContent = rank[1];
    $("resScore").textContent = S.score;
    $("resRight").textContent = sprint ? S.right + " of " + S.answered : S.right + " of " + S.n;
    $("resRightLabel").textContent = "Correct";
    $("resStreak").textContent = S.best;

    try {
      if (window.HLB && !HLB.off) {
        if (HLB.user) HLB.submitScore(m.id, S.score);
        else if (S.score > 0) setTimeout(function () { var b = $("resBest"); if (b) b.insertAdjacentHTML("beforeend", '<br><a href="login.html">Log in</a> to enter this score in the weekly ranking.'); }, 0);
      }
    } catch (e) {}
    var prev = bestFor(m), isBest = S.score > prev;
    if (isBest) store.set("hl-best-" + m.id, String(S.score));
    $("resBest").innerHTML = isBest && S.score > 0
      ? '<span class="newbest">New personal best.</span>'
      : "Your best score in this mode: <strong>" + prev + "</strong>";
    if (m.seeded) store.set("hl-daily-" + H.todayStr(), S.score + " (" + S.right + "/" + S.n + ")");

    var mw = $("missedWrap"), ul = $("missed"); ul.innerHTML = "";
    var seen = {};
    S.missed.forEach(function (q) {
      var key = q.prov ? q.prov.slug : q.prompt;
      if (seen[key]) return; seen[key] = 1;
      var li = document.createElement("li");
      li.innerHTML = q.prov
        ? "<strong>" + esc(q.prov.n) + '</strong><span>Answer: ' + esc(q.answer) + ' · <a href="provinces.html#' + q.prov.slug + '">View entry</a></span>'
        : "<strong>" + esc(q.prompt) + "</strong><span>Answer: " + esc(q.answer) + "</span>";
      ul.appendChild(li);
    });
    mw.hidden = S.missed.length === 0;

    var sw = $("shareWrap"), sb = $("shareBtn");
    sw.hidden = sb.hidden = !m.seeded;
    $("shareNote").textContent = "";
    if (m.seeded) {
      $("shareText").textContent = "Hula-Lawigan Daily Challenge " + H.todayStr() + "\nScore " + S.score + " · " + S.right + "/" + S.n + "\n" +
        S.log.map(function (x) { return x ? "🟩" : "🟥"; }).join("");
    }
    show("results");
    renderMenu();
    if (S.right / Math.max(1, sprint ? 26 : S.n) >= 0.7 || (sprint && S.right >= 18)) confetti();
  }

  /* ---------- confetti ---------- */
  function confetti() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = $("confetti"), ctx = c.getContext("2d");
    c.width = window.innerWidth; c.height = window.innerHeight;
    var colors = ["#ffb81c", "#f0506e", "#0b9fa0", "#2fae68", "#0d1b36"];
    var bits = [];
    for (var i = 0; i < 110; i++) bits.push({ x: Math.random() * c.width, y: -20 - Math.random() * c.height * 0.5, w: 6 + Math.random() * 8, h: 8 + Math.random() * 10, vy: 2 + Math.random() * 4, vx: -1.5 + Math.random() * 3, r: Math.random() * 6, vr: -0.2 + Math.random() * 0.4, col: colors[i % colors.length] });
    var t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, c.width, c.height);
      bits.forEach(function (b) {
        b.x += b.vx; b.y += b.vy; b.r += b.vr;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.r); ctx.fillStyle = b.col; ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); ctx.restore();
      });
      if (t - t0 < 2800) requestAnimationFrame(frame); else ctx.clearRect(0, 0, c.width, c.height);
    })(t0);
  }

  /* ---------- wiring ---------- */
  function toMenu() {
    clearTimeout(nextTimer); stopTimer(); S = null;
    if (location.hash) location.hash = "";
    renderMenu(); show("menu");
  }
  $("next").addEventListener("click", nextQuestion);
  $("fifty").addEventListener("click", fifty);
  $("hint").addEventListener("click", hint);
  $("quit").addEventListener("click", toMenu);
  $("toMenu").addEventListener("click", toMenu);
  $("again").addEventListener("click", function () { start(S.m.id); });
  $("shareBtn").addEventListener("click", function () {
    var text = $("shareText").textContent;
    try {
      navigator.clipboard.writeText(text).then(
        function () { $("shareNote").textContent = "Copied to the clipboard."; },
        function () { $("shareNote").textContent = "Copying was blocked. Select the text above and copy it manually."; }
      );
    } catch (e) { $("shareNote").textContent = "Copying was blocked. Select the text above and copy it manually."; }
  });
  $("soundBtn").addEventListener("click", function () {
    var on = sound.toggle();
    this.textContent = "Sound: " + (on ? "on" : "off"); this.setAttribute("aria-pressed", on ? "true" : "false");
    if (on) sound.good();
  });
  $("soundBtn").textContent = "Sound: " + (sound.on ? "on" : "off");
  $("soundBtn").setAttribute("aria-pressed", sound.on ? "true" : "false");

  document.addEventListener("keydown", function (e) {
    if (!S || $("stage").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.key === "h" || e.key === "H") && !S.locked && S.q && S.q.hints) { e.preventDefault(); hint(); return; }
    var n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4 && !S.locked && S.q && n <= S.q.options.length) {
      var b = $("options").children[n - 1];
      if (b && !b.disabled) { e.preventDefault(); answer(n - 1); }
    }
  });

  function fromHash() {
    var id = location.hash.replace("#", "");
    if (id && MODES.some(function (m) { return m.id === id; })) start(id);
  }
  window.addEventListener("hashchange", fromHash);

  renderMenu();
  H.loadSeals().then(function () { renderMenu(); fromHash(); });

  /* test hook */
  window.__hl = { start: start, answer: answer, state: function () { return S; }, finish: finish };
})();
