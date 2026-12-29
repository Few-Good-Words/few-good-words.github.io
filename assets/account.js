document.addEventListener("DOMContentLoaded", function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); }, api = document.body.dataset.api, key = document.body.dataset.key, auth = null, shops = [], shop = null, span = 28, email = "", sample = new URLSearchParams(location.search).has("sample"), asked = 0;
  window.SETUP = { url: document.body.dataset.url };
  function show(id, t) { $(id).textContent = t || ""; $(id).hidden = !t; }
  function send(path, body, again) {
    var h = { apikey: key, "Content-Type": "application/json" }; if (auth) h.Authorization = "Bearer " + auth.access_token;
    return fetch(api + path, { method: "POST", headers: h, body: JSON.stringify(body) }).then(function (r) {
      if (r.status === 401 && auth && !again) return refresh().then(function () { return send(path, body, true); });
      return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* not JSON */ } if (!r.ok) { var e = Error((j && j.error) || "It didn't work. Please try again."); e.status = r.status; e.code = j && j.error_code; throw e; } return j; });
    });
  }
  function keep(a) { auth = a; try { localStorage.setItem("account", JSON.stringify({ access_token: a.access_token, refresh_token: a.refresh_token })); } catch (e) { /* storage off */ } }
  function refresh() { var old = auth; auth = null; return send("/auth/v1/token?grant_type=refresh_token", { refresh_token: old.refresh_token }).then(keep, function (e) { if (e.status) leave("Please sign in again."); else auth = old; throw e; }); }
  function leave(msg) { auth = null; try { localStorage.removeItem("account"); } catch (e) { /* storage off */ } $("signin").hidden = false; $("account").hidden = true; $("codeform").hidden = true; $("mailform").hidden = false; show("e-mail", msg); }
  function open() {
    return (sample ? Promise.resolve([{ id: "sample", name: "Demo Cafe", code: "sample2", google_link: "", style: "own", langs: ["en"], live: true, billing: "free", plan: "growth" }]) : send("/rest/v1/rpc/my_shops", {})).then(function (list) {
      shops = list; $("signin").hidden = true; $("account").hidden = false; $("samplenote").hidden = !sample; $("out").hidden = sample; $("noshop").hidden = list.length > 0; $("shopview").hidden = !list.length; if (!list.length) return;
      $("pick").replaceChildren.apply($("pick"), list.map(function (s) { return new Option(s.name, s.id); })); $("pickrow").hidden = list.length < 2; return choose(list[0].id);
    });
  }
  function choose(id) {
    shop = shops.filter(function (s) { return s.id === id; })[0]; $("pick").value = id; $("hello").textContent = shop.name; $("off").hidden = shop.live; $("files").hidden = sample;
    $("page").href = sample ? "review.html" : shopUrl(shop); card(); bill(); return figures();
  }
  function figures() {
    var mine = ++asked; show("e-load"); $("stats").setAttribute("aria-busy", "true");
    return (sample ? Promise.resolve(Stats.sample(span)) : send("/rest/v1/rpc/shop_dashboard", { p_shop: shop.id, p_days: span })).then(function (d) { if (mine === asked) Stats.all($("stats"), d, span); }, function (e) { if (auth || sample) show("e-load", e.status ? e.message : "The figures didn't load. Check your connection."); }).then(function () { $("stats").removeAttribute("aria-busy"); });
  }
  function card() { if (sample) return; Print.ready().then(function () { var c = Print.draw(shop, "card", 6, true, $("light").checked), t = $("card"); t.width = c.width; t.height = c.height; t.getContext("2d").drawImage(c, 0, 0); }); }
  function give(blob, end) { var a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = "review-code-" + shop.code + end; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); }
  function day(d) { return new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }); }
  function bill() {
    var mine = shop.id; show("e-pay"); $("plans").replaceChildren(); $("cancel").hidden = true;
    $("paytext").textContent = shop.billing === "free" ? "This shop is free during the shop test." : "Paid until " + (shop.paid_until ? day(shop.paid_until) : "the first payment") + ".";
    if (sample) return;
    send("/functions/v1/billing", { action: "status", shop_id: shop.id }).then(function (b) {
      if (mine !== shop.id || !b.ready) return;
      if (b.running) { $("paytext").textContent = PLANS[b.running.plan].label + " plan, " + App.rupees(PLANS[b.running.plan].price) + " a month." + (b.running.status === "pending" || b.running.status === "halted" ? " The last payment failed. Razorpay has sent you a link to fix it." : b.running.paid_until ? " Paid until " + day(b.running.paid_until) + "." : ""); $("cancel").hidden = false; return; }
      $("plans").replaceChildren.apply($("plans"), Object.keys(PLANS).map(function (k) {
        var x = document.createElement("button"); x.type = "button"; x.className = "btn plain"; x.textContent = "Pay " + App.rupees(PLANS[k].price) + " a month for " + PLANS[k].label;
        x.onclick = function () { x.disabled = true; show("e-pay"); send("/functions/v1/billing", { action: "start", shop_id: shop.id, plan: k }).then(function (r) { if (!/^https:\/\/(rzp\.io|([\w-]+\.)*razorpay\.com)\//.test(r.pay_link)) throw Error("The payment link looks wrong. Nothing was charged."); location.href = r.pay_link; }).catch(function (e) { x.disabled = false; show("e-pay", e.message); }); }; return x;
      }));
    }).catch(function () { /* the plan text above still stands */ });
  }
  $("cancel").onclick = function () { $("sure").showModal(); };
  $("no").onclick = function () { $("sure").close(); };
  $("yes").onclick = function () { $("sure").close(); send("/functions/v1/billing", { action: "cancel", shop_id: shop.id }).then(function () { $("cancel").hidden = true; $("paytext").textContent = "Cancelled. No more payments will be taken."; }).catch(function (e) { show("e-pay", e.message); }); };
  $("mailform").onsubmit = function (e) {
    e.preventDefault(); email = $("mail").value.trim().toLowerCase(); if (!/^\S+@\S+\.\S+$/.test(email)) return show("e-mail", "Enter your email address."); show("e-mail"); var b = this.querySelector("button"); b.disabled = true;
    send("/auth/v1/otp", { email: email, create_user: true }).then(function () { $("mailform").hidden = true; $("codeform").hidden = false; $("sentto").textContent = "We sent a code to " + email + ". It can take a minute."; $("code").focus(); }, function (x) { show("e-mail", x.status === 429 ? "Too many tries. Wait a few minutes and ask again." : x.status ? "We couldn't send the code. Write to fewgoodwordss@gmail.com and we'll help." : "Check your connection and try again."); }).then(function () { b.disabled = false; });
  };
  $("codeform").onsubmit = function (e) {
    e.preventDefault(); show("e-code"); var c = $("code").value.replace(/\D/g, ""); if (c.length < 6) return show("e-code", "Enter the whole code from the email.");
    send("/auth/v1/verify", { type: "email", email: email, token: c }).then(function (a) { keep(a); $("code").value = ""; return open(); }).catch(function (x) { show("e-code", x.status ? "That code is wrong or too old. Ask for a new one." : "Check your connection and try again."); });
  };
  $("other").onclick = function () { $("codeform").hidden = true; $("mailform").hidden = false; $("mail").focus(); };
  $("out").onclick = function () { send("/auth/v1/logout", {}).catch(function () { /* signing out here is enough */ }); leave(); };
  $("pick").onchange = function () { choose(this.value); };
  $("span").onchange = function () { span = +this.value; figures(); };
  $("light").onchange = card;
  [["d-card", "card", "-A5-card.pdf"], ["d-small", "small", "-4-small-cards.pdf"], ["d-poster", "poster", "-A4-poster.pdf"], ["d-rules", "rules", "-google-rules.pdf"]].forEach(function (x) { $(x[0]).onclick = function () { Print.ready().then(function () { give(Print.pdf(shop, x[1], $("light").checked), x[2]); }); }; });
  $("d-png").onclick = function () { Print.png(shop).toBlob(function (b) { give(b, ".png"); }); };
  if (sample) return void open();
  try { auth = JSON.parse(localStorage.getItem("account")); } catch (e) { auth = null; }
  if (auth) open().catch(function (e) { if (!e.status) { $("signin").hidden = true; $("account").hidden = false; show("e-load", "Your account didn't load. Check your connection and reload the page."); } else leave("Please sign in again."); });
});
