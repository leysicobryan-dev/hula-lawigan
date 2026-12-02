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
  var mark = '<img class="brand-logo" src="img/logo.png" alt="" width="40" height="40">';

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
      '<div class="inner wrap"><div><a class="brand" href="index.html">' + mark + "<span>Hula-Lawigan</span></a>" +
      '<p style="margin-top:14px;max-width:34ch">An educational game on the 82 provinces of the Philippines, for students and general readers.</p></div>' +
      '<div><h4>Navigate</h4><ul><li><a href="play.html">Games</a></li><li><a href="provinces.html">Directory</a></li><li><a href="about.html">About Us</a></li><li><a href="community.html">Community</a></li></ul></div>' +
      '<div><h4>Game modes</h4><ul><li><a href="play.html#seal-spotter">Picture Identification</a></li><li><a href="play.html#capital-quest">Capitals</a></li><li><a href="play.html#region-rush">Regions</a></li><li><a href="play.html#clue-detective">Heritage Clues</a></li><li><a href="play.html#island-sprint">Island Groups</a></li><li><a href="play.html#odd-one-out">Odd One Out</a></li><li><a href="play.html#geo-facts">Records and Numbers</a></li><li><a href="play.html#true-false">True or False</a></li><li><a href="play.html#mixed-bag">Mixed Challenge</a></li><li><a href="play.html#daily-dare">Daily Challenge</a></li></ul></div></div>' +
      '<p class="small wrap">Entries are compiled from widely cited public references. For academic or official use, verify details against primary sources. Province names and regions reflect the administrative arrangement in force at the time of publication.</p>';
  }
})();
