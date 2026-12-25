(function () {
  const cfg = window.LEADGEN_CONFIG || {};

  function estimateGasTest(propType, units, yearsSince) {
    const u = Math.max(1, Math.min(500, Number(units) || 1));
    const yrs = Number(yearsSince);
    const overdue = yrs >= 3 || isNaN(yrs);
    const bomberosFee = 50; // Tasa oficial BCBRP por trámite/inspección

    let minTech = 120;
    let maxTech = 200;
    if (propType === "ph_completo") {
      // PH towers: base trunk/manifold + per-apartment line certification
      minTech = Math.round((450 + u * 35) / 50) * 50;
      maxTech = Math.round((750 + u * 65) / 50) * 50;
    } else if (propType === "restaurante") {
      // Commercial kitchens / NFPA 54-58 lines
      minTech = Math.round((250 + u * 45) / 25) * 25;
      maxTech = Math.round((450 + u * 80) / 25) * 25;
    } else if (propType === "industrial") {
      minTech = Math.round((650 + u * 75) / 50) * 50;
      maxTech = Math.round((1200 + u * 130) / 50) * 50;
    } else {
      // Apartamento individual o casa
      minTech = 95 + (u > 2 ? (u - 2) * 20 : 0);
      maxTech = 175 + (u > 2 ? (u - 2) * 35 : 0);
    }

    return {
      overdue,
      bomberosFee,
      minTotal: minTech + bomberosFee,
      maxTotal: maxTech + bomberosFee,
      units: u
    };
  }

  window.estimatePanamaGasTest = estimateGasTest;

  function getLang() {
    const saved = localStorage.getItem("gas_lang");
    if (saved === "es" || saved === "en") return saved;
    return cfg.defaultLang || "es";
  }

  function setLang(lang) {
    localStorage.setItem("gas_lang", lang);
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-en]").forEach((el) => {
      const txt = el.getAttribute("data-" + lang);
      if (txt !== null) el.textContent = txt;
    });
    document.querySelectorAll("[data-placeholder-en]").forEach((el) => {
      const ph = el.getAttribute("data-placeholder-" + lang);
      if (ph !== null) el.setAttribute("placeholder", ph);
    });
    document.querySelectorAll(".lang-toggle button").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === lang);
    });
    refreshCalc();
  }

  function refreshCalc() {
    const typeEl = document.getElementById("propType");
    const unitsEl = document.getElementById("units");
    const yrsEl = document.getElementById("yearsSince");
    if (!typeEl || !unitsEl || !yrsEl) return;

    const lang = getLang();
    const res = estimateGasTest(typeEl.value, unitsEl.value, yrsEl.value);
    const box = document.getElementById("calcBox");
    box.classList.toggle("ok", !res.overdue);

    document.getElementById("calcStatus").textContent = res.overdue
      ? (lang === "es" ? "ALERTA: PRUEBA VENCIDA / OBLIGATORIA (NORMA 3 AÑOS BCBRP)" : "ALERT: MANDATORY / OVERDUE (3-YEAR BCBRP RULE)")
      : (lang === "es" ? "PREVENTIVO / RENOVACIÓN PROGRAMADA (NFPA 54/58)" : "PREVENTIVE / SCHEDULED RENEWAL (NFPA 54/58)");

    document.getElementById("calcPrice").textContent = `$${res.minTotal.toLocaleString()} – $${res.maxTotal.toLocaleString()} USD`;
    document.getElementById("calcSub").textContent = lang === "es"
      ? `Incluye estimado técnico idóneo Tipo A + tasa oficial Bomberos ($${res.bomberosFee}). Prueba con nitrógeno/aire comprimido (prohibido GLP/oxígeno).`
      : `Includes Type-A licensed technician estimate + official Bomberos fee ($${res.bomberosFee}). Tested with nitrogen/compressed air per NFPA 54.`;
  }

  function makeLeadId() {
    const ymd = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    return `${cfg.leadPrefix || "GAS"}-${ymd}-${rand}`;
  }

  function getUtms() {
    const p = new URLSearchParams(window.location.search);
    return {
      utm_source: p.get("utm_source") || "direct",
      utm_medium: p.get("utm_medium") || "organic",
      utm_campaign: p.get("utm_campaign") || window.location.pathname
    };
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const lang = getLang();
    const consent = document.getElementById("ley81Consent");
    if (!consent || !consent.checked) {
      alert(lang === "es"
        ? "Debes marcar el consentimiento de la Ley 81 de 2019 para conectar tu solicitud con un instalador idóneo Tipo A."
        : "Please accept the Panama Law 81 (2019) consent checkbox to match with a Type-A licensed gas specialist.");
      return;
    }

    const propType = document.getElementById("propType").value;
    const units = document.getElementById("units").value;
    const yrs = document.getElementById("yearsSince").value;
    const est = estimateGasTest(propType, units, yrs);
    const estStr = `$${est.minTotal.toLocaleString()} - $${est.maxTotal.toLocaleString()} USD`;
    const leadId = makeLeadId();

    const payload = {
      lead_id: leadId,
      vertical: cfg.vertical || "gas_hermeticidad",
      language: lang,
      page_url: window.location.href,
      utms: getUtms(),
      q1_profile: propType,
      q2_zone: document.getElementById("zone").value,
      units_count: Number(units),
      years_since_last_test: yrs,
      q3_outcome: document.getElementById("urgency").value,
      q4_blocker: document.getElementById("provider").value,
      q5_budget: estStr,
      estimated_range: estStr,
      contact_name: document.getElementById("fullName").value.trim(),
      contact_whatsapp: document.getElementById("phone").value.trim(),
      contact_email: document.getElementById("email").value.trim(),
      ley81_consent: true,
      submitted_at: new Date().toISOString()
    };

    if (cfg.webhookUrl) {
      try {
        await fetch(cfg.webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      } catch (err) {
        console.warn("Webhook fallback:", err);
      }
    }

    const msg = lang === "es"
      ? `Hola, solicito cotización de Prueba de Hermeticidad de Gas (${leadId}).\nNombre: ${payload.contact_name}\nTipo: ${propType} (${units} unidades/salidas)\nZona: ${payload.q2_zone}\nProveedor gas: ${payload.q4_blocker}\nUrgencia: ${payload.q3_outcome}\nEstimado: ${estStr}`
      : `Hi, requesting a Panama BCBRP Gas Hermeticity Test quote (${leadId}).\nName: ${payload.contact_name}\nType: ${propType} (${units} units/outlets)\nZone: ${payload.q2_zone}\nGas supplier: ${payload.q4_blocker}\nUrgency: ${payload.q3_outcome}\nEstimate: ${estStr}`;

    const waUrl = `https://wa.me/${cfg.whatsappNumber}?text=${encodeURIComponent(msg)}`;
    const panel = document.getElementById("resultPanel");
    if (panel) {
      panel.innerHTML = lang === "es"
        ? `<strong>Solicitud registrada (${leadId}).</strong> Rango estimado: <strong>${estStr}</strong>.<br>Toca abajo para coordinar visita con técnico idóneo Tipo A por WhatsApp:<br><a class="wa-link" href="${waUrl}" target="_blank" rel="noopener">Coordinar Prueba por WhatsApp →</a>`
        : `<strong>Request logged (${leadId}).</strong> Estimate: <strong>${estStr}</strong>.<br>Tap below to schedule a licensed Type-A technician on WhatsApp:<br><a class="wa-link" href="${waUrl}" target="_blank" rel="noopener">Schedule Gas Test on WhatsApp →</a>`;
      panel.classList.add("show");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".lang-toggle button").forEach((b) =>
      b.addEventListener("click", () => setLang(b.getAttribute("data-lang-btn")))
    );
    const pageZone = document.body.getAttribute("data-default-zone");
    const z = document.getElementById("zone");
    if (pageZone && z) z.value = pageZone;

    ["propType", "units", "yearsSince"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) { el.addEventListener("input", refreshCalc); el.addEventListener("change", refreshCalc); }
    });
    const form = document.getElementById("gasForm");
    if (form) form.addEventListener("submit", handleSubmit);
    setLang(getLang());
  });
})();
