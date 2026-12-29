document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, s = App.load(), topics, custom, timer;
  var SAMPLE = [14, 11, 17, 21, 26, 31, 12, 15, 13, 19, 22, 28, 33, 9], TAPS = [61, 48, 44, 27, 22, 15, 9, 6];
  function toast(t) { $("toast").textContent = t; $("toast").classList.add("show"); clearTimeout(timer); timer = setTimeout(function () { $("toast").classList.remove("show"); }, 2600); }
  function title(k) { return TOPICS[k] ? TOPICS[k][0] : s.custom[+k.slice(3)] || "Own topic"; }
  function overview() {
    s = App.load(); $("hello").textContent = s.name; $("late").hidden = !s.overdue;
    var days = SAMPLE.map(function (n, i) { var e = s.events[App.today(13 - i)] || {}; return { d: App.today(13 - i), scan: n + (e.scan || 0), copy: Math.round(n * .46) + (e.copy || 0), open: Math.round(n * .41) + (e.open || 0) }; });
    var sum = function (k) { return days.reduce(function (a, x) { return a + x[k]; }, 0); };
    $("n1").textContent = sum("scan"); $("n2").textContent = sum("copy"); $("n3").textContent = sum("open");
    var max = Math.max.apply(null, days.map(function (x) { return x.scan; }));
    var nice = function (d) { return new Date(d + "T12:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }); };
    $("from").textContent = nice(days[0].d); $("tip").textContent = "";
    $("chart").replaceChildren.apply($("chart"), days.map(function (x) {
      var b = document.createElement("button"), i = document.createElement("i"), t = nice(x.d) + ": " + x.scan + " scans"; b.type = "button"; b.setAttribute("aria-label", t); i.style.height = x.scan / max * 100 + "%";
      b.onmouseenter = b.onfocus = function () { $("tip").textContent = t; }; b.append(i); return b;
    }));
    $("busy").replaceChildren(Stats.busy(Stats.sample(14).hours));
    var rows = s.topics.map(function (k, i) { return [title(k), (TAPS[i] || 3) + (s.tapped[k] || 0)]; }).concat(s.custom.map(function (c, i) { return [c, s.tapped["own" + i] || 0]; })).sort(function (a, b) { return b[1] - a[1]; });
    var top = rows.length ? Math.max(1, rows[0][1]) : 1;
    $("ranks").replaceChildren.apply($("ranks"), rows.map(function (r) { var li = document.createElement("li"), a = document.createElement("b"), m = document.createElement("div"), sp = document.createElement("span"), e = document.createElement("em"); a.textContent = r[0]; sp.style.cssText = "display:block;width:" + r[1] / top * 100 + "%"; m.append(sp); e.textContent = r[1]; li.append(a, m, e); return li; }));
  }
  var styleNow = function () { return document.querySelector("[name=style]:checked").value; };
  function draft() { return Object.assign({}, s, { name: $("f-name").value.trim() || "Your business", type: $("f-type").value, google: $("f-google").value, style: styleNow(), topics: topics, custom: custom }); }
  function preview() { $("frame").src = App.pageUrl(draft(), { preview: 1 }); }
  function chips() {
    var plan = PLANS[s.plan], used = topics.length + custom.length; $("limit").textContent = used + " of " + plan.topics + " used";
    $("customrow").hidden = !plan.custom;
    var list = TYPES[$("f-type").value].topics.concat(topics.filter(function (k) { return TYPES[$("f-type").value].topics.indexOf(k) < 0; }));
    var make = function (text, on, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "tap"; b.textContent = text; b.setAttribute("aria-pressed", on); b.onclick = fn; return b; };
    $("f-topics").replaceChildren.apply($("f-topics"), list.map(function (k) {
      return make(TOPICS[k][0], topics.indexOf(k) > -1, function () {
        var i = topics.indexOf(k), at = list.indexOf(k); $("e-topics").hidden = true;
        if (i > -1) topics.splice(i, 1); else if (topics.length + custom.length >= plan.topics) { warn("The " + plan.label + " plan has " + plan.topics + " topics. Switch one off first or choose a larger plan."); return; } else topics.push(k);
        chips(); preview(); if ($("f-topics").children[at]) $("f-topics").children[at].focus();
      });
    }).concat(custom.map(function (c, i) { return make(c, true, function () { custom.splice(i, 1); chips(); preview(); }); })));
  }
  function warn(t) { $("e-topics").textContent = t; $("e-topics").hidden = false; }
  function form() {
    s = App.load(); topics = s.topics.slice(); custom = s.custom.slice(); var plan = PLANS[s.plan];
    $("f-name").value = s.name; $("f-google").value = s.google; $("f-accept").checked = s.accepted; $("e-google").hidden = $("e-accept").hidden = $("e-topics").hidden = true;
    $("f-type").replaceChildren.apply($("f-type"), Object.keys(TYPES).map(function (k) { return new Option(TYPES[k].label, k, false, k === s.type); }));
    document.querySelector("[name=style][value=" + (plan.draft ? s.style : "own") + "]").checked = true;
    document.querySelector("[name=style][value=draft]").disabled = !plan.draft; $("c-draft").classList.toggle("off", !plan.draft);
    $("draftinfo").textContent = plan.draft ? "Customers tap short choices and the review appears. Quicker, with a higher risk to your Google profile." : "Included from the Growth plan.";
    $("risk").hidden = styleNow() !== "draft"; chips(); preview();
  }
  document.querySelectorAll("[name=style]").forEach(function (r) { r.onchange = function () { $("risk").hidden = styleNow() !== "draft"; preview(); }; });
  $("f-type").onchange = function () { topics = TYPES[this.value].topics.slice(0, Math.min(6, PLANS[s.plan].topics - custom.length)); if (/^Demo (Cafe|Salon|Shop|Restaurant|Hotel|Garage|Gym)$/.test($("f-name").value)) $("f-name").value = TYPES[this.value].name; $("e-topics").hidden = true; chips(); preview(); };
  $("f-name").onchange = preview;
  $("addcustom").onclick = function () {
    var v = $("f-custom").value.replace(/[|]/g, " ").trim(), plan = PLANS[s.plan]; if (!v) return warn("Type a topic first.");
    if (custom.length >= plan.custom || topics.length + custom.length >= plan.topics) return warn("You have used all the topics in this plan.");
    custom.push(v); $("f-custom").value = ""; $("e-topics").hidden = true; chips(); preview();
  };
  $("form").onsubmit = function (e) {
    e.preventDefault(); var d = draft(), badLink = d.google.trim() && !App.googleLink(d.google), badStyle = d.style === "draft" && !$("f-accept").checked;
    $("e-google").hidden = !badLink; $("e-accept").hidden = !badStyle;
    if (!topics.length && !custom.length) return warn("Choose at least one topic.");
    if (badLink) return $("f-google").focus(); if (badStyle) return $("f-accept").focus();
    d.accepted = $("f-accept").checked; d.google = d.google.trim(); App.save(d); s = d; toast("Changes saved");
  };
  function code() {
    s = App.load(); var url = App.pageUrl(s); $("qr").innerHTML = App.qrSvg(url); $("openpage").href = App.pageUrl(s, { mine: 1 });
    var sheet = $("sheet"); if (!sheet) { sheet = document.createElement("div"); sheet.id = "sheet"; document.body.append(sheet); }
    sheet.innerHTML = "<strong></strong>" + App.qrSvg(url) + "<p>Scan to leave a Google review</p>"; sheet.firstChild.textContent = "How was your visit to " + s.name + "?";
    var file = s.name.replace(/[^\w]+/g, "-").toLowerCase() + "-qr";
    var give = function (blob, n) { var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = n; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000); };
    $("print").onclick = function () { window.print(); };
    $("png").onclick = function () { App.qrPng(url, 1200).toBlob(function (b) { give(b, file + ".png"); }); };
    $("svg").onclick = function () { give(new Blob([App.qrSvg(url)], { type: "image/svg+xml" }), file + ".svg"); };
    $("copylink").onclick = function () { App.copy(url).then(function (ok) { toast(ok ? "Link copied" : "Copying was blocked"); }); };
  }
  function plans() {
    s = App.load(); $("overdue").checked = s.overdue; $("lapsed").href = App.pageUrl(s, { lapsed: 1 }); $("refline").hidden = !s.ref; $("refline").textContent = "Referred by partner " + s.ref + ". They would earn 20% of this subscription.";
    $("plans").replaceChildren.apply($("plans"), Object.keys(PLANS).map(function (k) {
      var p = PLANS[k], l = document.createElement("label"), i = document.createElement("input"), sp = document.createElement("span"), b = document.createElement("b"), d = document.createElement("span");
      l.className = "check choice"; i.type = "radio"; i.name = "plan"; i.checked = s.plan === k; b.textContent = p.label + ", " + App.rupees(p.price) + " a month";
      d.textContent = p.topics + " topics, " + (p.draft ? "both review styles" : "own words only") + ", " + (p.langs.length > 1 ? "English and Hindi" : "English") + ", " + p.places + (p.places > 1 ? " locations" : " location");
      i.onchange = function () { s = App.load(); s.plan = k; s.custom = s.custom.slice(0, p.custom); s.topics = s.topics.slice(0, p.topics - s.custom.length); if (!p.draft) s.style = "own"; App.save(s); toast("Plan changed to " + p.label + ". No payment taken."); };
      sp.append(b, d); l.append(i, sp); return l;
    }));
  }
  $("overdue").onchange = function () { s = App.load(); s.overdue = this.checked; App.save(s); toast(s.overdue ? "Shown as overdue" : "Shown as paid"); };
  $("reset").onclick = function () { App.reset(); toast("Demo changes cleared"); plans(); };
  var draw = { overview: overview, page: form, code: code, plan: plans };
  function route(focus) {
    var v = draw[location.hash.slice(1)] ? location.hash.slice(1) : "overview";
    document.querySelectorAll("[data-view]").forEach(function (x) { x.hidden = x.dataset.view !== v; });
    document.querySelectorAll(".side a").forEach(function (a) { if (a.hash === "#" + v) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    draw[v](); scrollTo(0, 0); if (focus) document.querySelector("[data-view=" + v + "] h1").focus({ preventScroll: true });
  }
  function enter() { $("gate").hidden = true; $("app").hidden = false; route(); }
  $("enter").onclick = function () { try { sessionStorage.setItem("in", "1"); } catch (e) { /* private window */ } enter(); };
  addEventListener("hashchange", function () { if (!$("app").hidden) route(true); });
  addEventListener("storage", function () { if (!$("app").hidden && !document.querySelector("[data-view=overview]").hidden) overview(); });
  var inside = false; try { inside = sessionStorage.getItem("in") === "1"; } catch (e) { /* private window */ } if (inside) enter();
});
