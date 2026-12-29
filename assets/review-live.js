document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var api = document.body.dataset.api, key = document.body.dataset.key, parts = location.search.slice(1).split("&")[0].split("."), code = parts[0].toLowerCase(), spare = App.longLink(parts[1]), box = document.getElementById("load"), main = document.getElementById("main"), visit;
  function id() { var b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; var h = Array.from(b, function (x) { return x.toString(16).padStart(2, "0"); }).join(""); return h.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5"); }
  /* One random number per browser tab, so reloading the page isn't counted twice. */
  try { visit = sessionStorage.getItem("visit-" + code) || id(); sessionStorage.setItem("visit-" + code, visit); } catch (e) { visit = id(); }
  function call(name, body, last) { var stop = new AbortController(); setTimeout(function () { stop.abort(); }, 5000); return fetch(api + "/rest/v1/rpc/" + name, { method: "POST", keepalive: !!last, signal: stop.signal, headers: { apikey: key, "Content-Type": "application/json" }, body: JSON.stringify(body) }); }
  function say(head, text, again) { box.hidden = false; main.hidden = true; document.getElementById("loadhead").textContent = head; document.getElementById("loadtext").textContent = text; document.getElementById("retry").hidden = !again; }
  function load(tries) {
    call("get_shop", { p_code: code }).then(function (r) { if (!r.ok) throw Error(r.status); return r.json(); }).then(function (s) {
      if (!s) return say("This code isn't in use", "Please ask at the counter for a new one.", false);
      var google = App.googleLink(s.google); if (!google) return say("This code isn't ready yet", "Please ask at the counter.", false);
      box.hidden = true; main.hidden = false;
      startReview({
        live: true, name: s.name, type: s.type, style: s.style, keys: s.topics.filter(function (k) { return Object.prototype.hasOwnProperty.call(TOPICS, k); }), custom: s.custom, langs: s.langs, google: google, lapsed: !s.active,
        count: function (kind, topics, bad) { var ids = function (a) { return (a || []).map(function (t) { return t.label || t.id; }); }; call("log_event", { p_code: code, p_visit: visit, p_kind: { scan: "scan", copy: "finished", open: "google", direct: "direct" }[kind], p_topics: ids(topics), p_bad: ids(bad) }, true).catch(function () { /* a missed count never stops the customer */ }); }
      });
    }).catch(function () { if (tries) setTimeout(function () { load(tries - 1); }, 800); else if (spare) { say("How was your visit?", "Write your review on Google. Good or bad, it helps.", false); var a = document.getElementById("spare"); a.href = spare; a.hidden = false; } else say("The page didn't load", "Check your connection and try again.", true); });
  }
  document.getElementById("retry").onclick = function () { say("Opening the page", "", false); load(1); };
  if (!/^[a-z2-9]{7}$/.test(code)) return say("This code isn't complete", "Please scan it again.", false);
  load(1);
});
