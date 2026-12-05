/* Suivi des visites → Supabase (table public.events). Aucune donnée personnelle, IP non stockée. */
(function () {
  const C = window.STATS_CONFIG || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) return;
  if (location.protocol === "file:") return;
  try { if (localStorage.getItem("yb_admin") === "1") return; } catch (e) {}   // vos propres visites ne comptent pas
  if (/bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|linkedinbot|whatsapp/i.test(navigator.userAgent)) return;

  const API = C.SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/stats_events";
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} };

  // visiteur (durable) + session (30 min d'inactivité)
  let vid = ls("yb_vid"); if (!vid) { vid = uid(); ls("yb_vid", vid); }
  let sid = ls("yb_sid"), last = +ls("yb_last") || 0, now = Date.now();
  const newSession = !sid || now - last > 30 * 60 * 1000;
  if (newSession) { sid = uid(); ls("yb_sid", sid); }
  const touch = () => ls("yb_last", String(Date.now())); touch();

  // appareil
  const ua = navigator.userAgent;
  const device = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "Tablette"
    : /Mobi|iPhone|iPod|Android.*Mobile|Windows Phone/i.test(ua) ? "Mobile" : "Ordinateur";
  const os = /Windows/.test(ua) ? "Windows" : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iOS"
    : /Mac OS X/.test(ua) ? "macOS" : /Android/.test(ua) ? "Android" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "Autre";
  const browser = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung Internet"
    : /FBAN|FBAV|Instagram|LinkedInApp/.test(ua) ? "Navigateur d'app" : /Firefox|FxiOS/.test(ua) ? "Firefox"
    : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Autre";

  // source
  const q = new URLSearchParams(location.search);
  let ref = "";
  try { const r = document.referrer && new URL(document.referrer); if (r && r.host !== location.host) ref = r.host.replace(/^www\./, ""); } catch (e) {}
  const utm = q.get("utm_source") || q.get("ref") || (/fbclid/.test(location.search) ? "facebook" : "") || "";
  const base = { vid, sid, device, os, browser, lang: (navigator.language || "").slice(0, 10), screen: screen.width + "x" + screen.height };
  if (newSession) { ls("yb_ref", ref); ls("yb_utm", utm); }
  base.ref = ls("yb_ref") || ref; base.utm = ls("yb_utm") || utm;

  // géolocalisation approximative (mise en cache pour la session)
  const geo = new Promise((res) => {
    if (!C.GEO) return res({});
    try { const g = sessionStorage.getItem("yb_geo"); if (g) return res(JSON.parse(g)); } catch (e) {}
    const t = setTimeout(() => res({}), 2500);
    fetch("https://ipwho.is/?fields=country,country_code,city").then(r => r.json()).then(j => {
      clearTimeout(t); const g = j && j.country ? { country: j.country, cc: j.country_code, city: j.city || "" } : {};
      try { sessionStorage.setItem("yb_geo", JSON.stringify(g)); } catch (e) {} res(g);
    }).catch(() => { clearTimeout(t); res({}); });
  });

  const send = (row) => geo.then(g => {
    const body = JSON.stringify(Object.assign({}, base, g, row));
    return fetch(API, { method: "POST", keepalive: true, headers: {
      "apikey": C.SUPABASE_ANON_KEY, "Authorization": "Bearer " + C.SUPABASE_ANON_KEY,
      "Content-Type": "application/json", "Prefer": "return=minimal" }, body }).catch(() => {});
  });

  const pagePath = () => location.hash && location.hash.length > 1 ? location.hash : "#travaux";
  let pid = null, path = null, shown = 0, active = 0, maxScroll = 0;
  const scrollPct = () => { const h = document.documentElement.scrollHeight - innerHeight; return h > 0 ? Math.min(100, Math.round(scrollY / h * 100)) : 100; };
  addEventListener("scroll", () => { maxScroll = Math.max(maxScroll, scrollPct()); }, { passive: true });

  const flush = () => { // fin de la page courante : temps passé + défilement
    if (!pid) return;
    if (shown) { active += Date.now() - shown; shown = Date.now(); }
    if (active > 500) send({ type: "leave", pid, path, title: document.title, duration: Math.round(active / 1000), scroll: maxScroll });
    active = 0;
  };
  const view = () => {
    const p = pagePath(); if (p === path && pid) return;
    flush();
    pid = uid(); path = p; maxScroll = scrollPct(); active = 0; shown = document.visibilityState === "visible" ? Date.now() : 0;
    setTimeout(() => send({ type: "pageview", pid, path, title: document.title }), 60);   // laisse le titre se mettre à jour
    touch();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { flush(); shown = 0; } else { shown = Date.now(); touch(); }
  });
  addEventListener("pagehide", flush);
  addEventListener("hashchange", () => { if (pagePath() === "#contact" || pagePath() === "#top") return; view(); });
  if (document.readyState === "complete") view(); else addEventListener("load", view);

  // clics
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a,button,[data-cv],[data-doc],.chip"); if (!el) return;
    const label = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/[↗→↓]/g, "").replace(/\s+/g, " ").trim().slice(0, 80);
    const href = el.getAttribute("href") || "";
    let kind = "Autre clic";
    if (el.id === "openCV" || el.hasAttribute("data-cv")) kind = "Ouverture du CV";
    else if (el.closest("#cvLang")) kind = "CV : changement de langue";
    else if (el.id === "cvPdf") kind = "CV : ouverture du PDF";
    else if (/wa\.me|whatsapp/i.test(href)) kind = "Contact WhatsApp";
    else if (/mailto|gmail/i.test(href)) kind = "Contact e-mail";
    else if (/linkedin/i.test(href)) kind = "LinkedIn";
    else if (/behance/i.test(href)) kind = "Behance";
    else if (el.hasAttribute("data-doc")) kind = "Ouverture d'un document";
    else if (/^#projet-/.test(href)) kind = "Ouverture d'un projet";
    else if (el.classList.contains("chip")) kind = "Filtre de projets";
    else if (/^#/.test(href)) kind = "Navigation";
    send({ type: "click", pid, path: pagePath(), label: kind + (label ? " · " + label : ""), href: href.slice(0, 200) });
    touch();
  }, true);
  document.addEventListener("submit", (e) => { if (e.target.id === "cf") send({ type: "click", pid, path: "#contact", label: "Formulaire de contact envoyé" }); }, true);
})();
