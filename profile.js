(function () {
  var B = window.HLB, H = window.HL, card = document.getElementById("pcard");
  var MODES = { "seal-spotter": "Picture Identification", "capital-quest": "Capitals", "region-rush": "Regions", "clue-detective": "Heritage Clues", "island-sprint": "Island Groups", "odd-one-out": "Odd One Out", "geo-facts": "Records and Numbers", "true-false": "True or False", "mixed-bag": "Mixed Challenge", "daily-dare": "Daily Challenge" };
  var KIND = { idea: "Idea", review: "Review", story: "Story" };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function note(h) { card.innerHTML = '<div class="sticker cm-card">' + h + "</div>"; }
  function provs() { return (H && H.P) || []; }
  function provName(slug) { var p = provs().filter(function (x) { return x.slug === slug; })[0]; return p ? p.n : ""; }

  async function load() {
    await B.ready;
    if (B.off) return note("<strong>Profiles are not set up yet.</strong> Add your Supabase address and key to <code>config.js</code>.");
    var m = location.search.match(/[?&]id=([0-9a-f-]{36})/i), id = m ? m[1] : (B.user && B.user.id);
    if (!id) return note('<a href="login.html">Log in</a> to see and edit your profile.');
    var mine = !!(B.user && B.user.id === id);
    var pr = await B.client.from("profiles").select("id,nickname,avatar,bio,fav_province,created_at").eq("id", id).maybeSingle();
    if (pr.error) return note("The profile could not be loaded: " + esc(pr.error.message) + ". Did you run the profile SQL update?");
    if (!pr.data) return note("That player was not found.");
    var sc = await B.client.from("scores").select("week,mode,best").eq("user_id", id);
    var po = await B.client.from("posts").select("id,kind,title,body,province,rating,created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(50);
    var rk = await B.client.rpc("weekly_ranking");
    draw(pr.data, mine, sc.data || [], po.data || [], rk.data || []);
  }

  function draw(p, mine, scores, posts, ranking) {
    var best = {}, weeks = {};
    scores.forEach(function (s) { best[s.mode] = Math.max(best[s.mode] || 0, s.best); weeks[s.week] = (weeks[s.week] || 0) + 1; });
    var pos = -1; ranking.forEach(function (r, i) { if (r.user_id === p.id) pos = i; });
    var cnt = { idea: 0, review: 0, story: 0 }; posts.forEach(function (x) { if (cnt[x.kind] != null) cnt[x.kind]++; });
    var badges = [];
    if (Object.keys(weeks).some(function (w) { return weeks[w] >= 10; })) badges.push("All-rounder: all 10 modes in one week");
    if (pos >= 0 && pos < 3) badges.push("Top 3 this week");
    if (cnt.idea) badges.push("Idea maker");
    if (cnt.review) badges.push("Reviewer");
    if (cnt.story) badges.push("Storyteller");
    var rows = Object.keys(MODES).filter(function (k) { return best[k]; }).map(function (k) { return "<tr><td>" + MODES[k] + "</td><td>" + best[k] + "</td></tr>"; }).join("");
    var fav = provName(p.fav_province);
    card.innerHTML =
      '<div class="sticker cm-card"><div class="pf-head">' + B.avatarHTML(p.avatar, 88) + "<div><h2>" + esc(p.nickname) + "</h2>" +
      "<p>" + (p.bio ? esc(p.bio) : "<small>No bio yet.</small>") + "</p>" +
      "<small>" + (fav ? 'Favorite province: <a href="provinces.html#' + esc(p.fav_province) + '">' + esc(fav) + "</a> · " : "") + "Joined " + new Date(p.created_at).toLocaleDateString() + "</small></div></div>" +
      (mine ? '<p style="margin-top:14px"><button class="btn btn-small" id="edit" type="button">Edit profile</button> <button class="btn btn-small btn-ghost" id="out" type="button">Log out</button></p><div id="ef"></div>' : "") + "</div>" +
      '<div class="sticker cm-card"><h3>This week</h3><div class="pf-stats"><div><b>' + (pos >= 0 ? "#" + (pos + 1) : "–") + "</b>Weekly rank" + (pos >= 0 ? " of " + ranking.length : "") + "</div><div><b>" + (pos >= 0 ? ranking[pos].total : 0) + "</b>Weekly total</div><div><b>" + posts.length + "</b>Posts</div></div></div>" +
      '<div class="sticker cm-card"><h3>Badges</h3>' + (badges.length ? badges.map(function (b) { return '<span class="badge">' + esc(b) + "</span>"; }).join("") : "<small>No badges yet. Play all 10 modes in a week or share a story to earn one.</small>") + "</div>" +
      '<div class="sticker cm-card"><h3>Best score in each mode</h3>' + (rows ? '<table class="mt">' + rows + "</table>" : "<small>No scores yet.</small>") + "</div>" +
      '<div class="sticker cm-card"><h3>Posts</h3>' + (posts.map(function (x) { return "<article><strong>" + esc(x.title) + "</strong><br><small>" + (KIND[x.kind] || "") + (x.rating ? " · " + x.rating + "/5" : "") + (x.province ? " · " + esc(x.province) : "") + " · " + new Date(x.created_at).toLocaleDateString() + "</small><p>" + esc(x.body) + "</p></article>"; }).join("") || "<small>No posts yet.</small>") + "</div>";
    if (!mine) return;
    document.getElementById("out").onclick = async function () { await B.signOut(); location.href = "index.html"; };
    document.getElementById("edit").onclick = function () { form(p); };
  }

  function form(p) {
    var chosen = p.avatar || "navy", ef = document.getElementById("ef");
    var opts = '<option value="">None</option>' + provs().slice().sort(function (a, b) { return a.n.localeCompare(b.n); }).map(function (x) { return '<option value="' + esc(x.slug) + '"' + (x.slug === p.fav_province ? " selected" : "") + ">" + esc(x.n) + "</option>"; }).join("");
    ef.innerHTML = '<form class="cm-form" id="pf" style="margin-top:14px"><label>Nickname (2 to 20 characters)<input id="en" minlength="2" maxlength="20" value="' + esc(p.nickname) + '" required></label>' +
      '<label>Short bio (up to 140 characters)<textarea id="eb" rows="2" maxlength="140">' + esc(p.bio || "") + "</textarea></label>" +
      '<label>Favorite province<select id="ep">' + opts + '</select></label><div>Avatar color<div class="pf-sw" id="sw"></div></div>' +
      '<button class="btn btn-small" type="submit">Save</button><p id="em" class="acc-msg" role="alert"></p></form>';
    var sw = document.getElementById("sw");
    function paint() { sw.innerHTML = Object.keys(B.COLORS).map(function (k) { return '<button type="button" data-c="' + k + '" aria-label="' + k + '" aria-pressed="' + (k === chosen) + '">' + B.avatarHTML(k, 36) + "</button>"; }).join(""); }
    paint();
    sw.onclick = function (e) { var b = e.target.closest("button"); if (b) { chosen = b.getAttribute("data-c"); paint(); } };
    document.getElementById("pf").onsubmit = async function (e) {
      e.preventDefault();
      var btn = e.target.querySelector("button[type=submit]"), em = document.getElementById("em"); btn.disabled = true;
      var nn = document.getElementById("en").value.trim();
      var r = await B.client.from("profiles").update({ nickname: nn, bio: document.getElementById("eb").value.trim() || null, fav_province: document.getElementById("ep").value || null, avatar: chosen }).eq("id", p.id);
      btn.disabled = false;
      if (r.error) { em.className = "acc-msg err"; em.textContent = r.error.code === "23505" ? "That nickname is already taken." : "Could not save: " + r.error.message; return; }
      B.nick = nn; B.avatar = chosen; load();
    };
  }
  load();
})();
