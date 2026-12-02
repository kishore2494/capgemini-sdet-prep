(function () {
  "use strict";

  /* ---------- tiny storage helpers (never throw) ---------- */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  window.prepStore = store;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- theme ---------- */
  var root = document.documentElement;
  var savedTheme = store.get("prep-theme", null);
  if (savedTheme) root.setAttribute("data-theme", savedTheme);
  function currentTheme() {
    var t = root.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function paintThemeBtn() {
    $$(".theme-btn").forEach(function (b) { b.textContent = currentTheme() === "dark" ? "☀ Light mode" : "☾ Dark mode"; });
  }
  $$(".theme-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var next = currentTheme() === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      store.set("prep-theme", next);
      paintThemeBtn();
    });
  });
  paintThemeBtn();

  /* ---------- code blocks: label, copy, tabs ---------- */
  var LANG = {
    java: "Java", typescript: "TypeScript", ts: "TypeScript", javascript: "JavaScript", js: "JavaScript",
    yaml: "YAML", bash: "Shell", json: "JSON", xml: "XML", gherkin: "Gherkin", groovy: "Jenkinsfile",
    graphql: "GraphQL", docker: "Dockerfile", properties: "properties", none: "Text", text: "Text"
  };
  $$("pre.code[data-lang]").forEach(function (pre) {
    var lang = pre.getAttribute("data-lang") || "";
    var bar = document.createElement("div");
    bar.className = "lang";
    var name = document.createElement("span");
    name.textContent = LANG[lang] || lang;
    var btn = document.createElement("button");
    btn.className = "copy-btn"; btn.type = "button"; btn.textContent = "Copy";
    btn.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      var text = pre.querySelector("code").innerText;
      var done = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1400); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
      } else { fallbackCopy(text); done(); }
    });
    bar.appendChild(name); bar.appendChild(btn);
    pre.insertBefore(bar, pre.firstChild);
  });
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
  }
  $$(".codetabs").forEach(function (box) {
    var pres = $$("pre.code", box);
    if (pres.length < 2) return;
    var bar = document.createElement("div");
    bar.className = "tabbar";
    pres.forEach(function (pre, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = pre.getAttribute("data-label") || LANG[pre.getAttribute("data-lang")] || pre.getAttribute("data-lang");
      if (i === 0) b.className = "on"; else pre.classList.add("hide");
      b.addEventListener("click", function () {
        $$("button", bar).forEach(function (x) { x.classList.remove("on"); });
        pres.forEach(function (p) { p.classList.add("hide"); });
        b.classList.add("on"); pre.classList.remove("hide");
      });
      bar.appendChild(b);
    });
    box.insertBefore(bar, box.firstChild);
  });

  /* ---------- Q&A cards: ids, numbering, "known" tracking ---------- */
  var known = store.get("prep-known", {});
  var sections = $$("section.sec");
  sections.forEach(function (sec) {
    var n = 0;
    $$(".qa", sec).forEach(function (qa) {
      n += 1;
      var id = sec.id + "-" + n;
      qa.id = qa.id || id;
      qa.setAttribute("data-key", id);
      var sum = qa.querySelector("summary");
      var tick = document.createElement("span");
      tick.className = "tick"; tick.setAttribute("aria-hidden", "true");
      sum.insertBefore(tick, sum.firstChild);
      var a = qa.querySelector(".a");
      if (a) {
        var foot = document.createElement("div");
        foot.className = "a-foot";
        var btn = document.createElement("button");
        btn.type = "button"; btn.className = "known-btn";
        foot.appendChild(btn);
        a.appendChild(foot);
        btn.addEventListener("click", function () {
          if (known[id]) delete known[id]; else known[id] = 1;
          store.set("prep-known", known);
          paintCard(qa);
          paintProgress();
        });
      }
      paintCard(qa);
    });
  });
  function paintCard(qa) {
    var k = !!known[qa.getAttribute("data-key")];
    qa.classList.toggle("known", k);
    var b = qa.querySelector(".known-btn");
    if (b) b.textContent = k ? "✓ I know this" : "Mark as known";
  }
  function paintProgress() {
    var all = 0, done = 0;
    sections.forEach(function (sec) {
      var cards = $$(".qa", sec);
      if (!cards.length) return;
      var d = cards.filter(function (c) { return known[c.getAttribute("data-key")]; }).length;
      all += cards.length; done += d;
      var cnt = $('.nav a[href="#' + sec.id + '"] .cnt');
      if (cnt) { cnt.textContent = d + "/" + cards.length; cnt.classList.toggle("full", d === cards.length); }
    });
    var pct = all ? Math.round((done / all) * 100) : 0;
    $$(".overall-bar").forEach(function (i) { i.style.width = pct + "%"; });
    $$(".overall-num").forEach(function (el) { el.textContent = done + " / " + all + " (" + pct + "%)"; });
    $$(".tb-prog").forEach(function (el) { el.textContent = pct + "%"; });
  }
  paintProgress();

  /* open/close all + reset per section */
  $$("[data-open-all]").forEach(function (b) {
    b.addEventListener("click", function () { $$(".qa", b.closest("section")).forEach(function (q) { q.open = true; }); });
  });
  $$("[data-close-all]").forEach(function (b) {
    b.addEventListener("click", function () { $$(".qa", b.closest("section")).forEach(function (q) { q.open = false; }); });
  });
  $$("[data-reset-known]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!confirm("Clear all 'known' marks on every section?")) return;
      known = {}; store.set("prep-known", known);
      $$(".qa").forEach(paintCard); paintProgress();
    });
  });

  /* ---------- study plan checklist ---------- */
  var planState = store.get("prep-plan", {});
  $$(".check input[type=checkbox]").forEach(function (cb, i) {
    var key = cb.getAttribute("data-k") || ("p" + i);
    cb.checked = !!planState[key];
    cb.addEventListener("change", function () {
      if (cb.checked) planState[key] = 1; else delete planState[key];
      store.set("prep-plan", planState);
    });
  });

  /* ---------- search ---------- */
  var index = $$(".qa").map(function (qa) {
    var sec = qa.closest("section");
    var q = qa.querySelector("summary .q");
    return {
      el: qa,
      title: q ? q.textContent.trim() : qa.querySelector("summary").textContent.trim(),
      sec: sec ? (sec.getAttribute("data-short") || sec.id) : "",
      text: qa.textContent.toLowerCase()
    };
  });
  $$(".search input").forEach(function (input) {
    var box = input.parentNode.querySelector(".results");
    function close() { box.classList.remove("open"); box.innerHTML = ""; }
    input.addEventListener("input", function () {
      var v = input.value.trim().toLowerCase();
      if (v.length < 2) { close(); return; }
      var words = v.split(/\s+/);
      var hits = index.filter(function (it) {
        return words.every(function (w) { return it.text.indexOf(w) !== -1; });
      }).sort(function (a, b) {
        var at = a.title.toLowerCase().indexOf(words[0]) !== -1 ? 0 : 1;
        var bt = b.title.toLowerCase().indexOf(words[0]) !== -1 ? 0 : 1;
        return at - bt;
      }).slice(0, 14);
      box.innerHTML = "";
      if (!hits.length) {
        var none = document.createElement("div"); none.className = "none"; none.textContent = "No matches. Try a shorter word.";
        box.appendChild(none);
      }
      hits.forEach(function (it) {
        var b = document.createElement("button"); b.type = "button";
        b.textContent = it.title;
        var s = document.createElement("small"); s.textContent = it.sec; b.appendChild(s);
        b.addEventListener("click", function () {
          close(); input.value = "";
          document.body.classList.remove("drawer");
          it.el.open = true;
          it.el.scrollIntoView({ behavior: "smooth", block: "start" });
          it.el.classList.remove("flash"); void it.el.offsetWidth; it.el.classList.add("flash");
        });
        box.appendChild(b);
      });
      box.classList.add("open");
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); input.blur(); }
      if (e.key === "Enter") { var f = box.querySelector("button"); if (f) f.click(); }
    });
    document.addEventListener("click", function (e) { if (!input.parentNode.contains(e.target)) close(); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
      var i = $(".search input"); if (i) { e.preventDefault(); if (window.innerWidth <= 900) document.body.classList.add("drawer"); i.focus(); }
    }
  });

  /* ---------- scrollspy ---------- */
  var links = $$(".nav a");
  var tbTitle = $(".tb-title");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (l) { l.classList.toggle("active", l.getAttribute("href") === "#" + en.target.id); });
        if (tbTitle) tbTitle.textContent = en.target.getAttribute("data-short") || "";
      });
    }, { rootMargin: "-20% 0px -70% 0px" });
    sections.forEach(function (s) { io.observe(s); });
  }

  /* ---------- drawer (mobile) ---------- */
  $$("[data-drawer]").forEach(function (b) { b.addEventListener("click", function () { document.body.classList.toggle("drawer"); }); });
  $$(".scrim").forEach(function (s) { s.addEventListener("click", function () { document.body.classList.remove("drawer"); }); });
  links.forEach(function (l) { l.addEventListener("click", function () { document.body.classList.remove("drawer"); }); });

  /* ---------- back to top ---------- */
  var bt = $(".back-top");
  if (bt) {
    window.addEventListener("scroll", function () { bt.classList.toggle("show", window.scrollY > 900); }, { passive: true });
    bt.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  /* ---------- countdown to the interview ---------- */
  var cd = $(".countdown");
  if (cd) {
    var target = new Date(cd.getAttribute("data-target")).getTime();
    var tick = function () {
      var ms = target - Date.now();
      if (isNaN(target)) return;
      if (ms <= 0) {
        cd.innerHTML = '<div class="cd-note">It\'s interview day. Read the cheat sheet once, then stop studying. You\'ve got this.</div>';
        return;
      }
      var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
      var set = function (k, v) { var el = cd.querySelector('[data-cd="' + k + '"]'); if (el) el.textContent = v; };
      set("d", d); set("h", h); set("m", m);
    };
    tick(); setInterval(tick, 30000);
  }

  /* open card from hash */
  function openFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var el = document.getElementById(id);
    if (el && el.classList.contains("qa")) { el.open = true; }
  }
  window.addEventListener("hashchange", openFromHash);
  openFromHash();
})();
