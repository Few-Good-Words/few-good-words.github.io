/* o: name, type, style, keys, custom, langs, google, live, lapsed, count(kind, topics) */
window.startReview = function (o) {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, name = o.name, style = o.style, google = o.google;
  var W = {
    en: { strip: "Demo page. Nothing here is sent to Google unless a real link was added.", title: "How was your visit to {n}?", ask: "Tap anything you want to mention.", finish: "Finish these in your own words", mark: "How was it?", good: "Good", bad: "Could be better", make: "Put it together", draft: "Write my draft", edit: "Change anything you like", again: "Try different wording", mine: "This describes my own visit", tick: "Tick the box to confirm this describes your own visit.", own: "Add something about your visit in your own words", ownneed: "Add a few words of your own, so the review isn't the same as someone else's.", empty: "Write a few words first.", copy: "Copy and open Google", skip: "Rather start from a blank page?", skipb: "Write directly on Google", priv: "You choose the stars on Google. {n} sees how many people used this page and which topics they tapped, but not what you write here.", done: "Your text is copied", direct: "Google's review form is next", s1: "Open Google", s2: "Choose your stars", s3: "Paste your text and post", s3b: "Write your review and post", demo: "This demo business has no Google profile, so the last step stops here. With a real link the review form opens.", open: "Open Google", close: "Go back", manual: "Your phone blocked copying. Select the text and copy it, then open Google.", custom: "{t} was" },
    hi: { strip: "यह डेमो पेज है। असली लिंक जोड़े बिना Google पर कुछ नहीं जाता।", title: "{n} में आपका अनुभव कैसा रहा?", ask: "जिसके बारे में बताना चाहें, उस पर टैप करें।", finish: "अपने शब्दों में पूरा करें", mark: "कैसा रहा?", good: "अच्छा", bad: "बेहतर हो सकता है", make: "एक साथ जोड़ें", draft: "ड्राफ़्ट बनाएँ", edit: "जो चाहें बदलें", again: "दूसरे शब्दों में लिखें", mine: "यह मेरे अपने अनुभव के बारे में है", tick: "पुष्टि के लिए बॉक्स पर टिक करें कि यह आपका अपना अनुभव है।", own: "अपने शब्दों में कुछ जोड़ें", ownneed: "अपने कुछ शब्द जोड़ें, ताकि रिव्यू किसी और जैसा न लगे।", empty: "पहले कुछ शब्द लिखें।", copy: "कॉपी करें और Google खोलें", skip: "खुद से लिखना चाहते हैं?", skipb: "सीधे Google पर लिखें", priv: "स्टार आप Google पर चुनेंगे। {n} को सिर्फ़ यह दिखता है कि कितने लोगों ने यह पेज इस्तेमाल किया और कौन से विषय चुने, आपका लिखा हुआ नहीं।", done: "आपका टेक्स्ट कॉपी हो गया", direct: "अब Google का रिव्यू फ़ॉर्म", s1: "Google खोलें", s2: "अपने स्टार चुनें", s3: "टेक्स्ट पेस्ट करें और पोस्ट करें", s3b: "अपना रिव्यू लिखें और पोस्ट करें", demo: "इस डेमो बिज़नेस की Google प्रोफ़ाइल नहीं है, इसलिए आखिरी कदम यहीं रुकता है। असली लिंक होने पर रिव्यू फ़ॉर्म खुलेगा।", open: "Google खोलें", close: "वापस जाएँ", manual: "फ़ोन ने कॉपी नहीं होने दिया। टेक्स्ट चुनकर कॉपी करें, फिर Google खोलें।", custom: "{t}" }
  };
  var lang = "en", w = W.en, picked = [], notes = {}, marks = {}, last = "", detail = "";
  var all = o.keys.map(function (k) { return { id: k, d: TOPICS[k] }; });
  o.custom.forEach(function (c, i) { all.push({ id: "own" + i, label: c }); });
  var label = function (t) { return t.label || t.d[lang === "hi" ? 1 : 0]; };
  var start = function (t) { return t.label ? w.custom.replace("{t}", t.label) : t.d[lang === "hi" ? 3 : 2]; };
  var say = function (s) { return s.replace("{n}", name); };

  function words() {
    document.documentElement.lang = lang; document.title = say(w.title);
    $("strip").textContent = w.strip; $("biz").textContent = name; $("title").textContent = say(w.title); $("ask").textContent = w.ask;
    $("make").textContent = style === "draft" ? w.draft : w.make; $("editlabel").textContent = w.edit; $("again").textContent = w.again; $("minelabel").textContent = w.mine;
    $("copy").textContent = w.copy; $("skiptext").textContent = w.skip; $("skip").textContent = w.skipb; $("private").textContent = say(w.priv); $("close").textContent = w.close; $("open").textContent = w.open; $("demonote").textContent = w.demo;
    $("lang").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === lang); });
    $("topics").replaceChildren.apply($("topics"), all.map(function (t) {
      var b = document.createElement("button"); b.type = "button"; b.className = "tap"; b.textContent = label(t); b.setAttribute("aria-pressed", picked.indexOf(t) > -1);
      b.onclick = function () { var i = picked.indexOf(t); if (i > -1) picked.splice(i, 1); else picked.push(t); b.setAttribute("aria-pressed", i < 0); answers(); }; return b;
    }));
    answers();
  }
  function answers() {
    var box = $("answers"); box.replaceChildren(); box.hidden = !picked.length; $("result").hidden = true;
    if (picked.length) { var h = document.createElement("h2"); h.style.fontSize = "1.35rem"; h.textContent = style === "draft" ? w.mark : w.finish; box.append(h); }
    picked.forEach(function (t) {
      var row = document.createElement("div"); row.className = "answer";
      if (style === "draft" && t.d) {
        var s = document.createElement("span"); s.id = "q-" + t.id; s.textContent = label(t); s.style.fontWeight = 600;
        var two = document.createElement("div"); two.className = "two"; two.setAttribute("role", "group"); two.setAttribute("aria-labelledby", s.id);
        ["good", "bad"].forEach(function (m) {
          var b = document.createElement("button"); b.type = "button"; b.className = "tap"; b.textContent = w[m]; b.setAttribute("aria-pressed", marks[t.id] === m);
          b.onclick = function () { marks[t.id] = m; two.childNodes.forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); $("result").hidden = true; ready(); }; two.append(b);
        }); row.append(s, two);
      } else {
        var l = document.createElement("label"); l.className = "field"; var sp = document.createElement("span"); sp.textContent = start(t);
        var i = document.createElement("input"); i.type = "text"; i.maxLength = 160; i.value = notes[t.id] || ""; i.oninput = function () { notes[t.id] = i.value; $("result").hidden = true; ready(); };
        l.append(sp, i); row.append(l);
      } box.append(row);
    });
    if (style === "draft" && picked.length) {
      var dl = document.createElement("label"), ds = document.createElement("span"), di = document.createElement("input"); dl.className = "field"; ds.textContent = w.own; di.type = "text"; di.id = "detail"; di.maxLength = 200; di.value = detail;
      di.oninput = function () { detail = di.value; $("result").hidden = true; $("err2").hidden = true; ready(); };
      var de = document.createElement("p"); de.className = "err"; de.id = "err2"; de.setAttribute("role", "alert"); de.hidden = true; de.textContent = w.ownneed; dl.append(ds, di); box.append(dl, de);
    } ready();
  }
  function filled() { return picked.filter(function (t) { return style === "draft" && t.d ? marks[t.id] : (notes[t.id] || "").trim(); }); }
  function ready() { $("make").hidden = !filled().length || !$("result").hidden; }
  function mixed(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function compose() {
    var text = "", tries = 0;
    do {
      text = (style === "draft" ? mixed(filled()) : filled()).map(function (t) {
        if (style === "draft" && t.d) { var set = t.d[(lang === "hi" ? 6 : 4) + (marks[t.id] === "bad" ? 1 : 0)]; return set[Math.floor(Math.random() * set.length)]; }
        var n = notes[t.id].trim(), end = /[.!?।]$/.test(n) ? "" : lang === "hi" ? "।" : "."; return start(t) + " " + n + end;
      }).join(" ");
      if (style === "draft") { var own = detail.trim(); text += " " + own + (/[.!?।]$/.test(own) ? "" : lang === "hi" ? "।" : "."); }
    } while (text === last && ++tries < 12);
    last = text; $("text").value = text;
  }
  function finish(copied) {
    if (!o.live) o.count("open");
    $("donehead").textContent = copied === null ? w.direct : copied ? w.done : w.manual;
    $("donesteps").replaceChildren.apply($("donesteps"), [w.s1, w.s2, copied === null ? w.s3b : w.s3].map(function (s) { var li = document.createElement("li"); li.textContent = s; return li; }));
    $("demonote").hidden = !!google; $("open").hidden = !google; if (google) $("open").href = google; $("done").showModal();
  }
  $("make").onclick = function () { if (style === "draft" && !detail.trim()) { $("err2").hidden = false; $("detail").focus(); return; } compose(); $("result").hidden = false; $("again").hidden = style !== "draft"; $("mine").checked = false; $("mine").parentNode.hidden = style !== "draft"; $("err").hidden = true; $("make").hidden = true; $("text").focus({ preventScroll: true }); $("result").scrollIntoView({ block: "nearest" }); };
  $("again").onclick = compose;
  $("mine").onchange = function () { $("err").hidden = true; };
  $("copy").onclick = function () {
    var t = $("text").value.trim(), bad = !t ? w.empty : style === "draft" && !$("mine").checked ? w.tick : "";
    $("err").textContent = bad; $("err").hidden = !bad; if (bad) return;
    App.copy(t).then(function (ok) { o.count("copy", filled()); finish(ok); });
  };
  $("skip").onclick = function () { if (o.live) { o.count("direct"); location.href = google; } else finish(null); };
  $("open").onclick = function () { if (o.live) o.count("open"); };
  $("close").onclick = function () { $("done").close(); };
  $("lang").hidden = o.langs.length < 2;
  $("lang").onclick = function (e) { var l = e.target.dataset.l; if (l) { lang = l; w = W[l]; words(); } };
  $("strip").hidden = !!o.live;
  if (!o.lapsed) o.count("scan");
  words();
  if (o.lapsed) { $("tool").hidden = $("skiptext").hidden = $("private").hidden = $("lang").hidden = true; $("skip").className = "btn"; }
};
