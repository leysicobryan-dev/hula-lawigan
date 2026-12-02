/* Hula-Lawigan shared logic: province list, question builder, storage, sound. */
(function () {
  var REGIONS = {
    ILO: "Ilocos Region", CAG: "Cagayan Valley", CEL: "Central Luzon", CAL: "CALABARZON",
    MIM: "MIMAROPA", BIC: "Bicol Region", CORD: "Cordillera Administrative Region",
    WV: "Western Visayas", NIR: "Negros Island Region", CV: "Central Visayas", EV: "Eastern Visayas",
    ZP: "Zamboanga Peninsula", NM: "Northern Mindanao", DAV: "Davao Region", SOC: "SOCCSKSARGEN",
    CRG: "Caraga", BAR: "BARMM (Bangsamoro)"
  };
  var GROUP_OF = {
    ILO: "Luzon", CAG: "Luzon", CEL: "Luzon", CAL: "Luzon", MIM: "Luzon", BIC: "Luzon", CORD: "Luzon",
    WV: "Visayas", NIR: "Visayas", CV: "Visayas", EV: "Visayas",
    ZP: "Mindanao", NM: "Mindanao", DAV: "Mindanao", SOC: "Mindanao", CRG: "Mindanao", BAR: "Mindanao"
  };

  function slugify(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  var P = window.PROVINCE_ROWS.map(function (r) {
    return { n: r[0], rk: r[1], r: REGIONS[r[1]], g: GROUP_OF[r[1]], c: r[2], k: r[3], f: r[4], slug: slugify(r[0]) };
  });

  function hashStr(s) {
    var h = 1779033703 ^ s.length;
    for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    return h >>> 0;
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rnd) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rnd() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function mask(text, name) {
    return text.replace(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"), "this province");
  }

  /* Distractors lean toward the same island group (harder) with a few from elsewhere. */
  function distractors(correct, keyFn, p, rnd, n) {
    var same = shuffle(P.filter(function (x) { return x !== p && x.g === p.g; }), rnd).slice(0, 9);
    var rest = shuffle(P.filter(function (x) { return x !== p && x.g !== p.g; }), rnd).slice(0, 4);
    var pool = shuffle(same.concat(rest), rnd);
    var seen = {}; seen[correct] = true;
    var out = [];
    for (var i = 0; i < pool.length && out.length < n; i++) {
      var v = keyFn(pool[i]);
      if (seen[v]) continue;
      seen[v] = true; out.push(v);
    }
    return out;
  }

  /* n provinces (as names, or another field) passing a filter, for options in "which of these" questions */
  function others(p, rnd, n, ok, field) {
    var pool = shuffle(P.filter(function (x) { return x !== p && ok(x); }), rnd), out = [], seen = {};
    for (var i = 0; i < pool.length && out.length < n; i++) {
      var v = field ? pool[i][field] : pool[i].n;
      if (seen[v]) continue; seen[v] = 1; out.push(v);
    }
    return out;
  }

  /* Official seals: images in seals/, listed in seals/manifest.json, named by province slug (bohol.png). */
  var seals = {};
  var sealsReady = null;
  function loadSeals() {
    if (sealsReady) return sealsReady;
    sealsReady = fetch("seals/manifest.json").then(function (r) { return r.ok ? r.json() : { files: [] }; })
      .catch(function () { return { files: [] }; })
      .then(function (m) {
        var known = {}; P.forEach(function (p) { known[p.slug] = 1; });
        (m.files || []).forEach(function (f) {
          var slug = String(f).replace(/\.[^.]+$/, "").toLowerCase();
          if (known[slug]) seals[slug] = "seals/" + f;
        });
        return Object.keys(seals).length;
      });
    return sealsReady;
  }

  /* General-knowledge bank: [prompt, answer, [three wrong answers], explanation, linked province name or ""] */
  var BANK = [
    ["Which province is the largest in the Philippines by land area?", "Palawan", ["Isabela", "Agusan del Sur", "Cagayan"], "Palawan is the largest province by area.", "Palawan"],
    ["Which province is the northernmost in the Philippines?", "Batanes", ["Cagayan", "Ilocos Norte", "Apayao"], "Batanes lies closer to Taiwan than to Manila.", "Batanes"],
    ["Which province is the southernmost in the Philippines?", "Tawi-Tawi", ["Sulu", "Basilan", "Davao Occidental"], "Tawi-Tawi lies closer to Borneo than to Manila.", "Tawi-Tawi"],
    ["The easternmost point of the Philippines, Pusan Point, is in which province?", "Davao Oriental", ["Eastern Samar", "Surigao del Sur", "Dinagat Islands"], "Pusan Point is in the town of Caraga, Davao Oriental.", "Davao Oriental"],
    ["Mount Apo, the highest peak in the Philippines, rises on the border of Cotabato and which other province?", "Davao del Sur", ["Bukidnon", "Sarangani", "Davao de Oro"], "Mount Apo stands 2,954 meters high.", "Davao del Sur"],
    ["Mount Pulag, the highest peak on Luzon, is shared by Benguet, Ifugao and which other province?", "Nueva Vizcaya", ["Abra", "Kalinga", "Pangasinan"], "Mount Pulag rises 2,922 meters above sea level.", "Benguet"],
    ["Which is the longest river in the Philippines?", "Cagayan River", ["Agusan River", "Pampanga River", "Mindanao River"], "The Cagayan River flows through the Cagayan Valley.", "Cagayan"],
    ["Which is the largest lake in the Philippines?", "Laguna de Bay", ["Lake Lanao", "Lake Taal", "Lake Mainit"], "Laguna de Bay lies between Laguna and Rizal. Lake Lanao is the second largest.", "Laguna"],
    ["How many provinces does the Philippines have?", "82", ["80", "81", "84"], "There are 82 provinces, counting the three most recently created.", ""],
    ["Which island group has the most provinces?", "Luzon", ["Visayas", "Mindanao"], "Luzon has 38 provinces, Mindanao 28 and the Visayas 16.", ""],
    ["Which island group has the fewest provinces?", "Visayas", ["Luzon", "Mindanao"], "The Visayas has 16 provinces.", ""],
    ["Which region has the most provinces?", "Central Luzon", ["Bicol Region", "Eastern Visayas", "Cordillera Administrative Region"], "Central Luzon has seven provinces. Several regions have six.", ""],
    ["Central Visayas is now made up of Cebu and which other province?", "Bohol", ["Leyte", "Negros Oriental", "Siquijor"], "Negros Oriental and Siquijor moved to the Negros Island Region.", "Bohol"],
    ["Which province was created in 2013?", "Davao Occidental", ["Dinagat Islands", "Zamboanga Sibugay", "Sarangani"], "Davao Occidental was carved out of Davao del Sur.", "Davao Occidental"],
    ["Which province was created in 2001 from Zamboanga del Sur?", "Zamboanga Sibugay", ["Davao Occidental", "Dinagat Islands", "Sarangani"], "Zamboanga Sibugay has its capital at Ipil.", "Zamboanga Sibugay"],
    ["Which province was divided into Norte and Sur in 2022?", "Maguindanao", ["Sulu", "Basilan", "Tawi-Tawi"], "It became Maguindanao del Norte and Maguindanao del Sur.", "Maguindanao del Sur"],
    ["Compostela Valley was renamed in 2019. What is it called now?", "Davao de Oro", ["Davao del Norte", "Davao Occidental", "Davao Oriental"], "Davao de Oro has its capital at Nabunturan.", "Davao de Oro"],
    ["Which province lost its status in a 2010 court ruling and regained it in 2011?", "Dinagat Islands", ["Sarangani", "Camiguin", "Guimaras"], "It was first created in 2006.", "Dinagat Islands"],
    ["Which of these provinces has no coastline?", "Benguet", ["Bohol", "Palawan", "Marinduque"], "Benguet is landlocked, high in the Cordillera.", "Benguet"],
    ["Which province is the southernmost on the island of Luzon?", "Sorsogon", ["Albay", "Quezon", "Camarines Sur"], "Sorsogon faces the Visayas across the San Bernardino Strait.", "Sorsogon"],
    ["How many major island groups are traditionally recognized in the Philippines?", "3", ["2", "4", "5"], "They are Luzon, the Visayas and Mindanao.", ""],
    ["Which province is home to the Banaue Rice Terraces?", "Ifugao", ["Benguet", "Kalinga", "Mountain Province"], "Banaue lies in Ifugao.", "Ifugao"],
    ["Which province is home to Mayon Volcano?", "Albay", ["Sorsogon", "Camarines Sur", "Catanduanes"], "Mayon rises above Legazpi in Albay.", "Albay"],
    ["Which province has the Chocolate Hills?", "Bohol", ["Cebu", "Leyte", "Siquijor"], "More than a thousand grassy hills turn brown in the dry season.", "Bohol"]
  ];

  function dupCapital(p) { return P.some(function (x) { return x !== p && x.c === p.c; }); }
  function rndInt(rnd, a, b) { return a + Math.floor(rnd() * (b - a + 1)); }

  /* type: | guess | island | seal */
  function makeQuestion(type, p, rnd) {
    var q = { type: type, prov: p };
    if (type === "capital") {
      q.kicker = "Capital";
      q.prompt = "What is the capital of " + p.n + "?";
      q.answer = p.c;
      q.options = shuffle([p.c].concat(distractors(p.c, function (x) { return x.c; }, p, rnd, 3)), rnd);
      q.explain = p.c + " is the capital of " + p.n + ", in " + p.r + ". " + p.f;
    } else if (type === "region") {
      q.kicker = "Region";
      q.prompt = "Which region is " + p.n + " in?";
      q.answer = p.r;
      var sameRegions = Object.keys(REGIONS).filter(function (k) { return GROUP_OF[k] === p.g && REGIONS[k] !== p.r; }).map(function (k) { return REGIONS[k]; });
      var otherRegions = Object.keys(REGIONS).filter(function (k) { return GROUP_OF[k] !== p.g; }).map(function (k) { return REGIONS[k]; });
      var d = shuffle(sameRegions, rnd).slice(0, 2).concat(shuffle(otherRegions, rnd).slice(0, 3)).slice(0, 3);
      q.options = shuffle([p.r].concat(d), rnd);
      q.explain = p.n + " is in " + p.r + " (" + p.g + "). " + p.f;
    } else if (type === "guess") {
      q.kicker = "Clue";
      q.prompt = mask(p.f, p.n);
      q.long = true;
      q.answer = p.n;
      q.options = shuffle([p.n].concat(distractors(p.n, function (x) { return x.n; }, p, rnd, 3)), rnd);
      q.explain = "It is " + p.n + ", capital " + p.c + ", in " + p.r + ". Known for: " + p.k + ".";
    } else if ((type === "capregion" || type === "capgroup") && dupCapital(p)) {
      return makeQuestion("capital", p, rnd);
    } else if (type === "capregion") {
      q.kicker = "Capital";
      q.prompt = p.c + " is the capital of a province in which region?";
      q.answer = p.r;
      var sr2 = Object.keys(REGIONS).filter(function (k) { return GROUP_OF[k] === p.g && REGIONS[k] !== p.r; }).map(function (k) { return REGIONS[k]; });
      var or2 = Object.keys(REGIONS).filter(function (k) { return GROUP_OF[k] !== p.g; }).map(function (k) { return REGIONS[k]; });
      q.options = shuffle([p.r].concat(shuffle(sr2, rnd).slice(0, 2).concat(shuffle(or2, rnd).slice(0, 3)).slice(0, 3)), rnd);
      q.explain = p.c + " is the capital of " + p.n + ", in " + p.r + ".";
    } else if (type === "capgroup") {
      q.kicker = "Capital";
      q.prompt = "In which island group is " + p.c + ", the capital of " + p.n + "?";
      q.answer = p.g;
      q.options = ["Luzon", "Visayas", "Mindanao"];
      q.explain = p.c + " is in " + p.g + " (" + p.r + ").";
    } else if (type === "capinreg") {
      q.kicker = "Capital";
      q.prompt = "Which of these cities or towns is a provincial capital in " + p.r + "?";
      q.answer = p.c;
      q.options = shuffle([p.c].concat(others(p, rnd, 3, function (x) { return x.r !== p.r && !P.some(function (y) { return y.r === p.r && y.c === x.c; }); }, "c")), rnd);
      q.explain = p.c + " is the capital of " + p.n + ", in " + p.r + ".";
    } else if (type === "samereg") {
      var mates2 = P.filter(function (x) { return x !== p && x.r === p.r; });
      if (!mates2.length) return makeQuestion("regprov", p, rnd);
      var mate = shuffle(mates2, rnd)[0];
      q.kicker = "Region";
      q.prompt = "Which of these provinces is in the same region as " + p.n + "?";
      q.answer = mate.n;
      q.options = shuffle([mate.n].concat(others(p, rnd, 3, function (x) { return x.r !== p.r; })), rnd);
      q.explain = mate.n + " and " + p.n + " are both in " + p.r + ".";
      q.prov = mate;
    } else if (type === "notgroup") {
      var off = shuffle(P.filter(function (x) { return x.g !== p.g; }), rnd)[0];
      q.kicker = "Island group";
      q.prompt = "Which of these provinces is NOT in " + p.g + "?";
      q.answer = off.n;
      q.options = shuffle([off.n].concat(others(p, rnd, 3, function (x) { return x.g === p.g; })), rnd);
      q.explain = off.n + " is in " + off.g + " (" + off.r + "), not " + p.g + ".";
      q.prov = off;
    } else if (type === "samename") {
      var same = P.filter(function (x) { return x.c.toLowerCase().indexOf(x.n.toLowerCase()) === 0; });
      var pick = shuffle(same, rnd)[0];
      q.kicker = "Capital";
      q.prompt = "Which province has a capital named after the province itself?";
      q.answer = pick.n;
      q.options = shuffle([pick.n].concat(shuffle(P.filter(function (x) { return same.indexOf(x) < 0; }), rnd).slice(0, 3).map(function (x) { return x.n; })), rnd);
      q.explain = pick.c + " is the capital of " + pick.n + ".";
      q.prov = pick;
    } else if (type === "knownreg") {
      var mates3 = P.filter(function (x) { return x !== p && x.r === p.r; });
      if (mates3.length < 3 || p.k.toLowerCase().indexOf(p.n.toLowerCase()) >= 0) return makeQuestion("known", p, rnd);
      q.kicker = "Heritage";
      q.prompt = "Which province in " + p.r + " is known for: " + p.k + "?";
      q.answer = p.n;
      q.options = shuffle([p.n].concat(shuffle(mates3, rnd).slice(0, 3).map(function (x) { return x.n; })), rnd);
      q.explain = p.n + " (capital " + p.c + "). " + p.f;
    } else if (type === "count") {
      q.kicker = "Numbers";
      var byGroup = rnd() < 0.3, label = byGroup ? p.g : p.r;
      var total = P.filter(function (x) { return (byGroup ? x.g : x.r) === label; }).length;
      q.prompt = "How many provinces are in " + (byGroup ? label : label) + "?";
      q.answer = String(total);
      var span = byGroup ? 6 : 2, set = {}; set[total] = 1;
      while (Object.keys(set).length < 4) { var v2 = Math.max(1, total + rndInt(rnd, -span, span)); set[v2] = 1; }
      q.options = shuffle(Object.keys(set), rnd);
      q.explain = label + " has " + total + " provinces.";
    } else if (type === "trivia") {
      var it = BANK[Math.floor(rnd() * BANK.length)];
      q.kicker = "Geography";
      q.prompt = it[0]; q.answer = it[1];
      q.options = shuffle([it[1]].concat(it[2]), rnd);
      q.explain = it[3];
      q.prov = P.filter(function (x) { return x.n === it[4]; })[0] || null;
      q.bankIndex = BANK.indexOf(it);
    } else if (type === "capprov") {
      if (dupCapital(p) || p.c.toLowerCase().indexOf(p.n.toLowerCase()) >= 0) return makeQuestion("capital", p, rnd);
      q.kicker = "Capital";
      q.prompt = p.c + " is the capital of which province?";
      q.answer = p.n;
      q.options = shuffle([p.n].concat(distractors(p.n, function (x) { return x.n; }, p, rnd, 3)), rnd);
      q.explain = p.c + " is the capital of " + p.n + ", in " + p.r + ". " + p.f;
    } else if (type === "regprov") {
      q.kicker = "Region";
      q.prompt = "Which of these provinces is in " + p.r + "?";
      q.answer = p.n;
      q.options = shuffle([p.n].concat(others(p, rnd, 3, function (x) { return x.r !== p.r; })), rnd);
      q.explain = p.n + " is in " + p.r + " (" + p.g + "). " + p.f;
    } else if (type === "notin") {
      var mates = P.filter(function (x) { return x !== p && x.r === p.r; });
      if (mates.length < 3) return makeQuestion("regprov", p, rnd);
      var wrongR = P.filter(function (x) { return x.r !== p.r; });
      var odd = shuffle(wrongR, rnd)[0];
      q.kicker = "Region";
      q.prompt = "Which of these provinces is NOT in " + p.r + "?";
      q.answer = odd.n;
      q.options = shuffle([odd.n].concat(shuffle(mates, rnd).slice(0, 3).map(function (x) { return x.n; })), rnd);
      q.explain = odd.n + " is in " + odd.r + ", not " + p.r + ". " + odd.f;
    } else if (type === "group") {
      q.kicker = "Island group";
      q.prompt = "Which of these provinces is in " + p.g + "?";
      q.answer = p.n;
      q.options = shuffle([p.n].concat(others(p, rnd, 3, function (x) { return x.g !== p.g; })), rnd);
      q.explain = p.n + " is in " + p.g + " (" + p.r + "). " + p.f;
    } else if (type === "known") {
      if (p.k.toLowerCase().indexOf(p.n.toLowerCase()) >= 0) return makeQuestion("guess", p, rnd);
      q.kicker = "Heritage";
      q.prompt = "Which province is known for: " + p.k + "?";
      q.answer = p.n;
      q.options = shuffle([p.n].concat(distractors(p.n, function (x) { return x.n; }, p, rnd, 3)), rnd);
      q.explain = p.n + " (capital " + p.c + ", " + p.r + "). " + p.f;
    } else if (type === "descr") {
      q.kicker = "Heritage";
      q.prompt = "Which description fits " + p.n + "?";
      q.long = true;
      q.answer = p.f;
      q.options = shuffle([p.f].concat(others(p, rnd, 3, function () { return true; }, "f")), rnd);
      q.explain = p.n + ", capital " + p.c + ", in " + p.r + ". Known for: " + p.k + ".";
    } else if (type === "tf") {
      var real = rnd() < 0.5, other = shuffle(P.filter(function (x) { return x !== p && x.c !== p.c; }), rnd)[0];
      var useCap = rnd() < 0.6;
      q.kicker = "True or false";
      if (useCap) {
        q.prompt = "True or false: " + p.c + " is the capital of " + (real ? p.n : other.n) + ".";
        q.explain = p.c + " is the capital of " + p.n + (real ? "." : ", not " + other.n + ".");
      } else {
        q.prompt = "True or false: " + p.n + " is in " + (real ? p.r : other.r) + ".";
        q.explain = p.n + " is in " + p.r + (real || other.r === p.r ? "." : ", not " + other.r + ".");
        if (!real && other.r === p.r) real = true;
      }
      q.answer = real ? "True" : "False";
      q.options = ["True", "False"];
    } else if (type === "seal") {
      q.kicker = "Picture";
      q.seal = seals[p.slug] || "";
      var v = rnd(), g1 = "Island group: " + p.g + ". Region: " + p.r + ".", g2 = "Clue: " + mask(p.f, p.n);
      if (v < 0.62) {
        q.prompt = "Which province is shown in this circle?";
        q.hints = [g1, g2, "Capital city: " + p.c + "."];
        q.answer = p.n;
        q.options = shuffle([p.n].concat(distractors(p.n, function (x) { return x.n; }, p, rnd, 3)), rnd);
      } else if (v < 0.81) {
        q.prompt = "The province in this circle has which capital?";
        q.hints = [g1, g2, "The province's name begins with \"" + p.n.charAt(0) + "\"."];
        q.answer = p.c;
        q.options = shuffle([p.c].concat(distractors(p.c, function (x) { return x.c; }, p, rnd, 3)), rnd);
      } else {
        q.prompt = "Which region is the province in this circle part of?";
        q.hints = ["Island group: " + p.g + ".", g2, "The province's name begins with \"" + p.n.charAt(0) + "\"."];
        q.answer = p.r;
        var sr = Object.keys(REGIONS).filter(function (k) { return GROUP_OF[k] === p.g && REGIONS[k] !== p.r; }).map(function (k) { return REGIONS[k]; });
        var or = Object.keys(REGIONS).filter(function (k) { return GROUP_OF[k] !== p.g; }).map(function (k) { return REGIONS[k]; });
        q.options = shuffle([p.r].concat(shuffle(sr, rnd).slice(0, 2).concat(shuffle(or, rnd).slice(0, 3)).slice(0, 3)), rnd);
      }
      q.explain = "That is " + p.n + ", capital " + p.c + ", in " + p.r + ". Known for: " + p.k + ".";
    } else {
      q.kicker = "Island group";
      q.prompt = p.n;
      q.answer = p.g;
      q.options = ["Luzon", "Visayas", "Mindanao"];
      q.explain = p.n + " is in " + p.g + " (" + p.r + ").";
    }
    return q;
  }

  /* Flat placeholder (no gradients, so it survives display:none parents). */
  function placeholderSVG() {
    return '<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<rect width="120" height="120" fill="#e3e9f3"/><circle cx="84" cy="40" r="11" fill="#e5c36e"/>' +
      '<path d="M0 88 L30 56 L52 78 L76 52 L120 92 V120 H0Z" fill="#b9c6de"/>' +
      '<path d="M0 104 L36 76 L62 98 L90 78 L120 100 V120 H0Z" fill="#9aabc9"/></svg>';
  }

  var store = {
    get: function (k, d) { try { var v = window.localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  };

  var sound = {
    on: store.get("hl-sound", "1") === "1",
    ctx: null,
    tone: function (freq, dur, type, when, vol) {
      if (!this.on) return;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = this.ctx || new AC();
        var c = this.ctx, o = c.createOscillator(), g = c.createGain();
        var t = c.currentTime + (when || 0), v = vol || 0.07;
        o.type = type || "sine"; o.frequency.value = freq;
        o.connect(g); g.connect(c.destination);
        g.gain.setValueAtTime(v, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.start(t); o.stop(t + dur);
      } catch (e) { /* audio refused */ }
    },
    good: function () { this.tone(660, 0.12, "triangle", 0); this.tone(880, 0.2, "triangle", 0.1); },
    bad: function () { this.tone(170, 0.3, "sawtooth", 0, 0.045); },
    toggle: function () { this.on = !this.on; store.set("hl-sound", this.on ? "1" : "0"); return this.on; }
  };

  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }

  window.HL = {
    P: P, REGIONS: REGIONS, GROUP_OF: GROUP_OF, slugify: slugify, hashStr: hashStr, mulberry32: mulberry32,
    shuffle: shuffle, mask: mask, seals: seals, loadSeals: loadSeals, placeholder: placeholderSVG, makeQuestion: makeQuestion, store: store, sound: sound, todayStr: todayStr
  };
})();
