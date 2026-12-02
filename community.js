(function () {
  var B = window.HLB, body = document.getElementById("cbody"), tab = "rank";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var LAB = { idea: ["Suggest an idea", "What should we add or improve?"], review: ["Write a review", "What did you think of the game or a game mode?"], story: ["Share a story", "Tell a story about a province: a place, a festival, a family memory."] };
  function note(h) { body.innerHTML = '<div class="sticker cm-card">' + h + "</div>"; }
  async function rank() {
    note("Loading…");
    var r = await B.client.rpc("weekly_ranking");
    if (r.error) return note("The ranking could not be loaded. " + esc(r.error.message));
    var rows = r.data || [];
    body.innerHTML = '<div class="sticker cm-card">A week runs from Monday to Sunday (Philippine time). Your weekly total is the sum of your best score in each game mode.</div>' +
      '<div class="sticker">' + (rows.map(function (x, i) { return '<div class="rk' + (B.user && x.user_id === B.user.id ? " me" : "") + '"><b>' + (i + 1) + '</b><a href="profile.html?id=' + esc(x.user_id) + '" style="display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none">' + B.avatarHTML(x.avatar, 32) + "<span>" + esc(x.nickname) + " <small>(" + x.modes + (x.modes == 1 ? " mode" : " modes") + ")</small></span></a><span>" + x.total + "</span></div>"; }).join("") || '<div class="cm-card">No scores yet this week. Play a game to take first place.</div>') + "</div>" +
      (B.user ? "" : '<p><a class="btn btn-small" href="login.html">Log in to enter the ranking</a></p>');
  }
  async function posts(t) {
    var L = LAB[t];
    body.innerHTML = (B.user
      ? '<form class="sticker cm-card cm-form" id="pf"><h3>' + L[0] + '</h3><input id="pt" maxlength="80" minlength="3" placeholder="Title" required>' +
        (t === "review" ? '<select id="pr" aria-label="Rating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select>' : "") +
        '<input id="pp" maxlength="40" placeholder="Province (optional)"><textarea id="px" rows="4" maxlength="1500" minlength="3" placeholder="' + esc(L[1]) + '" required></textarea><button class="btn btn-small" type="submit">Post as ' + esc(B.nick || "Player") + '</button><p id="pm" class="acc-msg" role="alert"></p></form>'
      : '<div class="sticker cm-card"><a href="login.html">Log in</a> to post. Everyone can read.</div>') + '<div id="pl">Loading…</div>';
    var f = document.getElementById("pf");
    if (f) f.onsubmit = async function (e) {
      e.preventDefault(); var btn = f.querySelector("button"); btn.disabled = true;
      var row = { kind: t, title: document.getElementById("pt").value.trim(), body: document.getElementById("px").value.trim(), province: document.getElementById("pp").value.trim() || null };
      if (t === "review") row.rating = +document.getElementById("pr").value;
      var r = await B.client.from("posts").insert(row);
      if (r.error) { btn.disabled = false; var m = document.getElementById("pm"); m.className = "acc-msg err"; m.textContent = "Could not post: " + r.error.message; } else posts(t);
    };
    var q = await B.client.from("posts").select("id,user_id,title,body,province,rating,created_at,profiles(nickname,avatar)").eq("kind", t).order("created_at", { ascending: false }).limit(50);
    var pl = document.getElementById("pl");
    if (q.error) return (pl.textContent = "Posts could not be loaded.");
    pl.innerHTML = q.data.map(function (p) {
      var nm = p.profiles && p.profiles.nickname, av = p.profiles && p.profiles.avatar;
      return '<article class="sticker cm-card"><h3>' + esc(p.title) + "</h3><small>" + (p.rating ? '<span class="stars">' + "★".repeat(p.rating) + "☆".repeat(5 - p.rating) + "</span> · " : "") + B.avatarHTML(av, 22) + " " + (p.user_id ? '<a href="profile.html?id=' + esc(p.user_id) + '">' : "") + esc(nm || "Player") + (p.user_id ? "</a>" : "") + (p.province ? " · " + esc(p.province) : "") + " · " + new Date(p.created_at).toLocaleDateString() + "</small><p>" + esc(p.body) + "</p>" +
        (B.user && p.user_id === B.user.id ? '<button class="btn btn-small btn-ghost" data-del="' + p.id + '" type="button">Delete</button>' : "") + "</article>";
    }).join("") || '<div class="sticker cm-card">Nothing here yet. Be the first to post.</div>';
    [].forEach.call(pl.querySelectorAll("[data-del]"), function (b) { b.onclick = async function () { await B.client.from("posts").delete().eq("id", b.getAttribute("data-del")); posts(t); }; });
  }
  function render() { if (B.off) return note("<strong>The community is not set up yet.</strong> Add your Supabase address and key to <code>config.js</code>. The README explains how."); tab === "rank" ? rank() : posts(tab); }
  document.getElementById("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; tab = b.getAttribute("data-t");
    [].forEach.call(this.children, function (c) { var on = c === b; c.setAttribute("aria-pressed", on); c.classList.toggle("btn-ghost", !on); });
    render();
  });
  B.ready.then(render);
})();
