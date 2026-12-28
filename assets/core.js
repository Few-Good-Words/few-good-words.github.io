(function () {
  "use strict";
  var KEY = "review-demo-v1";
  var defaults = {
    name: "Demo Cafe", type: "cafe", style: "own", plan: "growth", google: "", accepted: false,
    topics: ["coffee", "food", "service", "price", "wait", "seating"], custom: [], overdue: false, ref: "", events: {}, tapped: {}
  };
  function load() {
    try { return Object.assign({}, defaults, JSON.parse(localStorage.getItem(KEY) || "{}")); }
    catch (e) { return Object.assign({}, defaults); }
  }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private window */ } }
  function reset() { try { localStorage.removeItem(KEY); } catch (e) { /* private window */ } }
  function today(offset) {
    var d = new Date(); d.setDate(d.getDate() - (offset || 0));
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }
  function count(kind, topics) {
    var s = load(), d = today();
    s.events[d] = s.events[d] || { scan: 0, copy: 0, open: 0 };
    s.events[d][kind] = (s.events[d][kind] || 0) + 1;
    (topics || []).forEach(function (t) { s.tapped[t] = (s.tapped[t] || 0) + 1; });
    save(s);
  }
  /* Only Google's own review addresses are accepted, so a code can't be pointed anywhere else. */
  function googleLink(raw) {
    raw = (raw || "").trim();
    if (!raw) return "";
    if (/^ChIJ[\w-]{10,}$/.test(raw)) return "https://search.google.com/local/writereview?placeid=" + raw;
    try {
      var u = new URL(raw);
      if (u.protocol !== "https:" || u.username || u.port) return "";
      if (u.hostname === "g.page" && u.pathname.indexOf("/r/") === 0) return u.href;
      if (u.hostname === "search.google.com" && u.pathname === "/local/writereview") return u.href;
      if (u.hostname === "maps.app.goo.gl") return u.href;
    } catch (e) { /* not an address */ }
    return "";
  }
  /* A printed code carries a short form of the Google link, so it still works when the database doesn't answer. */
  function shortLink(url) {
    var u = googleLink(url), m;
    if ((m = u.match(/^https:\/\/g\.page\/r\/([\w-]+)/))) return "g" + m[1];
    if ((m = u.match(/[?&]placeid=([\w-]+)/))) return "p" + m[1];
    if ((m = u.match(/^https:\/\/maps\.app\.goo\.gl\/([\w-]+)/))) return "m" + m[1];
    return "";
  }
  function longLink(s) {
    var m = /^([gpm])([\w-]{6,80})$/.exec(s || ""); if (!m) return "";
    return m[1] === "g" ? "https://g.page/r/" + m[2] + "/review" : m[1] === "p" ? "https://search.google.com/local/writereview?placeid=" + m[2] : "https://maps.app.goo.gl/" + m[2];
  }
  function pageUrl(s, extra) {
    var q = new URLSearchParams({ t: s.type, n: s.name, s: s.style, p: s.plan, k: s.topics.join(".") });
    if (s.custom.length) q.set("x", s.custom.join("|"));
    if (googleLink(s.google)) q.set("g", s.google.trim());
    Object.keys(extra || {}).forEach(function (k) { q.set(k, extra[k]); });
    return new URL("review.html?" + q, location.href).href;
  }
  function qr(text) { var q = window.qrcode(0, "M"); q.addData(text, "Byte"); q.make(); return q; }
  function qrSvg(text) {
    var q = qr(text), n = q.getModuleCount(), m = 4, p = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) p += "M" + (c + m) + " " + (r + m) + "h1v1h-1z";
    var z = n + m * 2;
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + z + " " + z + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><path fill="#fff" d="M0 0h' + z + "v" + z + 'H0z"/><path fill="#241920" d="' + p + '"/></svg>';
  }
  function qrPng(text, size) {
    var q = qr(text), n = q.getModuleCount() + 8, k = Math.floor(size / n), c = document.createElement("canvas");
    c.width = c.height = n * k; var x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = "#241920";
    for (var r = 0; r < n - 8; r++) for (var i = 0; i < n - 8; i++) if (q.isDark(r, i)) x.fillRect((i + 4) * k, (r + 4) * k, k, k);
    return c;
  }
  function copy(text) {
    function old() {
      var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
      (document.querySelector("dialog[open]") || document.body).appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { /* blocked */ } t.remove(); return ok;
    }
    if (!navigator.clipboard) return Promise.resolve(old());
    return navigator.clipboard.writeText(text).then(function () { return true; }, old);
  }
  function rupees(n) { return "₹" + Math.round(n).toLocaleString("en-IN"); }
  window.App = { load: load, save: save, reset: reset, count: count, today: today, googleLink: googleLink, shortLink: shortLink, longLink: longLink, pageUrl: pageUrl, qrSvg: qrSvg, qrPng: qrPng, copy: copy, rupees: rupees };

  var ref = new URLSearchParams(location.search).get("ref");
  if (ref && /^[\w-]{2,20}$/.test(ref)) { var st = load(); st.ref = ref; save(st); }

  document.addEventListener("DOMContentLoaded", function () {
    var root = document.documentElement, t = document.querySelector("[data-theme-switch]");
    if (t) {
      var label = function () { t.setAttribute("aria-label", root.dataset.theme === "dark" ? "Use light mode" : "Use dark mode"); };
      label();
      t.addEventListener("click", function () {
        root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
        try { localStorage.setItem("theme", root.dataset.theme); } catch (e) { /* private window */ } label();
      });
    }
    var m = document.querySelector("[data-menu]"), nav = document.getElementById("nav");
    if (m) {
      var set = function (o) { nav.classList.toggle("open", o); m.setAttribute("aria-expanded", o); };
      m.addEventListener("click", function () { set(!nav.classList.contains("open")); });
      nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { set(false); m.focus(); } });
    }
    var bar = document.querySelector(".bar"), top = document.querySelector(".totop");
    if (bar) addEventListener("scroll", function () { bar.classList.toggle("slim", scrollY > 40); if (top) top.classList.toggle("show", scrollY > 900); }, { passive: true });
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("wait"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll(".reveal").forEach(function (el) { if (el.getBoundingClientRect().top > innerHeight) { el.classList.add("wait"); io.observe(el); } });
    }
  });
})();
