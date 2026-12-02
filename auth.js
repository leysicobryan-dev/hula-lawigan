/* Accounts, via Supabase. If config.js is not filled in, the site still works and the account features are hidden. */
(function () {
  var cfg = window.HL_CONFIG || {};
  var off = !(window.supabase && cfg.url && cfg.key && /^https:\/\//.test(cfg.url) && cfg.url.indexOf("YOUR-") < 0);
  var B = window.HLB = { off: off, client: null, user: null, nick: "" };
  function chip() {
    var nav = document.querySelector(".nav"); if (!nav || off) return;
    var a = document.getElementById("acct");
    if (!a) { a = document.createElement("a"); a.id = "acct"; a.href = "login.html"; nav.appendChild(a); }
    a.textContent = B.user ? (B.nick || "Account") : "Log in";
    if (location.pathname.slice(-10) === "login.html") a.setAttribute("aria-current", "page");
  }
  async function loadNick() {
    B.nick = ""; if (!B.user) return;
    var r = await B.client.from("profiles").select("nickname").eq("id", B.user.id).maybeSingle();
    if (r.data) B.nick = r.data.nickname;
  }
  B.ready = (async function () {
    if (off) return;
    B.client = window.supabase.createClient(cfg.url, cfg.key);
    var s = await B.client.auth.getSession();
    B.user = s.data.session ? s.data.session.user : null;
    await loadNick(); chip();
    B.client.auth.onAuthStateChange(function (ev, sess) {
      B.user = sess ? sess.user : null;
      setTimeout(async function () { await loadNick(); chip(); }, 0);
    });
  })().catch(function () { B.off = true; });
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
