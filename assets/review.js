/* o: name, type, style, keys, custom, langs, google, live, lapsed, count(kind, topics, bad) */
window.startReview = function (o) {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, name = o.name, draft = o.style === "draft", google = o.google;
  var W = {
    en: { strip: "Demo page. Nothing here is sent to Google unless a real link was added.", title: "How was your visit to {n}?", ask: "Tap what was true for you.", askown: "Tap anything you want to mention, then finish the sentence.", edit: "Your review. Change it or add your own words.", mic: "Tip: tap the microphone on your keyboard to speak.", again: "Try different wording", match: "Only post this if it matches your visit.", empty: "Write a few words first.", copy: "Copy and open Google", stars: "Just give stars", starshint: "Google accepts a rating without any text.", priv: "{n} sees when this page is used and totals of what people tap, but not what you write here.", copied: "Copied", paste: "Choose your stars, then press and hold to paste.", direct: "Google's review form is next", s1: "Open Google", s2: "Choose your stars", s3: "Paste your text and post", s3b: "Post your review", demo: "This demo business has no Google profile, so the last step stops here. With a real link the review form opens by itself.", open: "Open Google", close: "Go back", manual: "Your phone blocked copying. Select this text and copy it, then open Google.", custom: "{t} was", good: "{t}: good", bad: "{t}: could be better", goods: "{t} was good.", bads: "{t} could be better." },
    hi: { strip: "यह डेमो पेज है। असली लिंक जोड़े बिना Google पर कुछ नहीं जाता।", title: "{n} में आपका अनुभव कैसा रहा?", ask: "जो आपके लिए सही हो, उस पर टैप करें।", askown: "जिसके बारे में बताना चाहें, उस पर टैप करें और वाक्य पूरा करें।", edit: "आपका रिव्यू। इसे बदलें या अपने शब्द जोड़ें।", mic: "सुझाव: बोलकर लिखने के लिए कीबोर्ड के माइक पर टैप करें।", again: "दूसरे शब्दों में लिखें", match: "तभी पोस्ट करें जब यह आपके अनुभव से मेल खाता हो।", empty: "पहले कुछ शब्द लिखें।", copy: "कॉपी करें और Google खोलें", stars: "सिर्फ़ स्टार दें", starshint: "Google पर बिना लिखे भी रेटिंग दी जा सकती है।", priv: "{n} को यह दिखता है कि यह पेज कब इस्तेमाल हुआ और लोगों ने कुल मिलाकर क्या चुना, आपका लिखा हुआ नहीं।", copied: "कॉपी हो गया", paste: "अपने स्टार चुनें, फिर दबाकर रखें और पेस्ट करें।", direct: "अब Google का रिव्यू फ़ॉर्म", s1: "Google खोलें", s2: "अपने स्टार चुनें", s3: "टेक्स्ट पेस्ट करें और पोस्ट करें", s3b: "रिव्यू पोस्ट करें", demo: "इस डेमो बिज़नेस की Google प्रोफ़ाइल नहीं है, इसलिए आखिरी कदम यहीं रुकता है। असली लिंक होने पर रिव्यू फ़ॉर्म खुद खुल जाएगा।", open: "Google खोलें", close: "वापस जाएँ", manual: "फ़ोन ने कॉपी नहीं होने दिया। यह टेक्स्ट चुनकर कॉपी करें, फिर Google खोलें।", custom: "{t}", good: "{t}: अच्छा", bad: "{t}: बेहतर हो सकता है", goods: "{t} का अनुभव अच्छा रहा।", bads: "{t} का अनुभव बेहतर हो सकता था।" }
  };
  var lang = "en", w, made = [], notes = {}, picked = [], tried = false;
  try { if (o.langs.indexOf(localStorage.getItem("lang")) > -1) lang = localStorage.getItem("lang"); } catch (e) { /* storage off */ } w = W[lang];
  var all = o.keys.map(function (k) { return { id: k, d: TOPICS[k], c: CHOICES[k] }; });
  o.custom.forEach(function (c, i) { all.push({ id: "own" + i, label: c }); });
  var hi = function () { return lang === "hi"; };
  var say = function (s) { return s.replace("{n}", name); };
  var label = function (t) { return t.label || t.d[hi() ? 1 : 0]; };
  var start = function (t) { return t.label ? w.custom.replace("{t}", t.label) : t.d[hi() ? 3 : 2]; };
  var chip = function (t, m) { return t.label ? w[m].replace("{t}", t.label) : t.c[(hi() ? 2 : 0) + (m === "bad" ? 1 : 0)]; };
  function sentence(t, m, not) {
    if (t.label) return w[m + "s"].replace("{t}", t.label);
    var set = t.d[(hi() ? 6 : 4) + (m === "bad" ? 1 : 0)].filter(function (s) { return s !== not; }); return set[Math.floor(Math.random() * set.length)];
  }
  function button(text, on, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "tap"; b.textContent = text; b.setAttribute("aria-pressed", on); b.onclick = fn; return b; }

  function words() {
    document.documentElement.lang = lang; document.title = say(w.title);
    $("strip").textContent = w.strip; $("biz").textContent = name; $("title").textContent = say(w.title); $("ask").textContent = draft ? w.ask : w.askown;
    $("editlabel").textContent = w.edit; $("mic").textContent = w.mic; $("again").textContent = w.again; $("match").textContent = w.match; $("copy").textContent = w.copy;
    $("skip").textContent = w.stars; $("skiptext").textContent = w.starshint; $("private").textContent = say(w.priv); $("close").textContent = w.close; $("open").textContent = w.open; $("demonote").textContent = w.demo;
    $("lang").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === lang); });
    choices(); answers(); ready();
  }
  /* Drafted style: a good and a bad choice side by side for every topic. The text below follows each tap. */
  function choices() {
    $("topics").className = draft ? "either" : "chips";
    $("topics").replaceChildren.apply($("topics"), draft ? all.reduce(function (list, t) {
      return list.concat(["good", "bad"].map(function (m) { var on = made.some(function (x) { return x.t === t && x.m === m; }); var b = button(chip(t, m), on, function () { choose(t, m); }); b.dataset.k = t.id + m; return b; }));
    }, []) : all.map(function (t) { return button(label(t), picked.indexOf(t) > -1, function () { var i = picked.indexOf(t); if (i > -1) picked.splice(i, 1); else picked.push(t); this.setAttribute("aria-pressed", i < 0); answers(); ready(); if (i < 0) $("in-" + t.id).focus(); }); }));
  }
  function choose(t, m) {
    var box = $("text"), old = made.filter(function (x) { return x.t === t; })[0], text = box.value;
    if (old) made.splice(made.indexOf(old), 1);
    if (old && old.m === m) text = text.replace(old.s, "");
    else { var s = sentence(t, m); made.push({ t: t, m: m, s: s }); text = old && text.indexOf(old.s) > -1 ? text.replace(old.s, function () { return s; }) : text + " " + s; }
    box.value = text.replace(/ {2,}/g, " ").trim(); ready();
    $("topics").querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", made.some(function (x) { return x.t.id + x.m === b.dataset.k; })); });
  }
  function reword() { made.forEach(function (x) { var s = sentence(x.t, x.m, x.s); if ($("text").value.indexOf(x.s) > -1) { $("text").value = $("text").value.replace(x.s, function () { return s; }); x.s = s; } }); }
  /* Own words style: one sentence opening for each topic. */
  function answers() {
    var box = $("answers"); box.hidden = draft || !picked.length; if (draft) return;
    box.replaceChildren.apply(box, picked.map(function (t) {
      var l = document.createElement("label"), sp = document.createElement("span"), i = document.createElement("input"); l.className = "field"; sp.textContent = start(t);
      i.type = "text"; i.id = "in-" + t.id; i.maxLength = 160; i.value = notes[t.id] || ""; i.oninput = function () { notes[t.id] = i.value; ready(); }; l.append(sp, i); return l;
    }));
  }
  function used() { return draft ? made.map(function (x) { return x.t; }) : picked.filter(function (t) { return (notes[t.id] || "").trim(); }); }
  function review() {
    if (draft) return $("text").value.trim();
    return used().map(function (t) { var n = notes[t.id].trim(); return start(t) + " " + n + (/[.!?।]$/.test(n) ? "" : hi() ? "।" : "."); }).join(" ");
  }
  function ready() {
    var on = draft ? made.length || review() : picked.length; $("result").hidden = !on; $("textbox").hidden = !draft; $("again").hidden = !draft || !made.length; $("mic").hidden = !on;
    $("skip").className = on ? "btn plain" : "btn"; if (tried) check();
  }
  function check() { var ok = !!review(); $("err").textContent = w.empty; $("err").hidden = ok; return ok; }
  function steps(head, text, last) {
    $("donehead").textContent = head; $("manual").hidden = !text; $("manual").value = text || "";
    $("donesteps").replaceChildren.apply($("donesteps"), [w.s1, w.s2, last].map(function (s) { var li = document.createElement("li"); li.textContent = s; return li; }));
    $("demonote").hidden = !!google; $("open").hidden = !google; if (google) $("open").href = google; $("done").showModal();
  }
  /* The note stays up long enough to read, then the same tab goes to Google. */
  function leave() { $("gohead").textContent = w.copied; $("gotext").textContent = w.paste; $("go").hidden = false; setTimeout(function () { location.href = google; }, 1600); }
  $("again").onclick = reword;
  $("text").oninput = ready;
  $("copy").onclick = function () {
    tried = true; if (!check()) { (draft ? $("text") : $("answers").querySelector("input")).focus(); return; }
    var text = review();
    App.copy(text).then(function (ok) {
      o.count("copy", used(), made.filter(function (x) { return x.m === "bad"; }).map(function (x) { return x.t; }));
      if (ok && google) { o.count("open"); leave(); } else { if (!o.live) o.count("open"); steps(ok ? w.copied : w.manual, ok ? "" : text, w.s3); if (!ok) $("manual").select(); }
    });
  };
  $("skip").onclick = function () { o.count("direct"); if (google) location.href = google; else steps(w.direct, "", w.s3b); };
  $("open").onclick = function () { if (o.live) o.count("open"); };
  $("close").onclick = function () { $("done").close(); };
  addEventListener("pageshow", function () { $("go").hidden = true; });
  $("lang").hidden = o.langs.length < 2;
  $("lang").onclick = function (e) {
    var l = e.target.dataset.l; if (!l || l === lang) return; lang = l; w = W[l]; try { localStorage.setItem("lang", l); } catch (x) { /* storage off */ }
    made.forEach(function (x) { var s = sentence(x.t, x.m); $("text").value = $("text").value.replace(x.s, function () { return s; }); x.s = s; }); words();
  };
  $("strip").hidden = !!o.live;
  if (!o.lapsed) o.count("scan");
  words();
  if (o.lapsed) { $("tool").hidden = $("private").hidden = $("lang").hidden = true; }
};
