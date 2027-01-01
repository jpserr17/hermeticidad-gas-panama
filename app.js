(function () {
'use strict';
const kind='gas',prefix='GAS',cfg=window.LEADGEN_CONFIG||{};
function configured(){
  return cfg.leadPrefix===prefix && /^[1-9][0-9]{7,14}$/.test(cfg.whatsappNumber) &&
         ['es','en'].includes(cfg.defaultLang) && !cfg.webhookUrl;
}
if(!configured())return;
const photo='assets/gas.webp';
const areaPhotos={};

const SPEC = {"es": {"start": "Hola, solicito una cotización de hermeticidad de gas", "fields": [{"id": "propType", "label": "Inmueble", "values": ["PH completo", "Restaurante o cocina comercial", "Apartamento o casa", "Hotel o industria"]}, {"id": "units", "label": "Unidades o salidas"}, {"id": "yearsSince", "label": "Última prueba", "values": ["Más de 3 años o sin constancia", "Hace 3 años", "Hace menos de 3 años"]}, {"id": "zone", "label": "Zona", "values": ["Ciudad de Panamá", "Costa del Este o Santa María", "Bella Vista, Obarrio o Casco Viejo", "Panamá Oeste", "Coronado o interior"]}, {"id": "urgency", "label": "Motivo", "values": ["Inspección de Bomberos o permiso", "Renovación", "Corte o reconexión", "Aseguradora o junta directiva"]}, {"id": "provider", "label": "Distribuidora", "values": ["Tropigas", "Panagas", "Tanque propio u otra"]}], "marker": "[GAS-V1|es] ", "terms": "Autorizo a Red Hermeticidad Gas Panamá a compartir mi número de WhatsApp y los datos de esta consulta con Incergas únicamente para contactarme, confirmar cobertura y cotizar la prueba de gas.", "review_zones": ["Panamá Oeste", "Coronado o interior"]}, "en": {"start": "Hi, I would like a gas tightness test quote", "fields": [{"id": "propType", "label": "Property", "values": ["Entire condo building", "Restaurant or commercial kitchen", "Apartment or house", "Hotel or industrial facility"]}, {"id": "units", "label": "Units or outlets"}, {"id": "yearsSince", "label": "Last test", "values": ["Over 3 years ago or no record", "3 years ago", "Under 3 years ago"]}, {"id": "zone", "label": "Area", "values": ["Panama City", "Costa del Este or Santa María", "Bella Vista, Obarrio or Casco Viejo", "Panama West", "Coronado or interior"]}, {"id": "urgency", "label": "Reason", "values": ["Fire department inspection or permit", "Renewal", "Disconnection or reconnection", "Insurer or board"]}, {"id": "provider", "label": "Supplier", "values": ["Tropigas", "Panagas", "Private tank or other"]}], "marker": "[GAS-V1|en] ", "terms": "I authorize Panama Gas Certification Network to share my WhatsApp number and these inquiry details with Incergas only to contact me, confirm coverage and quote the gas test.", "review_zones": ["Panama West", "Coronado or interior"]}};
const FIELDS = {"propType": ["ph_completo", "restaurante", "apartamento_casa", "industrial"], "yearsSince": ["4", "3", "2"], "zone": ["Ciudad de Panamá (San Francisco / Punta Pacífica / Marbella)", "Costa del Este / Santa María / Chanis", "Casco Viejo / Bella Vista / El Cangrejo / Obarrio", "Panamá Oeste (Costa Verde / Arraiján / La Chorrera)", "Coronado / Playas / Interior"], "urgency": ["Inspección de Bomberos / Permiso pendiente (Urgente)", "Renovación trienal obligatoria del PH / Restaurante", "Corte o reconexión con Tropigas / Panagas", "Requisito de aseguradora o junta directiva"], "provider": ["Tropigas", "Panagas", "Tanque propio / Otro"]};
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


window.estimatePanamaGasTest=estimateGasTest;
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
  // Count group sessions only. No cookie, form fields, personal contact details or URL are sent.
  function groupSession(source) {
    const off={source, ready(){}, prepare(){}, click(){}};
    try {
      const stop=Date.parse('2027-01-13T00:00:00-05:00');
      if(Date.now()>=stop || location.origin!==cfg.domain || navigator.webdriver ||
         navigator.globalPrivacyControl || navigator.doNotTrack==='1' ||
         /bot\b|crawler|spider|facebookexternalhit|headlesschrome|preview|facebot/i.test(navigator.userAgent))return off;
      const channelPattern=/^facebook-(expats|coronado|g0[123])$/;
      const [,raw,pageToken]=source.split('|'), page=pageToken.slice(0,-1);
      if(page==='unknown')return off;
      const key='lg-group-v1', now=Date.now();
      let prev=null;
      try { prev=JSON.parse(sessionStorage.getItem(key)); }catch(_){}
      const valid=prev && /^[0-9a-f]{32}$/.test(prev.sid) && channelPattern.test(prev.group) &&
          Number.isFinite(prev.at) && prev.at<=now && now-prev.at<1800000;
      function clearSource(){
        try {sessionStorage.removeItem(key)} catch(_){}
        return off;
      }
      let group=raw.startsWith('tag-')?raw.slice(4):'';
      if(!channelPattern.test(group)){
        // Only continue the same tab on a reload or an internal calculator link.
        if(!valid || new URLSearchParams(location.search).has('utm_source') || raw!=='unknown' && !raw.startsWith('ref-'))return clearSource();
        const reload=['reload','back_forward'].includes(performance.getEntriesByType('navigation')[0]?.type) &&
            prev.page===page && history.state?.lgSession===prev.sid;
        const internal=document.referrer && new URL(document.referrer).origin===location.origin &&
            new URL(document.referrer).pathname===prev.path && raw==='unknown';
        if(!reload && !internal)return clearSource();
        group=prev.group;
      }
      const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      const sid=valid && prev.group===group?prev.sid:hex(crypto.getRandomValues(new Uint8Array(16)));
      const promises=new WeakMap();
      const channel='[SRC-V1|tag-'+group+'|'+page+']';
      const send=async event=>{
        try {
          if(Date.now()>=stop)return;
          const res=await fetch('https://lg-pty-f3ea033327.netlify.app/.netlify/functions/registro',{
            method:'POST',body:[group,page,sid,event].join('|'),keepalive:true,credentials:'omit',
            referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'
          });
          return res.ok;
        } catch(_) {return false}
      };
      let viewed=false;
      function visible(){
        if(viewed || document.visibilityState!=='visible' || document.prerendering)return;
        viewed=true;
        document.removeEventListener('visibilitychange',visible);
        document.removeEventListener('prerenderingchange',visible);
        try {
          sessionStorage.setItem(key,JSON.stringify({sid,group,page,path:location.pathname,at:now}));
          history.replaceState({...history.state,lgSession:sid},'');
        }catch(_){}
        send('view').then(ok=>{
          if(!ok)window.addEventListener('online',()=>send('view'),{once:true});
        });
      }
      return {source:channel,
        ready(){
          try {
            document.addEventListener('visibilitychange',visible);
            document.addEventListener('prerenderingchange',visible);
            visible();
          }catch(_){}
        },
        prepare(el,id){
          try {
            promises.delete(el);
            if(!/^(PET-\d{8}-[A-F0-9]{10}|(?:GAS|INSP)-\d{8}-[A-F0-9]{8})$/.test(id))return;
            const bytes=new TextEncoder().encode('leadgen-v1|'+id);
            promises.set(el,crypto.subtle.digest('SHA-256',bytes).then(b=>hex(new Uint8Array(b))).catch(()=>''));
          }catch(_){}
        },
        click(e,el){
          try {
            if(!e.isTrusted || e.defaultPrevented || !viewed ||
               !(e.type==='click' && e.button===0 || e.type==='auxclick' && e.button===1))return;
            const pending=promises.get(el);
            if(pending)pending.then(proof=>{if(proof && !e.defaultPrevented)send(proof)});
          }catch(_){}
        }
      };
    } catch(_) {return off}
  }
  const meter=groupSession(sourceLine());
  const requestSource=meter.source;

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


const $=id=>document.getElementById(id), app=$('app'), drawer=$('drawer');
const route=document.documentElement.dataset.route||'';
const languageKey=kind==='property'?'inspect_lang':kind+'_lang';
let lang=linkLanguage()||cfg.defaultLang;
try {
  const saved=localStorage.getItem(languageKey);
  if(!linkLanguage()&&['en','es'].includes(saved))lang=saved;
} catch(_) {}
const t=(en,es)=>lang==='en'?en:es, money=n=>'$'+n.toLocaleString('en-US'), range=(a,b)=>money(a)+'–'+money(b);
const icons={
  down:'<path d="m6 9 6 6 6-6"/>',
  right:'<path d="M3 12h17m-7-7 7 7-7 7"/>',
  close:'<path d="M6 6l12 12M6 18 18 6"/>',
  pin:'<path d="M20 10c0 5.8-8 12-8 12S4 15.8 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.9"/>',
  floor:'<path d="M10 3H3v18h18V3h-6M3 11h6v5m0 5v-1m12-9h-5m-3 0H9"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  chat:'<path d="M4 16.6a9.3 9.3 0 1 1 3.4 3.2L2.7 21z"/><path d="M8 7q-.9.25-.65 2.1c.55 4.3 4.3 7.3 7.45 7.3q1.6 0 1.85-1.65l-2.65-1.38-1.15 1.02a8.3 8.3 0 0 1-3.32-3.22l.95-1.32L9.15 7Z" fill="currentColor" stroke="none"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  plane:'<path d="M20 3c-1.9-1.7-4.1 1.4-6.9 4.1L3 6.1 1 8l8.3 3.8-4.4 5.8-2.7-.3-1.2 1.2 4.4 1.6 1.6 3.3 1.1-1.5-.1-2.6 5.6-4L17.4 23l1.8-1.9-1.1-10.3C20.8 8 23.1 5 20 3Z" fill="currentColor" stroke="none"/>',
  alert:'<path d="m10.4 4.5-8 14a1.8 1.8 0 0 0 1.6 2.7h16a1.8 1.8 0 0 0 1.6-2.7l-8-14a1.85 1.85 0 0 0-3.2 0ZM12 9v5m0 3v.1"/>'
};
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[n]+'</svg>';
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const values=id=>SPEC[lang].fields.find(f=>f.id===id).values;
const val=id=>values(id)[FIELDS[id].indexOf(state[id])];
const pick=(id,label,names=values(id),glyph='',placeholder=false)=>`<label class="pick${glyph?' withico':''}" for="${id}"><span>${label}</span>${glyph?icon(glyph):''}<select id="${id}" required data-field>${placeholder?'<option disabled '+(!state[id]?'selected':'')+' value="">'+t('Choose…','Elige…')+'</option>':''}${names.map((n,i)=>'<option '+(FIELDS[id][i]===state[id]?'selected ':'')+'value="'+escapeHTML(FIELDS[id][i])+'">'+escapeHTML(n)+'</option>').join('')}</select>${icon('down')}</label>`;
const languages=()=>`<nav class="langs" aria-label="${t('Language','Idioma')}">${['en','es'].map(l=>`<button type="button" lang="${l}" aria-pressed="${lang===l}" data-lang="${l}">${l.toUpperCase()}</button>`).join('')}</nav>`;
const cta=label=>`<button class="primary" type="button" id="start">${icon('chat')}<span>${label}</span>${icon('right')}</button>`;
const number=(id,label,limit)=>`<div class="number"><label for="${id}">${label}</label><div><button type="button" data-step="-1" aria-label="${t('Decrease','Reducir')}">${icon('minus')}</button><input id="${id}" data-field type="number" required min="1" max="${limit}" inputmode="numeric" step="1" value="${escapeHTML(state[id])}"><button type="button" data-step="1" aria-label="${t('Increase','Aumentar')}">${icon('plus')}</button></div></div>`;
const imageSet=src=>src.replace('.webp','-800.webp')+' 800w, '+src+' 1440w';
function figure(alt){
  const src=areaPhotos[state.zone]||photo;
  return `<img src="${src}" srcset="${imageSet(src)}" sizes="(max-width: 820px) 100vw, (max-width: 1600px) 50vw, 800px" width="1440" height="960" alt="${escapeHTML(alt)}" decoding="async" fetchpriority="high">`;
}
function bottom(label,questions,partner){
  return `<section class="bottom wrap" id="faq"><div><h2>${label}</h2></div><div>${questions.map(([title,copy])=>`<details><summary>${title}${icon('plus')}</summary><p>${copy}</p></details>`).join('')}</div></section>`;
}
function draw(selected=false){
  document.documentElement.lang=lang;
  app.innerHTML=page();
  app.querySelectorAll('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();const target=$(a.getAttribute('href').slice(1));if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}});
  app.querySelectorAll('[data-lang]').forEach(el=>el.onclick=()=>{if(el.dataset.lang!==lang){lang=el.dataset.lang;try{localStorage.setItem(languageKey,lang)}catch(_){}draw(true);app.querySelector('[data-lang="'+lang+'"]').focus({preventScroll:true})}});
  app.querySelectorAll('[data-field]').forEach(el=>el.oninput=el.onchange=()=>{state[el.id]=el.value;refresh()});
  app.querySelectorAll('[data-step]').forEach(el=>el.onclick=()=>{
    const box=el.parentElement.querySelector('input');
    box.value=String(Math.min(Number(box.max),Math.max(1,(+box.value||0)+Number(el.dataset.step))));
    box.dispatchEvent(new Event('input'))
  });
  if(typeof activate==='function')activate();
  $('start').onclick=()=>{if($('start').disabled)return;showQuote()};
  refresh();
  document.querySelectorAll('[data-en][data-es]').forEach(el=>el.textContent=el.dataset[lang]);
  const desc=document.querySelector('meta[name="description"]');
  if(desc)desc.content=desc.getAttribute('data-meta-'+lang);
  syncLanguageLinks(lang,selected);
  renderedSearch=location.search;
  try{installSharing(lang)}catch(_){}
}

const state={propType:'ph_completo',units:'40',zone:({'city':FIELDS.zone[0],'sf':FIELDS.zone[0],'east':FIELDS.zone[1],'west':FIELDS.zone[3]})[route]||'',urgency:'',provider:'',yearsSince:''};
const partner='Incergas';
const logo='<svg viewBox="0 0 44 38" fill="none" stroke="currentColor" stroke-width="4" aria-hidden="true"><path d="M6 30a18 18 0 1 1 32 0M5 20h5m24 0h5M22 4v6M10 9l4 5"/><path stroke="#e69300" d="M20 27 34 10"/><circle cx="20" cy="27" r="4" fill="currentColor" stroke="none"/></svg>';
const safety=()=>`<aside class="safety"><div class="wrap">${icon('alert')}<p>${t('<strong>Smell gas? Evacuate immediately.</strong> From a safe place, call 103. Do not wait for a quote.','<strong>¿Hueles gas? Evacúa de inmediato</strong> y llama al 103 desde un lugar seguro. No esperes una cotización.')}</p></div></aside>`;
const unit=()=>state.propType==='ph_completo'?t('Apartments','Apartamentos'):t('Outlets','Salidas de gas');
const types=()=>t(['Building','Restaurant','Apartment / house','Industrial'],['PH completo','Restaurante','Apto. o casa','Industria']);
function page(){
  return `<header class="top wrap"><a href="/" class="brand">${logo}<div>Hermeticidad<span>Gas Panamá</span></div></a><a href="#faq">${t('Questions','Preguntas frecuentes')}</a>${languages()}</header>
  ${safety()}
  <main><section class="gasHero wrap"><div class="gasTitle">${['city','sf','east','west'].includes(route)?'<div class="zoneName">'+icon('pin')+({city:t('Panama City','Ciudad de Panamá'),sf:'San Francisco · Punta Pacífica',east:'Costa del Este · Santa María',west:'Panamá Oeste · Costa Verde'})[route]+'</div>':''}<h1>${t('Gas tightness <br>testing in Panama','Prueba de <br>hermeticidad <span class="gasPhrase">de gas</span>')}</h1><p>${route==='sf'?t('For San Francisco or Punta Pacífica, choose Panama City.','Para San Francisco o Punta Pacífica, elige Ciudad de Panamá.'):t('Estimate the cost by building or outlet.','Calcula el costo por inmueble o salida de gas.')}</p></div><figure>${figure(t('Illustration of a gauge connected to a yellow pipe','Ilustración de un manómetro en una tubería amarilla'))}</figure></section>
  <section id="calculadora" class="gasTool wrap"><div class="gasInputs">
  <fieldset><legend>${t('Property type','Tipo de inmueble')}</legend><div class="types">${types().map((x,i)=>`<label><input type="radio" name="gasType" value="${i}" ${state.propType===FIELDS.propType[i]?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset>
  <div class="units">${number('units',unit(),500)}<span id="basis"></span></div>
  </div><div id="precios" class="gasResult"><div class="priceLine"><span>${t('Estimated total','Total estimado')}</span><div class="price" aria-live="polite"><span id="price"></span><small>USD</small></div></div>
  <p id="allowance"></p>${cta(t('Request a quote','Solicitar cotización'))}
  <p class="disclose">${route==='west'?t('Coverage in Panama West needs review before sharing your request.','Hay que verificar la cobertura en Panamá Oeste antes de compartir tu solicitud.'):t('Incergas confirms coverage and pricing. Review the request before sending it on WhatsApp.','Incergas confirma cobertura y precio. Revisa la solicitud antes de enviarla por WhatsApp.')}</p></div></section>
  ${bottom(t('Before hiring','Antes de contratar'),[
    [t('What should the quote include?','¿Qué debe incluir la cotización?'),t('Ask for the number of outlets or apartments covered, access requirements, report delivery date and a breakdown of any additional costs.','Pide el número de salidas o apartamentos incluidos, los requisitos de acceso, la fecha de entrega del informe y el detalle de gastos adicionales.')],
    [t('How do I check the provider?','¿Cómo verifico al profesional?'),t('Ask who will carry out the test and request their credentials. Confirm who signs the report.','Solicita el nombre de quien hará la prueba y su constancia de idoneidad. Confirma quién firma el informe.')],
    [t('Can I check when my last test expires?','¿Cuándo vence mi última prueba?'),t('Ask the building manager for the last report and confirm the relevant dates with the professional. The calculator cannot determine compliance.','Pide a la administración el último informe y confirma las fechas con el profesional. La calculadora no determina la vigencia de un certificado.')]],'Red Hermeticidad Gas Panamá')}</main>`;
}
function activate(){
  document.querySelectorAll('[name=gasType]').forEach(r=>r.onchange=()=>{
    state.propType=FIELDS.propType[+r.value];
    state.units=['40','4','1','10'][+r.value];
    $('units').value=state.units; document.querySelector('[for=units]').textContent=unit();refresh()
  })
}
function refresh(){
  const valid=$('units').validity.valid, r=estimateGasTest(state.propType,state.units,state.yearsSince);
  $('start').disabled=!valid;
  $('price').textContent=valid?range(r.minTotal,r.maxTotal):'—';
  if($('price').classList)$('price').classList.toggle('wide',$('price').textContent.length>14);
  $('allowance').textContent=valid?t('Includes a $50 allowance for possible expenses.','Incluye una reserva de $50 para posibles gastos.'):t('Enter a number from 1 to 500.','Ingresa un número de 1 a 500.');
  $('basis').textContent=state.propType==='ph_completo'?t('How many units are in the building?','¿Cuántos apartamentos tiene el PH?'):t('How many gas outlets are there?','¿Cuántas salidas de gas hay?');
}
function brief(){return val('propType')+' · '+state.units+' '+(+state.units===1?(state.propType==='ph_completo'?t('apartment','apartamento'):t('outlet','salida de gas')):unit().toLowerCase())}
function fields(){return ['zone','yearsSince','urgency','provider'].map(id=>pick(id,SPEC[lang].fields.find(f=>f.id===id).label,values(id),'',true)).join('')+'<p class="note" id="review" hidden></p>'}

// The intake service recognizes these exact lines. A click never records a case.
function validName(value) {
  return value.trim() && value.length<=100 && !/(?:PET|INSP|GAS|SOLAR)-[0-9]{6,8}-|[\u0000-\u001f\u007f-\u009f\u2028\u2029\[\]]/i.test(value);
}
function termsFor(depart) {
  return depart ? t('I want a reply on this WhatsApp line. I do not authorize sharing my details with third parties.','Quiero recibir la respuesta en este WhatsApp. No autorizo compartir mis datos con terceros.') : SPEC[lang].terms;
}
function buildDraft(depart=false, reference='') {
  if(!configured()) return '';
  const day = new Date(Date.now()-5*3600000).toISOString().slice(0,10).replaceAll('-','');
  const ref = reference || prefix+'-'+day+'-'+Array.from(crypto.getRandomValues(new Uint8Array(kind==='pet'?5:4)), b=>b.toString(16).padStart(2,'0')).join('').toUpperCase();
  if(depart) return kind!=='pet'?'':t('Please review a request to travel with my pet from Panama','Solicito revisión manual para viajar con mi mascota desde Panamá')+' ('+ref+').\n'+termsFor(true);
  if(!Object.entries(FIELDS).every(([field,choices])=>choices.includes(state[field]))) return '';
  const spec=SPEC[lang];
  if(kind==='pet'){
    if(!validName(state.fullName)||!(Number.isInteger(+state.petCount)&&+state.petCount>=1&&+state.petCount<=8))return '';
    const r=calculatePetImport(state.petCount,state.serviceTier,state.arrivalDate);
    if(!r.arrivalDate || r.arrivalDate<addDays('',0))return '';
    const estimate=money(r.minTotal)+' - '+money(r.maxTotal)+' USD';
    const lines=lang==='es' ? [
      'Hola, solicito cotización para importar mascota(s) a Panamá ('+ref+').',
      'Nombre: '+state.fullName.trim(),'Origen: '+state.origin+' → Destino: '+state.destination,
      'Mascotas: '+r.petCount+' ('+state.petType+')','Fecha vuelo: '+r.arrivalDate,
      'Servicio: '+state.serviceTier,'Estimado: '+estimate
    ] : [
      'Hi, requesting a Panama pet import & Tocumen clearance quote ('+ref+').',
      'Name: '+state.fullName.trim(),'Route: '+state.origin+' -> '+state.destination,
      'Pets: '+r.petCount+' ('+state.petType+')','Target arrival: '+r.arrivalDate,
      'Service: '+state.serviceTier,'Estimate: '+estimate
    ];
    return [...lines,requestSource,'[PET-V1|'+ref+'|'+lang+'] '+spec.terms].join('\n');
  }
  if(kind==='gas' && !(Number.isInteger(+state.units)&&+state.units>=1&&+state.units<=500))return '';
  const lines=spec.fields.map(({id,label})=>label+': '+(id==='units'?String(+state.units):val(id)));
  return [spec.start+' ('+ref+').',...lines,requestSource,spec.marker+spec.terms].join('\n');
}
function showQuote(depart=false) {
  const pet=kind==='pet',gas=kind==='gas',terms=termsFor(depart);
  const title=depart?t('Leaving Panama','Salida de Panamá'):pet?t('Your travel plans','Tu plan de viaje'):gas?t('Test details','Datos de la prueba'):t('Your inspection','Tu inspección');
  const explanation=depart?t('Departures need a separate review. The arrival budget does not apply.','Las salidas se revisan por separado. El costo de llegada no aplica.'):brief();
  const extra=pet&&!depart?t('Your request goes to Panama Pet Import Network. We must confirm provider availability before sharing your itinerary.','Tu consulta llega a Red Importación de Mascotas Panamá. Debemos confirmar disponibilidad antes de compartir tu itinerario.'):'';
  drawer.innerHTML=`<div class="sheetHeader"><b>${t('Request a quote','Pedir cotización')}</b><button class="drawer-close" type="button" aria-label="${t('Close','Cerrar')}">${icon('close')}</button></div>
  <div class="sheet"><h2 id="dtitle">${title}</h2>
  <div class="summary"><span>${escapeHTML(explanation)}</span>${depart?'':'<strong>'+$('price').textContent+' USD</strong>'}</div>
  <form id="request" autocomplete="off"><div class="morefields">${depart?'':fields()}</div>
  ${extra?'<p class="note">'+extra+'</p>':''}
  <label class="consent"><input type="checkbox" id="agree" required><span>${escapeHTML(terms)}</span></label>
  <p role="alert" id="issue" hidden></p>
  <button type="submit" class="primary">${icon('chat')}${t('Review WhatsApp draft','Revisar borrador de WhatsApp')}${icon('right')}</button>
  <p class="note">${t('No payment or booking here. You choose whether to send.','Sin cobros ni reservas aquí. Tú decides si lo envías.')}</p></form>
  <div id="draft" hidden><h3 class="draftHeading" tabindex="-1">${t('One step left','Falta un paso')}</h3>
  <p class="note">${t('Open WhatsApp and tap Send to deliver your request. Nothing has been sent yet.','Abre WhatsApp y pulsa Enviar para entregar tu solicitud. Todavía no se ha enviado.')}</p>
  <a class="primary wa-link" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${icon('chat')}${t('Open WhatsApp','Abrir WhatsApp')}${icon('right')}</a>
  <button type="button" id="edit">${t('Edit details','Editar datos')}</button>
  <details open><summary>${t('Your WhatsApp message','Tu mensaje de WhatsApp')}${icon('plus')}</summary><p id="message" dir="auto"></p></details></div></div>`;
  drawer.querySelector('.drawer-close').onclick=()=>drawer.close();
  const consent=$('agree'),req=$('request'),draft=$('draft'),link=draft.querySelector('a'),error=$('issue');
  const statement=drawer.querySelector('.consent span');
  let approved='', prepared='', number='';
  function snapshot(){
    if(!configured()||!drawer.open||statement.textContent!==termsFor(depart))return '';
    if(!depart){
      for(const el of document.querySelectorAll('[data-field]')){
        if(!el.validity.valid||state[el.id]!==el.value)return '';
        if(el.tagName==='SELECT'&&req.contains(el)&&el.selectedOptions[0]?.textContent!==val(el.id))return '';
      }
      if(gas&&FIELDS.propType[+document.querySelector('[name=gasType]:checked')?.value]!==state.propType)return '';
      if(pet&&(!validName(state.fullName)||state.arrivalDate<addDays('',0)))return '';
    }
    return JSON.stringify([lang,cfg.whatsappNumber,depart,terms,depart?{}:state]);
  }
  function clear(){
    approved=prepared=number='';
    consent.checked=false;
    link.removeAttribute('href');
    $('message').textContent='';
    req.hidden=false;draft.hidden=true;error.hidden=true;
  }
  function fail(){
    clear();
    error.textContent=t('Check the details and confirm permission again.','Revisa los datos y confirma la autorización de nuevo.');
    error.hidden=false;error.scrollIntoView({block:'nearest'});
  }
  function review(){
    if(pet&&!depart){
      const n=$('fullName');
      n.setCustomValidity(n.value&&!validName(n.value)?t('Check your name.','Revisa el nombre.'):'');
      $('arrivalDate').min=addDays('',0);
      timeline();
    }
    if(gas){
      const flag=$('review');
      flag.hidden=!SPEC[lang].review_zones.includes(val('zone'));
      flag.textContent=t('We must confirm coverage in this area before sharing your request.','Debemos confirmar la cobertura de esta zona antes de compartir tu solicitud.');
    }
  }
  req.querySelectorAll('[data-field]').forEach(el=>{
    el.oninput=el.onchange=()=>{if(state[el.id]!==el.value){state[el.id]=el.value;clear()}review()};
  });
  consent.onchange=()=>{if(!consent.checked)clear();else approved=snapshot()};
  req.onreset=()=>drawer.close();
  req.onsubmit=ev=>{
    ev.preventDefault();review();
    if(req.hidden)return;
    if(!req.reportValidity()||!consent.checked||!approved||approved!==snapshot())return fail();
    const msg=buildDraft(depart);
    if(!msg||msg.length>1000)return fail();
    number=cfg.whatsappNumber;
    prepared='https://wa.me/'+number+'?text='+encodeURIComponent(msg).replaceAll("'","%27");
    $('message').textContent=msg;link.href=prepared;
    if(!depart)meter.prepare(link,msg.split('\n',1)[0].match(/\(([A-Z0-9-]+)\)\.$/)?.[1]||'');
    req.hidden=true;draft.hidden=false;drawer.scrollTop=0;
    draft.querySelector('h3').focus({preventScroll:true});
  };
  function check(e){
    if(!consent.checked||!approved||approved!==snapshot()||!prepared||link.href!==prepared||cfg.whatsappNumber!==number||draft.hidden){
      e.preventDefault();fail();return;
    }
    if(!depart)meter.click(e,link);
  }
  for(const ev of ['click','auxclick','contextmenu'])link.addEventListener(ev,check);
  $('edit').onclick=()=>{clear();drawer.scrollTop=0;req.querySelector('select,input').focus({preventScroll:true})};
  review();drawer.showModal();drawer.scrollTop=0;
}
function dismiss(){
  if(drawer.open)drawer.close();
  drawer.replaceChildren();
}

function boot(){
  if(!configured()||!drawer||!drawer.showModal||!window.crypto?.getRandomValues||!app)return;
  drawer.addEventListener('close',()=>{if(!drawer.open)drawer.replaceChildren()});
  drawer.addEventListener('click',e=>{
    if(e.target!==drawer)return;
    const b=drawer.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)drawer.close();
  });
  window.addEventListener('pagehide',dismiss);
  window.addEventListener('pageshow',e=>{if(e.persisted){dismiss();draw()}});
  window.addEventListener('popstate',()=>{
    dismiss();
    if(location.search===renderedSearch)return;
    lang=linkLanguage()||cfg.defaultLang;draw();
  });
  draw();
  document.body.classList.add('ready');
  meter.ready();
  const hash=location.hash.slice(1);
  if(hash && $(hash))$(hash).scrollIntoView({block:'start'});
}
  boot();
})();
