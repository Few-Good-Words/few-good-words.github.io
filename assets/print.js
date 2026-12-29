/* Draws the counter card and writes it as a PDF. The picture carries the text, and the code is drawn as shapes so it prints sharp at any size. */
(function () {
  "use strict";
  var PINK = "#b5124f", INK = "#241920", DPMM = 300 / 25.4, PT = 72 / 25.4;
  function font(px, weight) { return weight + " " + px + "px Anek, 'Segoe UI', sans-serif"; }
  function wrap(x, text, width) {
    var lines = [], line = "";
    text.split(/\s+/).forEach(function (w) { var t = line ? line + " " + w : w; if (x.measureText(t).width > width && line) { lines.push(line); line = w; } else line = t; });
    lines.push(line); return lines;
  }
  /* A5 layout in millimetres, 148 by 210. Smaller cards use the same drawing scaled down. */
  function card(x, shop, left, top, scale, withCode, light) {
    x.save(); x.translate(left, top); x.scale(scale, scale); x.textAlign = "center"; x.textBaseline = "alphabetic";
    x.beginPath(); x.roundRect(8, 8, 132, 60, 8); if (light) { x.strokeStyle = INK; x.lineWidth = .7; x.stroke(); } else { x.fillStyle = PINK; x.fill(); }
    var title = "How was your visit to " + shop.name + "?", size = 15, lines;
    do { x.font = font(size, 700); lines = wrap(x, title, 116); size -= .5; }
    while (size > 5 && (lines.length * size * 1.12 > 46 || lines.some(function (l) { return x.measureText(l).width > 118; })));
    size += .5; x.fillStyle = light ? INK : "#fff"; var y = 38 - lines.length * size * 1.12 / 2 + size * .84;
    lines.forEach(function (l, i) { x.fillText(l, 74, y + i * size * 1.12); });
    if (withCode) codeOn(x, shop, 32, 74, 84);
    var hindi = shop.langs.indexOf("hi") > -1; x.fillStyle = INK; x.font = font(8.5, 700); x.fillText("Scan with your phone camera", 74, 171);
    if (hindi) { x.font = font(7, 600); x.fillText("फ़ोन के कैमरे से स्कैन करें", 74, 180); }
    x.font = font(5.6, 400); x.fillText("Good or bad, your honest review on Google helps.", 74, hindi ? 189 : 181);
    x.fillStyle = "#66545f"; x.font = font(3.4, 400); x.fillText("Code " + shop.code, 74, 202); x.restore();
  }
  function modules(shop) { var q = window.qrcode(0, "Q"); q.addData(window.shopUrl(shop), "Byte"); q.make(); return q; }
  function codeOn(x, shop, left, top, size) { var q = modules(shop), n = q.getModuleCount(), k = size / (n + 8); x.fillStyle = INK; for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(left + (c + 4) * k, top + (r + 4) * k, k * 1.02, k * 1.02); }
  function sheet(w, h, dpmm) { var c = document.createElement("canvas"); c.width = Math.round(w * dpmm); c.height = Math.round(h * dpmm); var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.scale(dpmm, dpmm); return [c, x]; }
  var PAPER = { card: [148, 210], small: [210, 297], poster: [210, 297] };
  function spots(kind) { if (kind === "poster") return [[.6, .4, 1.41]]; return kind === "small" ? [[0, 0], [105, 0], [0, 148.5], [105, 148.5]].map(function (p) { return [p[0] + .5, p[1] + .5, .7]; }) : [[0, 0, 1]]; }
  function draw(shop, kind, dpmm, withCode, light) {
    var small = kind === "small", s = sheet(PAPER[kind][0], PAPER[kind][1], dpmm), x = s[1];
    spots(kind).forEach(function (p) { card(x, shop, p[0], p[1], p[2], withCode, light); });
    if (small) { x.strokeStyle = "#b9a8b1"; x.lineWidth = .2; x.setLineDash([2, 2]); x.beginPath(); x.moveTo(105, 0); x.lineTo(105, 297); x.moveTo(0, 148.5); x.lineTo(210, 148.5); x.stroke(); }
    return s[0];
  }
  function rules(shop, dpmm) {
    var s = sheet(210, 297, dpmm), x = s[1], y = 34, para = function (t, size, weight, gap, indent) { x.font = font(size, weight); wrap(x, t, 170 - (indent || 0)).forEach(function (l) { x.fillText(l, 20 + (indent || 0), y); y += size * 1.35; }); y += gap; };
    x.fillStyle = INK; para("Google's review rules for your shop", 10.5, 700, 1); para(shop.name, 6, 400, 5);
    [["What to do", ["Offer the card to every customer, whether they seem happy or not.", "Let customers choose the stars and the words themselves.", "Reply politely to good and bad reviews."]],
     ["What Google does not allow", ["Money, discounts, free items or gifts for a review, or for changing or removing one.", "Asking only happy customers, or asking for five stars.", "Reviews by you, your staff or your family, or reviews of a competitor.", "Asking customers to put particular words or a staff member's name in the review.", "Posting reviews for customers.", "Pressing customers to write a review while they are in the shop.", "Giving staff a target number of reviews."]],
     ["What can happen", ["Google can remove reviews, stop new ones for a time and show a warning on your profile."]]].forEach(function (b) { x.fillStyle = PINK; para(b[0], 7, 700, 1); x.fillStyle = INK; b[1].forEach(function (t) { x.beginPath(); x.arc(22, y - 1.7, .8, 0, 7); x.fill(); para(t, 5, 400, 1.6, 7); }); y += 4; });
    if (shop.style === "draft") { x.fillStyle = PINK; para("Your shop uses drafted reviews", 7, 700, 1); x.fillStyle = INK; para("Customers edit a draft and add their own words. Google says businesses should not ask for specific content in reviews, so this style carries a higher risk. You can switch to own words at any time.", 5, 400, 5); }
    x.fillStyle = "#66545f"; para("Google's full rules: support.google.com/contributionpolicy/answer/7400114", 4.2, 400, 0); return s[0];
  }
  function pdf(shop, kind, light) {
    if (kind === "rules") return write(210, 297, rules(shop, 200 / 25.4), "");
    var w = PAPER[kind][0], h = PAPER[kind][1], c = draw(shop, kind, DPMM, false, light);
    var q = modules(shop), n = q.getModuleCount(), f = function (v) { return (v * PT).toFixed(3); }, ops = "0.141 0.098 0.125 rg\n";
    spots(kind).forEach(function (p) {
      var k = 84 * p[2] / (n + 8), left = p[0] + 32 * p[2], top = p[1] + 74 * p[2];
      for (var r = 0; r < n; r++) for (var i = 0; i < n; i++) if (q.isDark(r, i)) { var run = 1; while (i + run < n && q.isDark(r, i + run)) run++; ops += f(left + (i + 4) * k) + " " + f(h - top - (r + 5) * k) + " " + f(run * k) + " " + f(k * 1.02) + " re\n"; i += run; }
    });
    return write(w, h, c, ops + "f\n");
  }
  function write(w, h, c, ops) {
    var raw = atob(c.toDataURL("image/jpeg", .93).split(",")[1]), f = function (v) { return (v * PT).toFixed(3); }; ops = "q " + f(w) + " 0 0 " + f(h) + " 0 0 cm /P Do Q\n" + ops;
    var out = "%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n", at = [], obj = function (i, s) { at[i] = out.length; out += i + " 0 obj\n" + s + "\nendobj\n"; };
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>"); obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + f(w) + " " + f(h) + "] /Resources << /XObject << /P 4 0 R >> >> /Contents 5 0 R >>");
    obj(4, "<< /Type /XObject /Subtype /Image /Width " + c.width + " /Height " + c.height + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + raw.length + " >>\nstream\n" + raw + "\nendstream");
    obj(5, "<< /Length " + ops.length + " >>\nstream\n" + ops + "endstream");
    var x = out.length; out += "xref\n0 6\n0000000000 65535 f \n"; for (var i = 1; i < 6; i++) out += String(at[i]).padStart(10, "0") + " 00000 n \n";
    out += "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + x + "\n%%EOF\n";
    var bytes = new Uint8Array(out.length); for (var b = 0; b < out.length; b++) bytes[b] = out.charCodeAt(b); return new Blob([bytes], { type: "application/pdf" });
  }
  window.shopUrl = function (s) { var g = App.shortLink(s.google_link); return SETUP.url + "/s/?" + s.code + (g ? "." + g : ""); };
  window.Print = { ready: function () { return Promise.all([document.fonts.load("700 20px Anek", "Aa"), document.fonts.load("400 20px Anek", "Aa"), document.fonts.load("600 20px Anek", "फ़ोन")]); }, draw: draw, pdf: pdf, png: function (s) { var q = modules(s), n = q.getModuleCount() + 8, k = Math.floor(1600 / n), c = document.createElement("canvas"); c.width = c.height = n * k; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.fillStyle = INK; for (var r = 0; r < n - 8; r++) for (var i = 0; i < n - 8; i++) if (q.isDark(r, i)) x.fillRect((i + 4) * k, (r + 4) * k, k, k); return c; } };
})();
