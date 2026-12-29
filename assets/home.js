document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("heroqr").innerHTML = App.qrSvg(new URL("review.html", location.href).href);
  var busy = Stats.busy(Stats.sample(28).hours); busy.querySelector("h2").remove(); document.getElementById("homebusy").append(busy);
  var phone = document.getElementById("phone"), chips = phone.querySelectorAll(".chips span"), lines = phone.querySelectorAll("[data-type]"), go = phone.querySelector(".go");
  function finish() { chips[0].className = chips[4].className = "on"; lines.forEach(function (l) { l.textContent = l.dataset.type; }); go.textContent = "Copied. Opening Google"; go.classList.add("done"); }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  (async function () {
    await wait(1300);
    for (var i = 0; i < 2; i++) {
      chips[i ? 4 : 0].className = "on"; await wait(500);
      var text = lines[i].dataset.type;
      for (var c = 1; c <= text.length; c++) { lines[i].textContent = text.slice(0, c); await wait(42); }
      await wait(500);
    }
    await wait(400); finish();
  })();
});
