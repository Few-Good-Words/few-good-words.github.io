/* Draws a shop's figures. Used by the shop account, the demo dashboard and the setup screen. */
(function () {
  "use strict";
  var DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function hour(h) { return (h % 12 || 12) + (h < 12 ? " am" : " pm"); }
  function span(h) { var n = (h + 1) % 24; return (h < 12) === (n < 12) ? (h % 12 || 12) + " to " + hour(n) : hour(h) + " to " + hour(n); }
  function nice(d) { return new Date(d + "T12:00").toLocaleDateString("en-IN", { day: "numeric", month: "short" }); }
  function title(k) { return window.TOPICS[k] ? window.TOPICS[k][0] : k; }
  /* list: [label, number, short label or empty]. Every bar is a button, so a tap or the keyboard shows its number. */
  function bars(head, list, unit, low) {
    var top = Math.max.apply(null, list.map(function (x) { return x[1]; })), box = el("div"), chart = el("div", null, "chart"), foot = el("div", null, "ticks"), tip = el("p", "\u00a0", "charttip"); tip.setAttribute("aria-live", "polite");
    if (low) chart.classList.add("low");
    list.forEach(function (x) {
      var b = el("button"), i = el("i"), t = x[0] + ": " + x[1] + " " + (x[1] === 1 ? unit : unit === "visit to Google" ? "visits to Google" : unit + "s"); b.type = "button"; b.setAttribute("aria-label", t); i.style.height = top ? 100 * x[1] / top + "%" : 0;
      b.onmouseenter = b.onfocus = b.onclick = function () { tip.textContent = t; }; b.append(i); chart.append(b); foot.append(el("span", x[2]));
    });
    box.append(el("h3", head), tip, chart, foot); return box;
  }
  function busy(hours) {
    var h = Array(24).fill(0), d = Array(7).fill(0), n = 0, box = el("div", null, "stack busy"); hours.forEach(function (x) { h[x.hour] += x.n; d[x.dow - 1] += x.n; n += x.n; });
    var best = h.indexOf(Math.max.apply(null, h)), day = d.indexOf(Math.max.apply(null, d));
    box.append(el("h2", "Busiest review times"), el("p", n < 10 ? "There will be a busiest time here after 10 visits to Google. So far: " + n + "." : "The busiest hour is " + span(best) + " and the busiest day is " + DAYS[day] + ". This counts visits to Google.", "lead"));
    if (n) { var two = el("div", null, "twocharts"); two.append(bars("By hour", h.map(function (v, i) { return [span(i), v, i % 6 ? "" : hour(i)]; }), "visit to Google", true), bars("By day", d.map(function (v, i) { return [DAYS[i], v, DAYS[i].slice(0, 3)]; }), "visit to Google", true)); box.append(two); }
    return box;
  }
  function topics(list) {
    var box = el("div", null, "stack wide"), top = list.length ? list[0].n : 1, split = list.some(function (x) { return x.bad != null; }), ul = el("ul", null, "ranks"); box.append(el("h2", "What customers mention"));
    if (!list.length) { box.append(el("p", "Nothing yet. Topics appear once customers finish a review.", "muted")); return box; }
    list.forEach(function (x) { var li = el("li"), m = el("div"), s = el("span"); s.style.cssText = "display:block;width:" + 100 * x.n / top + "%"; m.append(s); li.append(el("b", title(x.topic)), m, el("em", x.n)); if (x.bad) { m.append(el("small", x.bad + " said it could be better")); } ul.append(li); });
    box.append(ul); if (!split) box.append(el("p", "Good and bad totals appear after 10 finished reviews, so no single customer can be picked out.", "muted")); return box;
  }
  function activity(list) {
    var box = el("div", null, "stack wide"), scroll = el("div", null, "scroll"), t = el("table"), hd = el("thead"), tr = el("tr"), b = el("tbody"); box.append(el("h2", "Latest activity"));
    if (!list.length) { box.append(el("p", "Nothing yet. Scan the code once to see it work.", "muted")); return box; }
    ["Time", "What happened", "Topics"].forEach(function (x) { var c = el("th", x); c.scope = "col"; tr.append(c); }); hd.append(tr);
    list.forEach(function (x) {
      var r = el("tr"), what = x.direct ? "Went to Google to give stars" : x.google ? "Wrote a review and opened Google" : x.wrote ? "Wrote a review" : "Opened the page";
      r.append(el("td", new Date(x.at).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })), el("td", what), el("td", x.topics.map(title).join(", "))); b.append(r);
    });
    t.append(hd, b); scroll.append(t); box.append(scroll, el("p", "Shows the latest 50 visits. Google doesn't tell us whether somebody pressed Post.", "muted")); return box;
  }
  function took(s) { return s == null ? "None yet" : s < 90 ? s + " s" : Math.round(s / 60) + " min"; }
  function all(box, d, span) {
    var nums = el("div", null, "nums four"), by = {}, list = []; [[d.scans, "scans"], [d.finished, "reviews written"], [d.google, "went on to Google"], [took(d.seconds), "typical time from scan to Google"]].forEach(function (x) { var c = el("div"); c.append(el("b", x[0]), document.createTextNode(x[1])); nums.append(c); });
    d.days.forEach(function (x) { by[x.day] = x.scans; }); for (var i = span - 1; i >= 0; i--) { var day = window.App.today(i); list.push([nice(day), by[day] || 0, i === span - 1 ? nice(day) : i === 0 ? "Today" : ""]); }
    var days = bars("Scans per day", list, "scan"); box.replaceChildren(nums, days, busy(d.hours), topics(d.topics), activity(d.recent));
  }
  /* Invented figures for the demo and the sample account. */
  function sample(span) {
    var hours = [], days = [], recent = [], total = 0, went = 0, SHAPE = [0, 0, 0, 0, 0, 0, 0, 1, 3, 5, 6, 5, 7, 6, 3, 3, 5, 8, 11, 12, 9, 5, 2, 0], WEEK = [6, 6, 7, 7, 10, 14, 13];
    for (var d = 0; d < 7; d++) for (var h = 0; h < 24; h++) { var n = Math.round(SHAPE[h] * WEEK[d] / 20 * span / 28); if (n) { hours.push({ dow: d + 1, hour: h, n: n }); went += n; } }
    for (var i = span - 1; i >= 0; i--) { var w = (new Date(window.App.today(i) + "T12:00").getDay() + 6) % 7, s = WEEK[w] + (i * 7) % 5 + 3; days.push({ day: window.App.today(i), scans: s, google: Math.round(s / 2) }); total += s; }
    var T = [["coffee"], ["service", "price"], [], ["wait"], ["coffee", "food"], []]; for (var k = 0; k < 6; k++) recent.push({ at: new Date(Date.now() - (k * 47 + 6) * 6e4).toISOString(), wrote: T[k].length > 0, google: k !== 3, direct: k === 2, topics: T[k] }); 
    went = Math.min(went, total); return { scans: total, finished: Math.round(went * .7), google: went, seconds: 38, days: days, hours: hours, topics: [{ topic: "coffee", n: 61, bad: 4 }, { topic: "food", n: 48, bad: 9 }, { topic: "service", n: 44, bad: 6 }, { topic: "price", n: 27, bad: 11 }, { topic: "wait", n: 22, bad: 14 }], recent: recent };
  }
  window.Stats = { all: all, busy: busy, sample: sample };
})();
