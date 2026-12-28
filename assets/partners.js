document.addEventListener("DOMContentLoaded", function () {
  var $ = function (id) { return document.getElementById(id); };
  function sums() {
    var p = PLANS[$("p-plan").value].price, a = +$("r1").value, b = +$("r2").value, c = +$("r3").value;
    $("v1").textContent = a; $("v2").textContent = b; $("v3").textContent = c;
    var one = a * p * .2, two = b * c * p * .05; $("t1").textContent = App.rupees(one); $("t2").textContent = App.rupees(two); $("total").textContent = App.rupees(one + two);
  }
  ["p-plan", "r1", "r2", "r3"].forEach(function (i) { $(i).addEventListener("input", sums); }); sums();
  function link() { var v = $("code").value.trim(), ok = /^[\w-]{2,20}$/.test(v); $("codeerr").hidden = ok; $("copylink").disabled = !ok; $("copied").textContent = ""; if (ok) $("link").textContent = new URL("dashboard.html?ref=" + v + "#plan", location.href).href; }
  $("code").addEventListener("input", link); link();
  $("copylink").onclick = function () { App.copy($("link").textContent).then(function (ok) { $("copied").textContent = ok ? "Link copied" : "Copying was blocked. Select the link and copy it."; }); };
});
