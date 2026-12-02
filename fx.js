/* Scroll effects: reveal, parallax, scroll-driven vehicles, reading progress. */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var page = document.body.getAttribute("data-page") || "";
  var isHome = page === "home";

  /* page furniture added to every page except the home page */
  if (!isHome) {
    var main = document.getElementById("main");
    if (main) {
      var b = document.createElement("div");
      b.className = "bunting"; b.setAttribute("aria-hidden", "true"); b.setAttribute("data-obj", "bunting");
      main.insertAdjacentElement("beforebegin", b);
    }
    var foot = document.getElementById("site-footer");
    if (foot) {
      var r = document.createElement("div");
      r.className = "road-mini"; r.setAttribute("aria-hidden", "true");
      r.innerHTML = '<div class="rm-walk"></div><div class="rs-road rm-road"><div class="rs-line"></div></div>' +
        '<div class="rs-obj sorbetes mini-sorbetes" data-obj="sorbetes"></div><div class="veh jeep" data-drive="1" data-obj="jeepney"></div>';
      foot.insertAdjacentElement("beforebegin", r);
    }
  }

  /* inject drawings */
  [].forEach.call(document.querySelectorAll("[data-obj]"), function (el) {
    var fn = window.OBJ && window.OBJ[el.getAttribute("data-obj")];
    if (fn) el.innerHTML = fn();
  });

  /* reading progress line under the sticky header */
  var header = document.getElementById("site-header"), bar = null;
  if (header) { bar = document.createElement("div"); bar.className = "read-progress"; bar.setAttribute("aria-hidden", "true"); header.appendChild(bar); }

  /* reveal on scroll: only elements that start below the first screen are hidden, so the first view is always complete */
  if (!reduce && "IntersectionObserver" in window) {
    var sel = ".sec-head, .mode-card, .postcard, .pillar, .audience .sticker, .faq details, .stat, .try-card, .results-card, .cta-band .wrap > *, .fact-band .grid, .road-scene, .controls, .dev";
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("reveal-in"); en.target.classList.remove("reveal-pending"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    [].forEach.call(document.querySelectorAll(sel), function (el, i) {
      if (!el.offsetParent) return;
      if (el.getBoundingClientRect().top < window.innerHeight - 40) return;
      var sib = [].indexOf.call(el.parentNode.children, el);
      el.style.setProperty("--d", Math.min(sib, 5) * 70 + "ms");
      el.classList.add("reveal-pending"); io.observe(el);
    });
  }

  /* scroll-driven animation */
  var drives = [].slice.call(document.querySelectorAll("[data-drive]"));
  var plx = [].slice.call(document.querySelectorAll("[data-parallax]"));
  var scenes = [].slice.call(document.querySelectorAll(".road-scene, .road-mini"));
  var movingTimer = 0, ticking = false, lastY = window.scrollY;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function update() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY;
    if (bar) { var max = document.documentElement.scrollHeight - vh; bar.style.transform = "scaleX(" + (max > 0 ? clamp(y / max, 0, 1) : 0) + ")"; }
    plx.forEach(function (el) {
      var f = parseFloat(el.getAttribute("data-parallax")) || 0, m = parseFloat(el.getAttribute("data-parallax-max")) || 120;
      el.style.transform = "translate3d(0," + clamp(y * f, -m, m).toFixed(1) + "px,0)";
    });
    drives.forEach(function (el) {
      var box = el.closest(".road-scene, .road-mini"); if (!box) return;
      var rect = box.getBoundingClientRect();
      var p = reduce ? 0.5 : clamp((vh - rect.top) / (vh + rect.height), 0, 1);
      var dir = parseInt(el.getAttribute("data-drive"), 10) || 1;
      var W = box.clientWidth, w = el.offsetWidth;
      var x = dir > 0 ? -w + p * (W + w) : W - p * (W + w);
      var k = 57.3 / (18 * (w / 340));
      el.style.setProperty("--rot", (dir * x * k).toFixed(1) + "deg");
      el.style.transform = "translateX(" + x.toFixed(1) + "px)" + (dir < 0 ? " scaleX(-1)" : "");
    });
    if (Math.abs(y - lastY) > 0.5) {
      scenes.forEach(function (s) { s.classList.add("moving"); });
      clearTimeout(movingTimer);
      movingTimer = setTimeout(function () { scenes.forEach(function (s) { s.classList.remove("moving"); }); }, 160);
    }
    lastY = y;
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
