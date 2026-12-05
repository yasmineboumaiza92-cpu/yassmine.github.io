/* ===== Suivi du trafic (Google Analytics 4 + Microsoft Clarity) =====
   1) Collez votre ID Google Analytics (format G-XXXXXXXXXX) dans GA_ID
   2) Collez votre ID Microsoft Clarity (10 caractères) dans CLARITY_ID
   Tant qu'un ID est vide, rien n'est chargé pour ce service. */
const GA_ID = "G-4N1ES6M2P3";
const CLARITY_ID = "";

(function () {
  if (location.protocol === "file:") return; // pas de suivi en local
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };

  if (GA_ID) {
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("config", GA_ID, { send_page_view: false });
  }
  if (CLARITY_ID) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
  }

  const ev = (name, p) => { if (GA_ID) gtag("event", name, p || {}); };

  // Une "page vue" par section / projet (le site utilise des #ancres)
  const pv = () => ev("page_view", {
    page_title: document.title,
    page_location: location.href,
    page_path: location.pathname + location.hash
  });
  addEventListener("load", pv);
  addEventListener("hashchange", pv);

  // Clics : liens, boutons, projets, CV, contact
  document.addEventListener("click", (e) => {
    const el = e.target.closest("a,button,[data-cv],[data-doc],.chip");
    if (!el) return;
    const label = (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80);
    const href = el.getAttribute("href") || "";
    let type = "clic";
    if (el.id === "openCV" || el.dataset.cv !== undefined) type = "ouverture_cv";
    else if (el.closest("#cvLang")) type = "cv_langue";
    else if (/wa\.me|whatsapp/i.test(href)) type = "contact_whatsapp";
    else if (/mail|gmail/i.test(href)) type = "contact_email";
    else if (/linkedin|behance/i.test(href)) type = "reseau_social";
    else if (el.dataset.doc) type = "ouverture_document";
    else if (/^#/.test(href)) type = "navigation";
    ev(type, { element: label, lien: href, section: location.hash || "#accueil" });
  }, true);

  // Formulaire de contact
  document.addEventListener("submit", (e) => {
    if (e.target.id === "cf") ev("formulaire_contact", { section: "contact" });
  }, true);
})();
