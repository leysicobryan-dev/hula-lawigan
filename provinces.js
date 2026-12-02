/* Province guide: search, filters, flashcard mode, deep links. */
(function () {
  var H = window.HL, P = H.P;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var grid = $("grid"), group = "All";

  Object.keys(H.REGIONS).forEach(function (k) {
    var o = document.createElement("option"); o.value = k; o.textContent = H.REGIONS[k]; $("region").appendChild(o);
  });

  var cards = {};
  P.forEach(function (p, idx) {
    var a = document.createElement("article");
    a.className = "sticker pcard"; a.id = p.slug; a.setAttribute("data-g", p.g);
    a._p = p; a._idx = idx;
    a.innerHTML =
      '<div class="stripe"></div><div class="inner">' +
      '<div class="pic-circle" title="Placeholder image">' + H.placeholder() + "</div>" +
      "<h3>" + esc(p.n) + "</h3>" +
      '<div class="tags"><span class="chip ' + p.g.toLowerCase() + '">' + p.g + '</span><span class="chip">' + esc(p.r) + "</span></div>" +
      '<button class="btn btn-small reveal" type="button" aria-expanded="false">Show details</button>' +
      '<div class="details"><figure class="desc-img"><div class="di-ph">' + H.placeholder().replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" ') + '</div></figure><div class="d-text"><dl><dt>Capital</dt><dd>' + esc(p.c) + "</dd><dt>Known for</dt><dd>" + esc(p.k) + '</dd></dl><p class="fact">' + esc(p.f) + "</p></div></div>" +
      "</div>";
    var btn = a.querySelector(".reveal");
    btn.addEventListener("click", function () {
      var open = a.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      btn.textContent = open ? "Hide details" : "Show details";
    });
    cards[p.slug] = a; grid.appendChild(a);
  });

  function apply() {
    var q = $("q").value.trim().toLowerCase(), reg = $("region").value, shown = 0;
    var order = P.slice();
    if ($("sort").value === "az") order.sort(function (a, b) { return a.n.localeCompare(b.n); });
    order.forEach(function (p) {
      var el = cards[p.slug];
      grid.appendChild(el);
      var hay = (p.n + " " + p.c + " " + p.r + " " + p.k + " " + p.f + " " + p.g).toLowerCase();
      var ok = (group === "All" || p.g === group) && (!reg || p.rk === reg) && (!q || hay.indexOf(q) !== -1);
      el.hidden = !ok; if (ok) shown++;
    });
    $("count").textContent = "Showing " + shown + " of " + P.length + " provinces";
    $("empty").hidden = shown !== 0;
  }

  $("q").addEventListener("input", apply);
  $("region").addEventListener("change", apply);
  $("sort").addEventListener("change", apply);
  $("tabs").addEventListener("click", function (e) {
    var b = e.target.closest(".tab"); if (!b) return;
    group = b.getAttribute("data-g");
    [].forEach.call($("tabs").children, function (t) { t.setAttribute("aria-pressed", t === b ? "true" : "false"); });
    apply();
  });
  $("flash").addEventListener("change", function () {
    grid.classList.toggle("flash", this.checked);
    [].forEach.call(grid.children, function (c) {
      c.classList.remove("open");
      var b = c.querySelector(".reveal"); b.setAttribute("aria-expanded", "false"); b.textContent = "Show details";
    });
  });

  function spotlight(el) {
    if (!el) return;
    el.hidden = false;
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse");
  }
  $("surprise").addEventListener("click", function () {
    var vis = P.filter(function (p) { return !cards[p.slug].hidden; });
    if (!vis.length) return;
    spotlight(cards[vis[Math.floor(Math.random() * vis.length)].slug]);
  });

  function fromHash() {
    var id = location.hash.replace("#", "");
    if (!id || !cards[id]) return;
    $("q").value = ""; $("region").value = ""; group = "All";
    [].forEach.call($("tabs").children, function (t) { t.setAttribute("aria-pressed", t.getAttribute("data-g") === "All" ? "true" : "false"); });
    apply();
    var el = cards[id];
    if (grid.classList.contains("flash") && !el.classList.contains("open")) el.querySelector(".reveal").click();
    setTimeout(function () { spotlight(el); }, 60);
  }
  window.addEventListener("hashchange", fromHash);

  apply();
  fromHash();
  H.loadSeals().then(function () {
    P.forEach(function (p) {
      if (!H.seals[p.slug]) return;
      var holder = cards[p.slug].querySelector(".pic-circle");
      holder.title = "Official image of " + p.n;
      holder.innerHTML = '<img src="' + H.seals[p.slug] + '" alt="Image of ' + p.n + '" loading="lazy">';
    });
  });

  /* fade each description photo in from left to right as it scrolls into view */
  (function () {
    var imgs = [].slice.call(document.querySelectorAll(".desc-img"));
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) { imgs.forEach(function (f) { f.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.35 });
    imgs.forEach(function (f) { io.observe(f); });
  })();
})();
