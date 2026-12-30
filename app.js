(function () {
  const cfg = window.LEADGEN_CONFIG || {};
  if (cfg.leadPrefix !== "GAS" || !/^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) || !["es","en"].includes(cfg.defaultLang) || cfg.webhookUrl) return;

  function estimateGasTest(propType, units, yearsSince) {
    const u = Math.max(1, Math.min(500, Number(units) || 1));
    const yrs = Number(yearsSince);
    const overdue = yrs === 3; // Legacy indicator only for the explicit three-year option. Code 4 includes unknown dates.
    const budgetAllowance = 50; // Budget assumption only. Keep the legacy API property below.

    let minTech = 120;
    let maxTech = 200;
    if (propType === "ph_completo") {
      // PH towers: base trunk/manifold + per-apartment allowance
      minTech = Math.round((450 + u * 35) / 50) * 50;
      maxTech = Math.round((750 + u * 65) / 50) * 50;
    } else if (propType === "restaurante") {
      // Commercial kitchens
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
      bomberosFee: budgetAllowance,
      minTotal: minTech + budgetAllowance,
      maxTotal: maxTech + budgetAllowance,
      units: u
    };
  }

  window.estimatePanamaGasTest = estimateGasTest;


  // The calculator stays usable in browsers where storage is unavailable.
  let language = cfg.defaultLang;
  try {
    const saved = localStorage.getItem("gas_lang");
    if (saved === "es" || saved === "en") language = saved;
  } catch (_) { /* Session-only language. */ }
  function getLang() { return language; }
  function addUI() {
    const style = document.createElement("style");
    style.textContent = `.hero-grid > *, .field, .two-col > *, .estimate-top > *, .tl-top > *, .card {min-width:0}
.card, .hero, footer {overflow-wrap:anywhere}
.card {scroll-margin-block-start:90px}
:where(input, select, .result-panel, .wa-link, .btn-primary) {scroll-margin-block-start:100px}
.form-note {font-size:.87rem}
.consent-row {cursor:pointer;font-size:.91rem;line-height:1.48;color:#243348}
.consent-row input {height:21px;width:21px;accent-color:#0e594b}
.result-panel {overflow-wrap:anywhere;scroll-margin:96px 0 18px}
.result-panel.show {padding:17px;background:#f0fdf8;border-color:#97cbb6;color:#133a2f}
.result-panel strong {font-size:1.06rem}
.result-panel p {margin:7px 0 0}
.result-panel .wa-link {display:block;text-align:center;padding:14px 12px;color:white;background:#066449;border-radius:9px;font-weight:750}
.result-panel .wa-link:hover {background:#004c37}
.result-panel details {margin-top:12px}
.result-panel summary {cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.result-panel .draft-preview {white-space:pre-wrap;font:inherit;font-size:.86rem;margin:10px 0 0}
#coverage {padding:12px;background:#fff4db;border-radius:8px;font-size:.9rem;color:#734705}
[hidden] {display:none !important}
a.quote-jump {display:inline-flex;align-items:center;justify-content:center;gap:15px;min-height:48px;font-size:1rem;padding:12px 17px;margin:0 0 20px;background:#f4fbff;color:#14213d;font-weight:750;border-radius:10px;text-decoration:none}
a.quote-jump:hover {background:#d2e8ed}
:where(a,button,input,select,summary):focus-visible {outline:3px solid #2881ca;outline-offset:3px}
@media (max-width:880px){
  .hero-grid,.two-col {grid-template-columns:minmax(0,1fr)}
  .hero {padding:30px 0}
  .brand {font-size:.94rem}
  .brand-badge {flex-shrink:0}
  .lang-toggle {display:flex;flex-shrink:0}
  .lang-toggle button {min-height:38px;min-width:39px}
  .nav-row {gap:8px}
  .card {padding:18px}
  .card input,.card select {max-width:100%;font-size:16px!important}
  .card select,.card input:not([type=checkbox]) {min-height:46px}
  .card .estimate-top,.card .tl-top {flex-wrap:wrap}
  .card .estimate-price,.card .tl-price {white-space:normal}
  .zone-chips a {overflow-wrap:anywhere;max-width:100%}
  .band .container {overflow-x:auto}
  .hero p.lead {font-size:1rem;margin-bottom:17px}
  .hero .quote-jump {width:100%}
  .hero .trust-pills {gap:8px}
  table.pricing-table td,table.pricing-table th {padding:10px 7px;font-size:.86rem;overflow-wrap:anywhere}
}
@media (max-width:390px){
  .container {padding-left:15px;padding-right:15px}
  .card {padding:14px}
  .hero h1 {font-size:1.8rem}
}
@media (prefers-reduced-motion:reduce){html {scroll-behavior:auto}}
`;
    document.head.append(style);
    const lead = document.querySelector(".hero .lead");
    if (lead) {
      const jump = document.createElement("a");
      jump.className = "quote-jump";
      jump.href = "#" + document.querySelector(".hero .card").id;
      jump.dataset.es = "Ver estimación y pedir cotización ↓";
      jump.dataset.en = "See estimate and request a quote ↓";
      lead.after(jump);
    }
  }
  // Classify this document before language normalization. Keep only closed codes
  // in memory. A tagged link or referring host is a hint, never proof of a sale.
  function taggedSource() {
    const tags = new URLSearchParams(location.search).getAll("utm_source");
    const allowed = ["facebook", "instagram", "reddit", "whatsapp", "google", "email", "partner", "qr", "direct", "share", "related", "facebook-expats", "facebook-coronado", "facebook-g01", "facebook-g02", "facebook-g03"];
    return tags.length === 1 && allowed.includes(tags[0]) ? "tag-" + tags[0] : "";
  }
  function referringSource() {
    if (!document.referrer) return "unknown";
    const ref = new URL(document.referrer);
    if (!["https:", "http:"].includes(ref.protocol) || ref.username || ref.password) return "unknown";
    const host = ref.hostname.replace(/\.$/, "");
    const belongsTo = domain => host === domain || host.endsWith("." + domain);
    const own = [location.hostname.replace(/\.$/, ""), "panamapetimport.com", "panamapropertyinspect.com",
                 "hermeticidadgaspanama.com", "jpserr17.github.io"];
    if (!host || own.some(belongsTo)) return "unknown";
    const google = ["google.com", "google.com.pa", "google.ca", "google.es", "google.co.uk",
                    "google.com.mx", "google.com.co", "google.com.ar", "google.com.br"];
    if (google.some(belongsTo)) return "ref-google";
    if (belongsTo("bing.com")) return "ref-bing";
    if (belongsTo("facebook.com") || belongsTo("fb.com")) return "ref-facebook";
    if (belongsTo("instagram.com")) return "ref-instagram";
    if (belongsTo("reddit.com") || belongsTo("redd.it")) return "ref-reddit";
    if (belongsTo("chatgpt.com") || host === "chat.openai.com") return "ref-chatgpt";
    return "ref-other";
  }
  function sourceLine() {
    const pages = ["ciudad-de-panama", "costa-del-este", "san-francisco", "panama-oeste"];
    const path = location.pathname;
    const page = ["/", "/index", "/index.html"].includes(path) ? "home" :
      pages.find(slug => path === "/" + slug || path === "/" + slug + ".html") || "unknown";
    let channel = "unknown";
    try { channel = taggedSource() || referringSource(); } catch (_) { /* Signal unavailable. */ }
    return "[SRC-V1|" + channel + "|" + page + "]";
  }
  const requestSource = sourceLine();

  // Language is the only shareable option. Never copy arbitrary query data.
  let renderedSearch;
  function linkLanguage() {
    if (location.search === "?lang=es") return "es";
    if (location.search === "?lang=en") return "en";
    // Preserve an explicit language on a tagged inbound link, never the tag itself.
    const lang = location.search.match(/(?:^\?|&)lang=(en|es)(?:&|$)/);
    if (lang && typeof URLSearchParams !== "undefined" &&
        new URLSearchParams(location.search).getAll("lang").length === 1 && taggedSource()) return lang[1];
    return "";
  }
  function syncLanguageLinks(lang, selected) {
    const suffix = selected || linkLanguage() || lang !== cfg.defaultLang ? "?lang=" + lang : "";
    const pages = ["/", "ciudad-de-panama.html", "costa-del-este.html", "san-francisco.html", "panama-oeste.html"];
    for (const a of document.querySelectorAll("a.brand, .zone-chips a, footer a")) {
      const page = (a.getAttribute("href") || "").split("?")[0];
      if (pages.includes(page)) a.setAttribute("href", page + suffix);
    }
    // The canonical tag always stays query-free. No request or redirect.
    try {
      const page = new URL(document.querySelector('link[rel="canonical"]').href).pathname;
      const aliases = page === "/" ? ["/", "/index", "/index.html"] : [page, page.slice(0, -5)];
      if (!aliases.includes(location.pathname)) return;
      const hash = ["#normativa", "#precios", "#zonas", "#faq", "#calculadora"].includes(location.hash) ? location.hash : "";
      if (suffix !== location.search || hash !== location.hash) {
        history.replaceState(history.state, "", page + suffix + hash);
      }
    } catch (_) { /* Sharing via the internal links still works without history access. */ }
  }

  // The share controls never read a form, the current query, or a WhatsApp draft.
  function installSharing(lang) {
    const panel = document.querySelector(".share-tool");
    if (!panel) return;
    const allowed = ["https://hermeticidadgaspanama.com/", "https://hermeticidadgaspanama.com/ciudad-de-panama.html", "https://hermeticidadgaspanama.com/costa-del-este.html", "https://hermeticidadgaspanama.com/san-francisco.html", "https://hermeticidadgaspanama.com/panama-oeste.html"];
    const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
    if (!allowed.includes(canonical)) return;
    const url = canonical + "?lang=" + lang + "&utm_source=share";
    const es = lang === "es";
    const other = document.querySelector(".related-tool");
    if (other) other.href = other.dataset.destination + "?lang=" + lang + "&utm_source=related";
    const native = panel.querySelector(".send-link");
    const copy = panel.querySelector(".copy-link");
    const feedback = panel.querySelector("output");
    const manual = panel.querySelector("input");
    manual.value = url;
    manual.setAttribute("aria-label", es ? "Enlace público" : "Public link");
    manual.hidden = true;
    feedback.textContent = "";
    function showLink() {
      manual.hidden = false;
      manual.focus();
      manual.select();
      feedback.textContent = es ? "Selecciona Copiar en tu dispositivo." : "Choose Copy on your device.";
    }
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(url);
        feedback.textContent = es ? "Enlace copiado." : "Link copied.";
        manual.hidden = true;
      } catch (_) { showLink(); }
    };
    native.hidden = typeof navigator.share !== "function";
    native.onclick = async () => {
      feedback.textContent = "";
      try { await navigator.share({url}); }
      catch (error) { if (error?.name !== "AbortError") showLink(); }
    };
    panel.hidden = false;
  }

  function setLang(lang, selected = false) {
    if (lang !== "es" && lang !== "en") return;
    syncLanguageLinks(lang, selected);
    renderedSearch = location.search;
    language = lang;
    if (selected) try { localStorage.setItem("gas_lang", lang); } catch (_) { /* Optional. */ }
    document.documentElement.lang = lang;
    try { installSharing(lang); } catch (_) { /* Optional sharing must not prevent a quote. */ }
    const meta = document.querySelector('meta[name="description"]');
    if (meta?.getAttribute("data-meta-" + lang)) meta.content = meta.getAttribute("data-meta-" + lang);
    document.querySelector(".lang-toggle")?.setAttribute("aria-label", lang === "es" ? "Idioma" : "Language");
    document.querySelectorAll("[data-safety-lang]").forEach((el) => {
      el.hidden = el.lang !== lang;
    });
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
      btn.setAttribute("aria-pressed", String(btn.dataset.langBtn === lang));
    });
    showUI(lang);
    refreshCalc();
  }

  function refreshCalc() {
    const typeEl = document.getElementById("propType");
    const unitsEl = document.getElementById("units");
    const yrsEl = document.getElementById("yearsSince");
    if (!typeEl || !unitsEl || !yrsEl) return;

    const lang = getLang();
    const res = estimateGasTest(typeEl.value, unitsEl.value, yrsEl.value);
    // The date selector cannot establish compliance or certificate validity.
    const text = yrsEl.value === "3"
      ? (lang === "es" ? "Han pasado tres años. Consulta cuándo corresponde la próxima prueba." : "It has been three years. Ask when the next test is due.")
      : yrsEl.value === "2"
        ? (lang === "es" ? "Revisa la fecha del último informe." : "Check the date on the last report.")
        : (lang === "es" ? "Confirma la fecha de la última prueba con el profesional." : "Confirm the date of the last test with the professional.");
    document.getElementById("calcStatus").textContent = text;
    document.getElementById("calcPrice").textContent = `$${res.minTotal.toLocaleString()} – $${res.maxTotal.toLocaleString()} USD`;
    document.getElementById("calcSub").textContent = lang === "es"
      ? "El cálculo supone USD 50 para posibles gastos. Pide al profesional un desglose y confirma el total."
      : "The estimate assumes USD 50 for possible expenses. Ask the professional for a breakdown and confirm the total.";
  }

  // Only a WhatsApp message received from the requester can create a case.
  const PREFIX = "GAS";
  const FIELDS = {"propType":["ph_completo","restaurante","apartamento_casa","industrial"],"yearsSince":["4","3","2"],"zone":["Ciudad de Panamá (San Francisco / Punta Pacífica / Marbella)","Costa del Este / Santa María / Chanis","Casco Viejo / Bella Vista / El Cangrejo / Obarrio","Panamá Oeste (Costa Verde / Arraiján / La Chorrera)","Coronado / Playas / Interior"],"urgency":["Inspección de Bomberos / Permiso pendiente (Urgente)","Renovación trienal obligatoria del PH / Restaurante","Corte o reconexión con Tropigas / Panagas","Requisito de aseguradora o junta directiva"],"provider":["Tropigas","Panagas","Tanque propio / Otro"]};
  const SPEC = {"es":{"start":"Hola, solicito una cotización de hermeticidad de gas","fields":[{"id":"propType","label":"Inmueble","values":["PH completo","Restaurante o cocina comercial","Apartamento o casa","Hotel o industria"]},{"id":"units","label":"Unidades o salidas"},{"id":"yearsSince","label":"Última prueba","values":["Más de 3 años o sin constancia","Hace 3 años","Hace menos de 3 años"]},{"id":"zone","label":"Zona","values":["Ciudad de Panamá","Costa del Este o Santa María","Bella Vista, Obarrio o Casco Viejo","Panamá Oeste","Coronado o interior"]},{"id":"urgency","label":"Motivo","values":["Inspección de Bomberos o permiso","Renovación","Corte o reconexión","Aseguradora o junta directiva"]},{"id":"provider","label":"Distribuidora","values":["Tropigas","Panagas","Tanque propio u otra"]}],"marker":"[GAS-V1|es] ","terms":"Autorizo a Red Hermeticidad Gas Panamá a compartir mi número de WhatsApp y los datos de esta consulta con Incergas únicamente para contactarme, confirmar cobertura y cotizar la prueba de gas.","review_zones":["Panamá Oeste","Coronado o interior"]},"en":{"start":"Hi, I would like a gas tightness test quote","fields":[{"id":"propType","label":"Property","values":["Entire condo building","Restaurant or commercial kitchen","Apartment or house","Hotel or industrial facility"]},{"id":"units","label":"Units or outlets"},{"id":"yearsSince","label":"Last test","values":["Over 3 years ago or no record","3 years ago","Under 3 years ago"]},{"id":"zone","label":"Area","values":["Panama City","Costa del Este or Santa María","Bella Vista, Obarrio or Casco Viejo","Panama West","Coronado or interior"]},{"id":"urgency","label":"Reason","values":["Fire department inspection or permit","Renewal","Disconnection or reconnection","Insurer or board"]},{"id":"provider","label":"Supplier","values":["Tropigas","Panagas","Private tank or other"]}],"marker":"[GAS-V1|en] ","terms":"I authorize Panama Gas Certification Network to share my WhatsApp number and these inquiry details with Incergas only to contact me, confirm coverage and quote the gas test.","review_zones":["Panama West","Coronado or interior"]}};
  let draft;
  const form = document.getElementById("gasForm");
  const consent = form.querySelector("#ley81Consent");
  const statement = consent.closest("label").querySelector("span");
  const panel = document.getElementById("resultPanel");
  const status = document.createElement("p");
  status.id = "coverage";
  status.setAttribute("role","status");
  status.hidden = true;
  consent.closest("label").before(status);

  function newRef() {
    const date = new Date(Date.now() - 5 * 3600000).toISOString().slice(0,10).replace(/-/g,"");
    const suffix = Array.from(crypto.getRandomValues(new Uint8Array(4)), n => n.toString(16).padStart(2,"0")).join("").toUpperCase();
    return PREFIX + "-" + date + "-" + suffix;
  }

  function invalidate() {
    draft = null;
    consent.checked = false;
    panel.replaceChildren();
    panel.classList.remove("show");
  }

  function showUI(lang) {
    invalidate();
    const spec = SPEC[lang];
    for (const field of spec.fields) {
      const el = form.querySelector("#" + field.id);
      if (el.options) for (const opt of el.options) {
        const idx = FIELDS[field.id].indexOf(opt.value);
        if (idx >= 0) opt.textContent = field.values[idx];
      }
    }
    updateCoverage();
  }

  function updateCoverage() {
    const lang = getLang();
    const idx = FIELDS.zone.indexOf(form.querySelector("#zone").value);
    const zone = SPEC[lang].fields.find(f => f.id === "zone").values[idx];
    status.hidden = !SPEC[lang].review_zones.includes(zone);
    status.textContent = status.hidden ? "" : lang === "es"
      ? "Cobertura por confirmar. Revisaremos la zona antes de compartir tu solicitud. No hay visita reservada."
      : "Coverage needs review. We will check the area before sharing this request. No visit is booked.";
  }

  function snapshot() {
    const lang = getLang();
    const spec = SPEC[lang];
    if (!consent.checked || !form.checkValidity() || statement.textContent !== spec.terms ||
        !/^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) || cfg.leadPrefix !== PREFIX || cfg.webhookUrl) return null;
    const lines = [];
    for (const {id, label, values} of spec.fields) {
      const el = form.querySelector("#" + id);
      let value;
      if (id === "units") {
        const n = Number(el.value);
        if (!Number.isInteger(n) || n < 1 || n > 500) return null;
        value = String(n);
      } else {
        const i = FIELDS[id].indexOf(el.value);
        if (i < 0 || el.selectedOptions[0]?.textContent !== values[i]) return null;
        value = values[i];
      }
      lines.push(label + ": " + value);
    }
    return [lang, cfg.whatsappNumber, ...lines].join("\n");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const lang = getLang();
    const spec = SPEC[lang];
    const es = lang === "es";
    const key = snapshot();
    if (!key || (draft && draft.key !== key)) {
      invalidate();
      panel.textContent = es ? "Revisa los datos y vuelve a confirmar el permiso." : "Check your details and confirm consent again.";
      panel.classList.add("show");
      return;
    }
    if (!draft) draft = {key, id:newRef()};
    const {id} = draft;
    const msg = [spec.start + " (" + id + ").", ...key.split("\n").slice(2), requestSource, spec.marker + spec.terms].join("\n");
    const title = document.createElement("strong");
    title.textContent = es ? "Falta enviar el WhatsApp" : "One step left. Send the message";
    const info = document.createElement("p");
    info.textContent = es
      ? "Abre WhatsApp, revisa el borrador y pulsa Enviar. La solicitud " + id + " aún no se ha enviado."
      : "Open WhatsApp, review the draft and tap Send. Request " + id + " has not been sent yet.";
    const link = document.createElement("a");
    link.className = "wa-link";
    link.textContent = es ? "Revisar en WhatsApp →" : "Review in WhatsApp →";
    link.href = "https://wa.me/" + cfg.whatsappNumber + "?text=" + encodeURIComponent(msg);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    function check(ev) {
      if (draft?.id !== id || snapshot() !== key) {
        ev.preventDefault();
        link.removeAttribute("href");
        invalidate();
      }
    }
    link.addEventListener("click",check);
    link.addEventListener("auxclick",check);
    const details = document.createElement("details");
    const label = document.createElement("summary");
    label.textContent = es ? "Ver el mensaje completo" : "Read full message";
    const preview = document.createElement("p");
    preview.className = "draft-preview";
    preview.textContent = msg;
    details.append(label,preview);
    panel.replaceChildren(title,info,link,details);
    panel.tabIndex = -1;
    panel.classList.add("show");
    panel.focus({preventScroll:true});
    panel.scrollIntoView({block:"nearest",behavior:"instant"});
  }

  document.addEventListener("DOMContentLoaded", () => {
    // No name, telephone, email, document URL or free text is needed for intake.
    for (const id of ["fullName","phone","email","notes"]) {
      const box = form.querySelector("#"+id)?.closest(".field");
      const row = box?.closest(".two-col");
      box?.remove();
      if (row && !row.querySelector(".field")) row.remove();
    }
    const button = form.querySelector("button[type=submit]");
    button.dataset.es = "Preparar mensaje de WhatsApp →";
    button.dataset.en = "Prepare WhatsApp message →";
    const note = form.querySelector(".form-note");
    note.dataset.es = "Podrás revisar el texto antes de enviarlo. No hace falta escribir tu número aquí.";
    note.dataset.en = "Review the message before sending. No need to enter your number here.";
    const sub = form.closest(".card").querySelector(".sub");
    sub.dataset.es = "El valor es orientativo. Para pedir una cotización, revisa el mensaje y envíalo desde tu WhatsApp.";
    sub.dataset.en = "This is a budget estimate. To request a quote, review the message and send it from WhatsApp.";
    statement.dataset.es = SPEC.es.terms;
    statement.dataset.en = SPEC.en.terms;
    for (const ev of ["input","change"]) form.addEventListener(ev,event => {
      if (event.target !== consent || !consent.checked) invalidate();
      updateCoverage();
      refreshCalc();
    });
    form.addEventListener("reset", () => {
      invalidate();
      queueMicrotask(() => {updateCoverage(); refreshCalc();});
    });
    form.addEventListener("submit",handleSubmit);
    window.addEventListener("pageshow", invalidate);
    for (const btn of document.querySelectorAll("[data-lang-btn]")) {
      btn.addEventListener("click",() => setLang(btn.dataset.langBtn, true));
    }
    const zone = document.body.dataset.defaultZone;
    if (FIELDS.zone.includes(zone)) form.querySelector("#zone").value = zone;
    addUI();
    setLang(linkLanguage() || getLang());
    window.addEventListener("popstate", () => {
      // A fragment jump does not change language, including when history is blocked.
      if (location.search === renderedSearch) return;
      renderedSearch = location.search;
      const restored = linkLanguage() || cfg.defaultLang;
      if (restored !== getLang()) setLang(restored);
    });
    const fallback = document.getElementById("quote-unavailable");
    if (fallback && form) {
      form.hidden = false;
      fallback.hidden = true;
    }
  });
})();
