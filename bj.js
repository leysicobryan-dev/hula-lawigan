(function () {
  var B = window.HLB, body = document.getElementById("cbody"), tab = "rank";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var LAB = { idea: ["Suggest an idea", "What should we add or improve?"], review: ["Write a review", "What did you think of the game or a game mode?"], story: ["Share a story", "Tell a story about a province: a place, a festival, a family memory."] };
  var PROVS = (window.PROVINCE_ROWS || []).map(function (r) { return r[0]; }).sort();
  function normProv(v) {
    v = (v || "").trim(); if (!v) return "";
    var l = v.toLowerCase();
    for (var i = 0; i < PROVS.length; i++) if (PROVS[i].toLowerCase() === l) return PROVS[i];
    return null;
  }
  function provMatches(q) {
    q = q.trim().toLowerCase(); if (!q) return [];
    var starts = [], inc = [];
    PROVS.forEach(function (n) { var l = n.toLowerCase(), i = l.indexOf(q); if (i === 0) starts.push(n); else if (i > 0) inc.push(n); });
    return starts.concat(inc).slice(0, 6);
  }
  function mark(name, q) {
    var i = name.toLowerCase().indexOf(q.trim().toLowerCase()), n = q.trim().length;
    return i < 0 ? esc(name) : esc(name.slice(0, i)) + "<mark>" + esc(name.slice(i, i + n)) + "</mark>" + esc(name.slice(i + n));
  }
  /* Province box: suggests provinces as the player types */
  function autocomplete(input) {
    var list = input.parentNode.querySelector(".ac-list"), items = [], active = -1;
    function close() { list.hidden = true; input.setAttribute("aria-expanded", "false"); active = -1; }
    function paint() {
      [].forEach.call(list.children, function (li, i) { li.setAttribute("aria-selected", i === active ? "true" : "false"); });
      if (active >= 0) input.setAttribute("aria-activedescendant", list.children[active].id); else input.removeAttribute("aria-activedescendant");
    }
    function pick(i) { input.value = items[i]; close(); }
    function open() {
      items = provMatches(input.value);
      if (!items.length || (items.length === 1 && items[0].toLowerCase() === input.value.trim().toLowerCase())) return close();
      list.innerHTML = items.map(function (n, i) { return '<li role="option" id="acopt' + i + '" data-i="' + i + '">' + mark(n, input.value) + "</li>"; }).join("");
      list.hidden = false; input.setAttribute("aria-expanded", "true"); active = 0; paint();
    }
    input.addEventListener("input", open);
    input.addEventListener("focus", open);
    input.addEventListener("blur", function () { setTimeout(close, 120); });
    input.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % items.length; paint(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + items.length) % items.length; paint(); }
      else if (e.key === "Enter" || e.key === "Tab") { if (active >= 0) { if (e.key === "Enter") e.preventDefault(); pick(active); } }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
    });
    list.addEventListener("mousedown", function (e) { var li = e.target.closest("li"); if (li) { e.preventDefault(); pick(+li.getAttribute("data-i")); } });
  }
  var css = document.createElement("style");
  css.textContent = ".ac-wrap{position:relative}.ac-list{position:absolute;left:0;right:0;top:100%;z-index:30;margin:4px 0 0;padding:4px;list-style:none;background:#fffdf5;border:2px solid #0b2447;border-radius:10px;box-shadow:0 8px 20px rgba(11,36,71,.18);max-height:260px;overflow:auto}" +
    ".ac-list[hidden]{display:none}.ac-list li{padding:9px 12px;border-radius:6px;cursor:pointer;font-weight:600}.ac-list li[aria-selected=true]{background:#f4c430;color:#0b2447}.ac-list mark{background:none;color:inherit;font-weight:900;text-decoration:underline}" +
    ".cm-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px}.cm-act{font:inherit;font-weight:700;font-size:.92rem;padding:6px 14px;border-radius:999px;border:2px solid #0b2447;background:transparent;color:#0b2447;cursor:pointer}" +
    ".cm-act:hover{background:#fff6c9}.cm-act:disabled{opacity:.6;cursor:wait}.cm-act[aria-pressed=true]{background:#c8372d;border-color:#c8372d;color:#fff}.cm-act.cm-del{margin-left:auto;border-color:#b3b9c9;color:#4a5570}" +
    ".cm-replies{margin-top:14px;padding-left:14px;border-left:3px solid #f4c430}.cm-replies[hidden]{display:none}.cm-reply{padding:10px 0;border-bottom:1px solid #d5dbe8}.cm-reply:last-of-type{border-bottom:0}" +
    ".cm-reply small{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.cm-reply p{margin:4px 0 0}.cm-reply .cm-x{font:inherit;font-size:.8rem;background:none;border:0;color:#4a5570;text-decoration:underline;cursor:pointer;margin-left:auto}" +
    ".cm-rform{display:grid;gap:8px;margin-top:10px}.cm-rform textarea{font:inherit;padding:9px;border:2px solid #0b2447;border-radius:8px;width:100%;box-sizing:border-box;resize:vertical}.cm-rform button{justify-self:end}" +
    ".cm-toast{margin:10px 0 0}";
  document.head.appendChild(css);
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
  /* Names and avatars are looked up separately (no joins), so loading never depends on how the tables are linked. */
  async function withProfiles(rows) {
    var ids = [], map = {};
    rows.forEach(function (x) { if (x.user_id && ids.indexOf(x.user_id) < 0) ids.push(x.user_id); });
    if (ids.length) {
      var pr = await B.client.from("profiles").select("id,nickname,avatar").in("id", ids);
      (pr.data || []).forEach(function (p) { map[p.id] = p; });
    }
    rows.forEach(function (x) { x.profiles = map[x.user_id] || null; });
    return rows;
  }
  async function posts(t) {
    var L = LAB[t], LIKES = {}, REPL = {}, OWNER = {};
    body.innerHTML = (B.user
      ? '<form class="sticker cm-card cm-form" id="pf" novalidate><h3>' + L[0] + '</h3><input id="pt" maxlength="80" minlength="3" placeholder="Title" required>' +
        (t === "review" ? '<select id="pr" aria-label="Rating"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select>' : "") +
        '<div class="ac-wrap"><input id="pp" maxlength="40" placeholder="Province (optional)" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="pplist"><ul class="ac-list" id="pplist" role="listbox" hidden></ul></div>' +
        '<textarea id="px" rows="4" maxlength="1500" minlength="3" placeholder="' + esc(L[1]) + '" required></textarea><button class="btn btn-small" type="submit">Post as ' + esc(B.nick || "Player") + '</button><p id="pm" class="acc-msg" role="alert"></p></form>'
      : '<div class="sticker cm-card"><a href="login.html">Log in</a> to post. Everyone can read.</div>') + '<p class="acc-msg err cm-toast" id="ct" role="alert"></p><div id="pl">Loading…</div>';
    var f = document.getElementById("pf"), toast = document.getElementById("ct");
    function say(msg) { toast.textContent = msg || ""; }
    if (f) {
      autocomplete(document.getElementById("pp"));
      f.onsubmit = async function (e) {
        e.preventDefault();
        var m = document.getElementById("pm"), title = document.getElementById("pt").value.trim(), txt = document.getElementById("px").value.trim(), prov = normProv(document.getElementById("pp").value);
        m.className = "acc-msg err";
        if (title.length < 3) return (m.textContent = "Please add a title of at least 3 letters.");
        if (txt.length < 3) return (m.textContent = "Please write at least 3 letters.");
        if (prov === null) return (m.textContent = "Pick a province from the suggestions, or leave that box empty.");
        var btn = f.querySelector("button"); btn.disabled = true;
        var row = { kind: t, title: title, body: txt, province: prov || null };
        if (t === "review") row.rating = +document.getElementById("pr").value;
        var r = await B.client.from("posts").insert(row);
        if (r.error) { btn.disabled = false; m.textContent = "Could not post: " + r.error.message; } else posts(t);
      };
    }
    var q = await B.client.from("posts").select("id,user_id,title,body,province,rating,created_at").eq("kind", t).order("created_at", { ascending: false }).limit(50);
    var pl = document.getElementById("pl");
    if (q.error) return (pl.textContent = "Posts could not be loaded. " + q.error.message);
    await withProfiles(q.data);
    var ids = q.data.map(function (p) { return p.id; });
    if (ids.length) {
      var lq = await B.client.from("post_likes").select("post_id,user_id").in("post_id", ids);
      (lq.data || []).forEach(function (x) { var s = LIKES[x.post_id] || (LIKES[x.post_id] = { n: 0, mine: false }); s.n++; if (B.user && x.user_id === B.user.id) s.mine = true; });
      var rq = await B.client.from("post_replies").select("id,post_id,user_id,body,created_at").in("post_id", ids).order("created_at", { ascending: true });
      await withProfiles(rq.data || []);
      (rq.data || []).forEach(function (x) { (REPL[x.post_id] = REPL[x.post_id] || []).push(x); });
      if (lq.error || rq.error) say("Likes and replies are not available yet. The site owner needs to run community-update.sql in Supabase.");
    }
    function who(uid, prof, size) {
      var nm = prof && prof.nickname, av = prof && prof.avatar;
      return B.avatarHTML(av, size) + " " + (uid ? '<a href="profile.html?id=' + esc(uid) + '">' : "") + esc(nm || "Player") + (uid ? "</a>" : "");
    }
    function likeLabel(id) { var s = LIKES[id] || { n: 0, mine: false }; return (s.mine ? "♥" : "♡") + " " + s.n; }
    function repliesHTML(id) {
      var list = REPL[id] || [];
      return list.map(function (x) {
        var canDel = B.user && (x.user_id === B.user.id || OWNER[id] === B.user.id);
        return '<div class="cm-reply"><small>' + who(x.user_id, x.profiles, 20) + " · " + new Date(x.created_at).toLocaleDateString() + (canDel ? '<button class="cm-x" type="button" data-delr="' + x.id + '" data-post="' + id + '">Delete</button>' : "") + "</small><p>" + esc(x.body) + "</p></div>";
      }).join("") + (B.user
        ? '<form class="cm-rform" data-rf="' + id + '"><textarea rows="2" maxlength="500" placeholder="Write a reply…" aria-label="Write a reply" required></textarea><button class="btn btn-small" type="submit">Reply</button></form>'
        : '<p><a href="login.html">Log in</a> to reply.</p>');
    }
    function repCount(id) { var n = (REPL[id] || []).length; return "Reply" + (n ? " (" + n + ")" : ""); }
    pl.innerHTML = q.data.map(function (p) {
      OWNER[p.id] = p.user_id;
      var s = LIKES[p.id] || { n: 0, mine: false };
      return '<article class="sticker cm-card" data-post="' + p.id + '"><h3>' + esc(p.title) + "</h3><small>" + (p.rating ? '<span class="stars">' + "★".repeat(p.rating) + "☆".repeat(5 - p.rating) + "</span> · " : "") + who(p.user_id, p.profiles, 22) + (p.province ? " · " + esc(p.province) : "") + " · " + new Date(p.created_at).toLocaleDateString() + "</small><p>" + esc(p.body) + "</p>" +
        '<div class="cm-actions"><button class="cm-act" type="button" data-like="' + p.id + '" aria-pressed="' + s.mine + '" aria-label="Like this post">' + likeLabel(p.id) + '</button><button class="cm-act" type="button" data-rt="' + p.id + '" aria-expanded="false">' + repCount(p.id) + "</button>" +
        (B.user && p.user_id === B.user.id ? '<button class="cm-act cm-del" data-del="' + p.id + '" type="button">Delete</button>' : "") + '</div><div class="cm-replies" hidden></div></article>';
    }).join("") || '<div class="sticker cm-card">Nothing here yet. Be the first to post.</div>';

    function card(id) { return pl.querySelector('article[data-post="' + id + '"]'); }
    async function reload(id) {
      var r = await B.client.from("post_replies").select("id,post_id,user_id,body,created_at").eq("post_id", id).order("created_at", { ascending: true });
      if (r.error) return say("Could not load replies: " + r.error.message);
      REPL[id] = await withProfiles(r.data || []);
      var c = card(id); if (!c) return;
      c.querySelector("[data-rt]").textContent = repCount(id);
      c.querySelector(".cm-replies").innerHTML = repliesHTML(id);
    }
    pl.addEventListener("click", async function (e) {
      var b = e.target.closest("button"); if (!b) return;
      say("");
      if (b.hasAttribute("data-like")) {
        if (!B.user) { location.href = "login.html"; return; }
        var id = b.getAttribute("data-like"), s = LIKES[id] || (LIKES[id] = { n: 0, mine: false });
        b.disabled = true;
        var r = s.mine ? await B.client.from("post_likes").delete().eq("post_id", id).eq("user_id", B.user.id) : await B.client.from("post_likes").insert({ post_id: +id });
        b.disabled = false;
        if (r.error) return say("Could not update your like: " + r.error.message);
        s.mine = !s.mine; s.n += s.mine ? 1 : -1;
        b.setAttribute("aria-pressed", s.mine); b.textContent = likeLabel(id);
      } else if (b.hasAttribute("data-rt")) {
        var pid = b.getAttribute("data-rt"), box = card(pid).querySelector(".cm-replies"), open = box.hidden;
        if (open) box.innerHTML = repliesHTML(pid);
        box.hidden = !open; b.setAttribute("aria-expanded", open);
        if (open && B.user) { var ta = box.querySelector("textarea"); if (ta) ta.focus(); }
      } else if (b.hasAttribute("data-delr")) {
        var rid = b.getAttribute("data-delr"), rp = b.getAttribute("data-post");
        if (!confirm("Delete this reply?")) return;
        var d = await B.client.from("post_replies").delete().eq("id", rid);
        if (d.error) return say("Could not delete the reply: " + d.error.message);
        reload(rp);
      } else if (b.hasAttribute("data-del")) {
        if (!confirm("Delete this post? Its replies and likes will be deleted too.")) return;
        await B.client.from("posts").delete().eq("id", b.getAttribute("data-del")); posts(t);
      }
    });
    pl.addEventListener("submit", async function (e) {
      var rf = e.target.closest(".cm-rform"); if (!rf) return;
      e.preventDefault(); say("");
      var id = rf.getAttribute("data-rf"), ta = rf.querySelector("textarea"), txt = ta.value.trim(), btn = rf.querySelector("button");
      if (!txt) return;
      btn.disabled = true;
      var r = await B.client.from("post_replies").insert({ post_id: +id, body: txt });
      btn.disabled = false;
      if (r.error) return say("Could not send your reply: " + r.error.message);
      await reload(id);
      var again = card(id) && card(id).querySelector(".cm-rform textarea"); if (again) again.focus();
    });
  }
  function render() { if (B.off) return note("<strong>The community is not set up yet.</strong> Add your Supabase address and key to <code>config.js</code>. The README explains how."); tab === "rank" ? rank() : posts(tab); }
  document.getElementById("tabs").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; tab = b.getAttribute("data-t");
    [].forEach.call(this.children, function (c) { var on = c === b; c.setAttribute("aria-pressed", on); c.classList.toggle("btn-ghost", !on); });
    render();
  });
  B.ready.then(render);
})();
