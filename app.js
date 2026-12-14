/* Clean Products — Lightweight Interactive Layer (Zero Dependencies) */
(function () {
  "use strict";

  var STORAGE_KEY = "cp-theme";
  var root = document.documentElement;

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Light / Dark, prefers-color-scheme aware)
     ------------------------------------------------------------------------ */
  function getPreferredTheme() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return saved;
    } catch (_) {}
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function applyTheme(theme, persist) {
    root.setAttribute("data-theme", theme);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, theme);
      } catch (_) {}
    }
    var toggles = document.querySelectorAll("[data-theme-toggle]");
    toggles.forEach(function (btn) {
      var nextLabel = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
      btn.setAttribute("aria-label", nextLabel);
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
    });
  }

  applyTheme(getPreferredTheme(), false);

  document.addEventListener("click", function (e) {
    var toggle = e.target.closest("[data-theme-toggle]");
    if (!toggle) return;
    var current = root.getAttribute("data-theme") || getPreferredTheme();
    applyTheme(current === "dark" ? "light" : "dark", true);
  });

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    if (mq.addEventListener) {
      mq.addEventListener("change", function (ev) {
        try {
          if (!localStorage.getItem(STORAGE_KEY)) {
            applyTheme(ev.matches ? "dark" : "light", false);
          }
        } catch (_) {}
      });
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer (Accessible Keyboard + Escape Handling)
     ------------------------------------------------------------------------ */
  var navToggle = document.querySelector("[data-nav-toggle]");
  var navDrawer = document.getElementById("mobile-nav");

  function setDrawerOpen(open) {
    if (!navToggle || !navDrawer) return;
    navDrawer.classList.toggle("is-open", open);
    navDrawer.hidden = !open;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (navToggle && navDrawer) {
    navToggle.addEventListener("click", function () {
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });

    navDrawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) setDrawerOpen(false);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && navToggle.getAttribute("aria-expanded") === "true") {
        setDrawerOpen(false);
        navToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive Clean Score Explorer (Homepage Only)
     Uses exact cp_scoring rule v0.5.6 math on honestly labeled illustrative samples.
     ------------------------------------------------------------------------ */
  var explorer = document.querySelector("[data-score-explorer]");
  if (explorer) {
    var SAMPLES = {
      food: {
        title: "Artisanal Cocoa Hazelnut Spread",
        subtitle: "Food · Illustrative sample · EU market rules",
        hasLens: true,
        standard: {
          score: 42,
          grade: "Fair",
          gradeKey: "fair",
          confidence: "94% confidence (±3 pts)",
          coverage: "4/4 food signals verified",
          deductions: [
            {
              name: "NOVA Group 4 — Ultra-processed",
              source: "NOVA (Unicamp) · Regulatory / Academic (×1.00)",
              pts: "-35",
              kind: "penalty",
              detail: "Formulated with industrial emulsifiers and refined oils; NOVA Group 4 carries a deterministic -35 processing deduction."
            },
            {
              name: "Nutri-Score Grade D",
              source: "Santé Publique France · EU/UK Market Gate",
              pts: "-18",
              kind: "warn",
              detail: "Applied only in markets where Nutri-Score is active (EU/UK). Toggle Additives-Only Lens above to evaluate processing & additives without macro penalties."
            },
            {
              name: "High saturated fat & sugars",
              source: "Nutrient Levels · Capped pool (max -12)",
              pts: "-6",
              kind: "warn",
              detail: "High-level nutrient flags deduct 6 points each up to a 12-point pool cap so macros never hide additive risk."
            },
            {
              name: "E322 / E476 Emulsifier blend",
              source: "Food Additive Catalog · Cited additive check",
              pts: "-4",
              kind: "warn",
              detail: "E-number tags are resolved against the curated additive catalog (max -6 per additive, -25 total additive pool)."
            },
            {
              name: "Certified Organic Cocoa",
              source: "Open Food Facts Labels · Bonus cap +8",
              pts: "+5",
              kind: "bonus",
              detail: "Third-party organic certification adds +5 (total certification bonuses are capped at +8 to prevent label stacking)."
            }
          ],
          callout: "Routine & Pantry Lift: Swapping to a 2-ingredient roasted hazelnut spread lifts your household pantry clean score by +44 pts (86/100 Excellent)."
        },
        additivesOnly: {
          score: 66,
          grade: "Good",
          gradeKey: "good",
          confidence: "92% confidence (±3 pts)",
          coverage: "Additives-Only Lens active",
          deductions: [
            {
              name: "NOVA Group 4 — Ultra-processed",
              source: "NOVA (Unicamp) · Processing classification",
              pts: "-35",
              kind: "penalty",
              detail: "NOVA processing level remains scored under the Additives-Only Lens."
            },
            {
              name: "E322 / E476 Emulsifier blend",
              source: "Food Additive Catalog · Cited additive check",
              pts: "-4",
              kind: "warn",
              detail: "Macro deductions (Nutri-Score -18 and Nutrient Levels -6) are omitted so healthy whole fats like olive oil or nut butter are judged on purity, not calories."
            },
            {
              name: "Certified Organic Cocoa",
              source: "Open Food Facts Labels · Bonus cap +8",
              pts: "+5",
              kind: "bonus",
              detail: "Third-party organic certification adds +5 (capped at +8 across all certifications)."
            }
          ],
          callout: "Additives-Only Lens neutralizes dose-blind fat and calorie penalties on single-ingredient foods like extra-virgin olive oil, cheese, and nuts."
        }
      },
      cosmetic: {
        title: "Daily Peptide Glow Face Serum",
        subtitle: "Cosmetics (INCI) · Leave-on face care · Illustrative sample",
        hasLens: false,
        standard: {
          score: 75,
          grade: "Good",
          gradeKey: "good",
          confidence: "91% confidence (±4 pts)",
          coverage: "18/19 INCI tokens matched",
          deductions: [
            {
              name: "BHT (Butylated Hydroxytoluene)",
              source: "EU CosIng Annex III · Regulatory (×1.10)",
              pts: "-14",
              kind: "penalty",
              detail: "Concentration-restricted antioxidant under EU Reg 1223/2009 Annex III; strongest hazard per kind applies (never double-counted across registries)."
            },
            {
              name: "Parfum / Fragrance (Linalool, Limonene)",
              source: "EU Reg 1223/2009 · Contact allergen list (×1.10)",
              pts: "-8",
              kind: "warn",
              detail: "Declared fragrance allergens flagged for sensitive skin and cross-product stacking."
            },
            {
              name: "Phenoxyethanol",
              source: "EU CosIng Annex V · Permitted preservative ≤1%",
              pts: "-6",
              kind: "warn",
              detail: "Permitted up to 1.0% in cosmetics; weighted conservatively by concentration-proxy rank on the INCI list."
            },
            {
              name: "Cruelty-Free Verified",
              source: "Certification Bonus · Vegan / Cruelty-Free pool",
              pts: "+3",
              kind: "bonus",
              detail: "Adds +3 in the combined vegan/cruelty-free bonus pool (total certifications capped at +8)."
            }
          ],
          callout: "Routine Conflict Preview: Pairing this serum with an AHA/BHA night exfoliant + Retinol 0.5% triggers a barrier-irritation interaction alert and duplicate Limonene stacking across 3 daily products."
        }
      },
      pet: {
        title: "Adult Salmon & Pea Dry Dog Food",
        subtitle: "Pet Food (Canine) · Illustrative sample",
        hasLens: false,
        standard: {
          score: 54,
          grade: "Fair",
          gradeKey: "fair",
          confidence: "86% confidence (±5 pts)",
          coverage: "14/16 ingredients resolved",
          deductions: [
            {
              name: "BHA (E320) Synthetic Antioxidant",
              source: "EU Feed Additives / Regulatory Watch (×1.10)",
              pts: "-22",
              kind: "penalty",
              detail: "Synthetic preservative under regulatory restriction scrutiny; industrial GHS workplace codes are excluded on edible products so only dietary-relevant citations score."
            },
            {
              name: "Sodium Nitrite (E250)",
              source: "Food Additive Catalog · Nitrosamine concern",
              pts: "-12",
              kind: "warn",
              detail: "Preservative salt flagged for nitrosamine formation risk in processed meat and fish meals."
            },
            {
              name: "Allura Red AC (E129)",
              source: "Food Additive Catalog · Synthetic dye",
              pts: "-6",
              kind: "warn",
              detail: "Cosmetic kibble colorant with zero nutritional benefit for dogs or cats."
            },
            {
              name: "Propylene Glycol (Humectant)",
              source: "FDA 21 CFR / Pet Safety Rule · Species-aware check",
              pts: "-6",
              kind: "warn",
              detail: "Flagged for pet-specific sensitivity; prohibited in cat food under FDA 21 CFR 589.1001."
            }
          ],
          callout: "Pareto Cleaner Swap: 3 verified salmon kibbles using mixed tocopherols (Vitamin E) instead of BHA score 88–94/100 with zero artificial dyes."
        }
      }
    };

    var activeCategory = "food";
    var additivesOnly = false;
    var circumference = 2 * Math.PI * 36;

    var tabButtons = explorer.querySelectorAll("[role='tab']");
    var arcEl = explorer.querySelector("[data-score-arc]");
    var numEl = explorer.querySelector("[data-score-num]");
    var titleEl = explorer.querySelector("[data-product-title]");
    var subEl = explorer.querySelector("[data-product-sub]");
    var gradeEl = explorer.querySelector("[data-grade-pill]");
    var confEl = explorer.querySelector("[data-confidence-pill]");
    var covEl = explorer.querySelector("[data-coverage-pill]");
    var lensRow = explorer.querySelector("[data-lens-row]");
    var lensToggle = explorer.querySelector("[data-lens-toggle]");
    var listEl = explorer.querySelector("[data-deductions-list]");
    var calloutTextEl = explorer.querySelector("[data-callout-text]");

    var GRADE_COLORS = {
      excellent: "var(--grade-excellent)",
      good: "var(--grade-good)",
      fair: "var(--grade-fair)",
      poor: "var(--grade-poor)",
      bad: "var(--grade-bad)"
    };

    function renderExplorer() {
      var sample = SAMPLES[activeCategory];
      var state = sample.hasLens && additivesOnly ? sample.additivesOnly : sample.standard;

      titleEl.textContent = sample.title;
      subEl.textContent = sample.subtitle;
      numEl.textContent = String(state.score);

      if (arcEl) {
        arcEl.style.strokeDasharray = String(circumference);
        var offset = circumference * (1 - state.score / 100);
        arcEl.style.strokeDashoffset = String(offset);
        arcEl.style.stroke = GRADE_COLORS[state.gradeKey] || "var(--primary)";
      }

      gradeEl.textContent = state.grade;
      gradeEl.className = "pill pill--" + state.gradeKey;
      confEl.textContent = state.confidence;
      covEl.textContent = state.coverage;

      if (lensRow) {
        lensRow.hidden = !sample.hasLens;
      }
      if (lensToggle) {
        lensToggle.setAttribute("aria-checked", additivesOnly ? "true" : "false");
      }

      listEl.innerHTML = "";
      state.deductions.forEach(function (item, idx) {
        var li = document.createElement("li");
        li.className = "deduction-item";

        var detailId = "deduction-detail-" + activeCategory + "-" + idx;
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "deduction-btn";
        btn.setAttribute("aria-expanded", idx === 0 ? "true" : "false");
        btn.setAttribute("aria-controls", detailId);

        var left = document.createElement("span");
        var nameSpan = document.createElement("span");
        nameSpan.className = "deduction-name";
        nameSpan.textContent = item.name;
        var srcSpan = document.createElement("span");
        srcSpan.className = "deduction-source";
        srcSpan.textContent = item.source;
        left.appendChild(nameSpan);
        left.appendChild(srcSpan);

        var pts = document.createElement("span");
        pts.className = "deduction-pts deduction-pts--" + item.kind;
        pts.textContent = item.pts;

        btn.appendChild(left);
        btn.appendChild(pts);

        var detail = document.createElement("div");
        detail.id = detailId;
        detail.className = "deduction-detail";
        detail.hidden = idx !== 0;
        detail.textContent = item.detail;

        btn.addEventListener("click", function () {
          var expanded = btn.getAttribute("aria-expanded") === "true";
          btn.setAttribute("aria-expanded", expanded ? "false" : "true");
          detail.hidden = expanded;
        });

        li.appendChild(btn);
        li.appendChild(detail);
        listEl.appendChild(li);
      });

      if (calloutTextEl) {
        calloutTextEl.textContent = state.callout;
      }
    }

    function selectCategory(cat) {
      activeCategory = cat;
      tabButtons.forEach(function (btn) {
        var isSelected = btn.getAttribute("data-category") === cat;
        btn.setAttribute("aria-selected", isSelected ? "true" : "false");
        btn.setAttribute("tabindex", isSelected ? "0" : "-1");
      });
      renderExplorer();
    }

    tabButtons.forEach(function (btn, index) {
      btn.addEventListener("click", function () {
        selectCategory(btn.getAttribute("data-category"));
      });
      btn.addEventListener("keydown", function (e) {
        var nextIndex = null;
        if (e.key === "ArrowRight") nextIndex = (index + 1) % tabButtons.length;
        else if (e.key === "ArrowLeft") nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
        else if (e.key === "Home") nextIndex = 0;
        else if (e.key === "End") nextIndex = tabButtons.length - 1;
        if (nextIndex !== null) {
          e.preventDefault();
          tabButtons[nextIndex].focus();
          selectCategory(tabButtons[nextIndex].getAttribute("data-category"));
        }
      });
    });

    if (lensToggle) {
      lensToggle.addEventListener("click", function () {
        additivesOnly = !additivesOnly;
        renderExplorer();
      });
    }

    renderExplorer();
  }

  /* ------------------------------------------------------------------------
     4. Sticky Mobile CTA & Gentle Scroll Reveals via IntersectionObserver
     ------------------------------------------------------------------------ */
  var stickyBar = document.querySelector("[data-sticky-cta]");
  var heroSentinel = document.querySelector("[data-hero-sentinel]");
  if (stickyBar && heroSentinel && "IntersectionObserver" in window) {
    document.body.classList.add("has-sticky-cta");
    var stickyObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          stickyBar.classList.toggle("is-visible", !entry.isIntersecting);
        });
      },
      { threshold: 0.05 }
    );
    stickyObs.observe(heroSentinel);
  }

  var reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealNodes = document.querySelectorAll("[data-reveal]");
  if (revealNodes.length > 0 && !reduceMotion && "IntersectionObserver" in window) {
    root.classList.add("js-ready");
    var revealObs = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -48px 0px", threshold: 0.05 }
    );
    revealNodes.forEach(function (node) {
      revealObs.observe(node);
    });
  }
})();
