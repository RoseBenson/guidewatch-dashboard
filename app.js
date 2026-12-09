// Progressive enhancement only: the pages are fully readable without this script.
(function () {
  var KEY = "guidewatch-reviewed";
  var reviewed = {};
  try { reviewed = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { reviewed = {}; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(reviewed)); } catch (e) { /* storage unavailable */ } };

  var items = Array.prototype.slice.call(document.querySelectorAll("[data-filterable]"));
  var count = document.getElementById("count");
  var q = document.getElementById("q"), region = document.getElementById("region"), area = document.getElementById("area"), hideReviewed = document.getElementById("hide-reviewed"), onlyAffects = document.getElementById("only-affects");
  var chips = Array.prototype.slice.call(document.querySelectorAll(".chip[data-sev]"));
  var sev = "all";

  function apply() {
    var text = q ? q.value.trim().toLowerCase() : "";
    var shown = 0;
    items.forEach(function (el) {
      var ok = (sev === "all" || el.dataset.sev === sev)
        && (!region || !region.value || el.dataset.region === region.value || el.dataset.region === "both")
        && (!area || !area.value || el.dataset.area === area.value)
        && (!text || el.dataset.text.indexOf(text) !== -1)
        && !(onlyAffects && onlyAffects.checked && !el.hasAttribute("data-affects"))
        && !(hideReviewed && hideReviewed.checked && reviewed[el.dataset.key]);
      el.hidden = !ok;
      if (ok) shown++;
    });
    if (count) count.textContent = shown + " of " + items.length + " shown";
  }

  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      sev = c.dataset.sev;
      chips.forEach(function (o) { o.setAttribute("aria-pressed", String(o === c)); });
      apply();
    });
  });
  [q, region, area, hideReviewed, onlyAffects].forEach(function (el) { if (el) el.addEventListener("input", apply); });

  document.querySelectorAll("input.reviewed").forEach(function (box) {
    var card = box.closest("[data-key]");
    if (!card) return;
    box.checked = !!reviewed[card.dataset.key];
    card.classList.toggle("is-reviewed", box.checked);
    box.addEventListener("change", function () {
      if (box.checked) reviewed[card.dataset.key] = 1; else delete reviewed[card.dataset.key];
      card.classList.toggle("is-reviewed", box.checked);
      save(); apply();
    });
  });

  // print: open every "exact wording" section so nothing is hidden on paper
  window.addEventListener("beforeprint", function () { document.querySelectorAll("details.wording").forEach(function (d) { d.open = true; }); });
  apply();
})();
