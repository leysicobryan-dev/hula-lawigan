(function () {
  var B = window.HLB, card = document.getElementById("card"), mode = "in";
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function msg(t, ok) { var m = document.getElementById("m"); if (m) { m.textContent = t; m.className = "acc-msg " + (ok ? "ok" : "err"); } }
  function off() { card.innerHTML = "<p><strong>Accounts are not set up yet.</strong> Add your Supabase address and key to <code>config.js</code>. The README explains how.</p>"; }
  function account() {
    card.innerHTML = "<h2>Signed in</h2><p>Playing as <strong>" + esc(B.nick || "Player") + "</strong><br>" + esc(B.user.email || "") + '</p><div class="cta-row"><a class="btn" href="profile.html">My profile</a><a class="btn btn-ghost" href="play.html">Play</a><a class="btn btn-ghost" href="community.html">Community</a><button class="btn btn-ghost" id="out" type="button">Log out</button></div>';
    document.getElementById("out").onclick = async function () { await B.signOut(); B.user = null; form(); };
  }
  function recovery() {
    card.innerHTML = '<h2>Choose a new password</h2><form id="f"><div class="field"><label for="p">New password (at least 8 characters)</label><input id="p" type="password" minlength="8" autocomplete="new-password" required></div><button class="btn" type="submit">Save password</button></form><p id="m" class="acc-msg" role="alert"></p>';
    document.getElementById("f").onsubmit = async function (e) { e.preventDefault(); var r = await B.setPassword(document.getElementById("p").value); if (r.error) msg(r.error.message); else { msg("Password updated.", true); setTimeout(function () { location.hash = ""; account(); }, 900); } };
  }
  function form() {
    var up = mode === "up";
    card.innerHTML = '<div class="cm-tabs"><button class="btn btn-small' + (up ? " btn-ghost" : "") + '" data-m="in" type="button">Log in</button><button class="btn btn-small' + (up ? "" : " btn-ghost") + '" data-m="up" type="button">Create account</button></div>' +
      '<form id="f">' + (up ? '<div class="field"><label for="n">Nickname (shown in the ranking, 2 to 20 characters)</label><input id="n" maxlength="20" minlength="2" autocomplete="nickname" required></div>' : "") +
      '<div class="field"><label for="e">Email</label><input id="e" type="email" autocomplete="email" required></div>' +
      '<div class="field"><label for="p">Password' + (up ? " (at least 8 characters)" : "") + '</label><input id="p" type="password" minlength="8" autocomplete="' + (up ? "new" : "current") + '-password" required></div>' +
      '<button class="btn" type="submit">' + (up ? "Create account" : "Log in") + "</button></form>" +
      (up ? "" : '<p class="link-row"><button class="link-btn" id="fg" type="button">Forgot your password?</button></p>') + '<p id="m" class="acc-msg" role="alert"></p>';
    [].forEach.call(card.querySelectorAll("[data-m]"), function (b) { b.onclick = function () { mode = b.getAttribute("data-m"); form(); }; });
    var fg = document.getElementById("fg");
    if (fg) fg.onclick = async function () { var em = document.getElementById("e").value.trim(); if (!em) return msg("Type your email above first."); var r = await B.reset(em); msg(r.error ? r.error.message : "If that email has an account, a reset link is on its way.", !r.error); };
    document.getElementById("f").onsubmit = async function (e) {
      e.preventDefault(); var btn = e.target.querySelector("button[type=submit]"); btn.disabled = true;
      var em = document.getElementById("e").value.trim(), pw = document.getElementById("p").value;
      var r = up ? await B.signUp(em, pw, document.getElementById("n").value.trim()) : await B.signIn(em, pw);
      btn.disabled = false;
      if (r.error) return msg(r.error.message);
      if (up && !r.data.session) return msg("Account created. Check your email to confirm it, then log in.", true);
      B.user = r.data.user || (r.data.session && r.data.session.user); await B.ready; setTimeout(function () { var n = (location.search.match(/[?&]next=([^&]+)/) || [])[1] || ""; try { n = decodeURIComponent(n); } catch (e) { n = ""; } location.href = /^[a-z-]+\.html(#[\w-]+)?$/i.test(n) && !/^login/i.test(n) ? n : "index.html"; }, 300);
    };
  }
  B.ready.then(function () {
    if (B.off) return off();
    if (/type=recovery/.test(location.hash)) return recovery();
    B.user ? account() : form();
  });
})();
