/* Accounts, via Supabase. If config.js is not filled in, the site still works and the account features are hidden. */
(function () {
  var cfg = window.HL_CONFIG || {};
  var off = !(window.supabase && cfg.url && cfg.key && /^https:\/\//.test(cfg.url) && cfg.url.indexOf("YOUR-") < 0);
  var B = window.HLB = { off: off, client: null, user: null, nick: "", avatar: "navy" };
  var COLORS = { navy: "#0b2447", red: "#d7263d", blue: "#1a4fa0", teal: "#1f8a8a", green: "#2f7d4f", purple: "#6a3fb5", coral: "#e0603a", black: "#1b1f2a" };
  B.COLORS = COLORS;
  B.avatarHTML = function (key, size) {
    size = size || 40;
    return '<span class="av" style="width:' + size + "px;height:" + size + "px;background:" + (COLORS[key] || COLORS.navy) + '"><img src="logo.png" alt="" width="' + size + '" height="' + size + '"></span>';
  };
  try {
    var st = document.createElement("style");
    st.textContent = ".av{display:inline-flex;align-items:center;justify-content:center;border-radius:50%;overflow:hidden;flex:none;vertical-align:middle}.av img{width:78%;height:78%;object-fit:contain}";
    document.head.appendChild(st);
  } catch (e) {}
  function chip() {
    var nav = document.querySelector(".nav"); if (!nav || off) return;
    var a = document.getElementById("acct");
    if (!a) { a = document.createElement("a"); a.id = "acct"; a.href = "login.html"; nav.appendChild(a); }
    a.href = B.user ? "profile.html" : "login.html";
    a.textContent = B.user ? (B.nick || "Account") : "Log in";
    if (/(login|profile)\.html$/.test(location.pathname)) a.setAttribute("aria-current", "page");
  }
  async function loadNick() {
    B.nick = ""; if (!B.user) return;
    var r = await B.client.from("profiles").select("nickname,avatar").eq("id", B.user.id).maybeSingle();
    if (r.data) { B.nick = r.data.nickname; B.avatar = r.data.avatar || "navy"; }
  }
  B.ready = (async function () {
    if (off) return;
    B.client = window.supabase.createClient(cfg.url, cfg.key);
    var s = await B.client.auth.getSession();
    B.user = s.data.session ? s.data.session.user : null;
    await loadNick(); chip();
    B.client.auth.onAuthStateChange(function (ev, sess) {
      B.user = sess ? sess.user : null;
      if (ev === "SIGNED_OUT" && !B.off && PAGE !== "login") location.replace("login.html");
      setTimeout(async function () { await loadNick(); chip(); }, 0);
    });
  })().catch(function () { B.off = true; }).then(function () { gate(); });
  var PAGE = document.body.getAttribute("data-page") || "";
  function release() { document.documentElement.classList.remove("gate-wait"); }
  /* Everything except the login page needs an account. The welcome screen on a first visit handles it after "Enter". */
  function gate() {
    var seen = 0; try { seen = sessionStorage.getItem("hl-splash"); } catch (e) {}
    var needs = !B.off && !B.user && PAGE !== "login" && !(PAGE === "home" && !seen);
    if (needs) { var cur = (location.pathname.split("/").pop() || "index.html") + location.hash; location.replace("login.html?next=" + encodeURIComponent(cur)); return; }
    if (!B.off && !B.user && PAGE === "login") document.body.classList.add("gate-locked");
    release();
  }
  B.signUp = function (email, password, nickname) { return B.client.auth.signUp({ email: email, password: password, options: { data: { nickname: nickname } } }); };
  B.signIn = function (email, password) { return B.client.auth.signInWithPassword({ email: email, password: password }); };
  B.signOut = function () { return B.client.auth.signOut(); };
  B.reset = function (email) { return B.client.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); };
  B.setPassword = function (pw) { return B.client.auth.updateUser({ password: pw }); };
  B.submitScore = async function (mode, score) {
    if (off || !B.user || !(score > 0)) return null;
    return B.client.rpc("submit_score", { p_mode: mode, p_score: score });
  };
})();
