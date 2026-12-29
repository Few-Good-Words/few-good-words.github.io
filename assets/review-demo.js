document.addEventListener("DOMContentLoaded", function () {
  var q = new URLSearchParams(location.search), preview = q.has("preview"), has = function (a, k) { return Object.prototype.hasOwnProperty.call(a, k); };
  var type = has(TYPES, q.get("t")) ? q.get("t") : "cafe", plan = has(PLANS, q.get("p")) ? PLANS[q.get("p")] : PLANS.growth;
  var keys = (q.get("k") || TYPES[type].topics.slice(0, 6).join(".")).split(".").filter(function (k) { return has(TOPICS, k); }).slice(0, plan.topics);
  var custom = plan.custom ? (q.get("x") || "").split("|").map(function (x) { return x.trim().slice(0, 30); }).filter(Boolean).slice(0, Math.min(plan.custom, plan.topics - keys.length)) : [];
  startReview({
    name: (q.get("n") || TYPES[type].name).slice(0, 60), type: type, style: q.get("s") === "draft" && plan.draft ? "draft" : "own", keys: keys, custom: custom, langs: plan.langs,
    google: App.googleLink(q.get("g")), lapsed: q.has("lapsed") || (!preview && q.has("mine") && App.load().overdue),
    count: function (kind, topics) { if (!preview && kind !== "direct") App.count(kind, (topics || []).map(function (t) { return t.id; })); }
  });
});
