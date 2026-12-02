/* Shared header and footer. */
(function () {
  var page = document.body.getAttribute("data-page") || "";
  var links = [
    ["index.html", "Home", "home"],
    ["play.html", "Games", "play"],
    ["provinces.html", "Directory", "provinces"],
    ["about.html", "About Us", "about"],
    ["community.html", "Community", "community"]
  ];
  var mark = '<img class="brand-logo" src="logo.png" alt="" width="40" height="40">';

  var nav = links.map(function (l) {
    var cls = l[2] === "play" ? ' class="nav-cta"' : "";
    var cur = l[2] === page ? ' aria-current="page"' : "";
    return '<a href="' + l[0] + '"' + cls + cur + ">" + l[1] + "</a>";
  }).join("");

  var h = document.getElementById("site-header");
  if (h) {
    h.className = "site-header";
    h.innerHTML =
      '<div class="banig" aria-hidden="true"></div>' +
      '<div class="bar wrap"><a class="brand" href="index.html">' + mark + "<span>Hula-Lawigan</span></a>" +
      '<nav class="nav" aria-label="Main">' + nav + "</nav></div>";
  }

  var f = document.getElementById("site-footer");
  if (f) {
    f.className = "site-footer";
    f.innerHTML =
      '<div class="banig" aria-hidden="true"></div>' +
      '<div class="foot-line wrap"><a class="brand" href="index.html">' + mark + "<span>Hula-Lawigan</span></a>" +
      '<nav aria-label="Footer">' + links.map(function (l) { return '<a href="' + l[0] + '">' + l[1] + "</a>"; }).join("") + "</nav>" +
      '<p class="foot-note">&copy; ' + new Date().getFullYear() + " Hula-Lawigan. Entries are compiled from public references. Please verify details for academic use.</p></div>";
  }
})();
