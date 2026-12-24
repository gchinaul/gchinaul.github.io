// Deux langues sans doubler le site : le français est dans la page, l'anglais juste à côté (data-en).
(function (root) {
  "use strict";

  // langue demandée par l'adresse (?lang=en), sinon celle déjà choisie, sinon celle du navigateur
  function pickLang(search, stored, preferred) {
    const asked = new URLSearchParams(search).get("lang");
    for (const value of [asked, stored]) if (value === "fr" || value === "en") return value;
    return /^fr\b/i.test((preferred && preferred[0]) || "") ? "fr" : "en";
  }
  if (typeof module !== "undefined") { module.exports = pickLang; return; }

  const FIELDS = [["data-en", null], ["data-en-label", "aria-label"], ["data-en-placeholder", "placeholder"], ["data-en-alt", "alt"], ["data-en-content", "content"]];
  const french = new Map(); // ce qu'il y avait dans la page, pour pouvoir y revenir
  const read = () => { try { return localStorage.getItem("lang"); } catch { return null; } };

  function apply(lang) {
    document.documentElement.lang = lang;
    for (const [data, attribute] of FIELDS) {
      document.querySelectorAll(`[${data}]`).forEach((el) => {
        if (!french.has(data)) french.set(data, new Map());
        const originals = french.get(data);
        if (!originals.has(el)) originals.set(el, attribute ? el.getAttribute(attribute) : el.innerHTML);
        const value = lang === "en" ? el.getAttribute(data) : originals.get(el);
        if (attribute) el.setAttribute(attribute, value);
        else el.innerHTML = value;
      });
    }
    document.querySelectorAll("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
  }

  // t("texte", "text") : pour ce que le script écrit lui-même
  root.I18N = {
    lang: pickLang(location.search, read(), navigator.languages),
    get locale() { return this.lang === "en" ? "en-US" : "fr-FR"; },
    t(fr, en) { return this.lang === "en" ? en : fr; },
    set(lang) {
      if (lang === this.lang) return;
      // on garde sous les yeux du lecteur ce qu'il était en train de lire
      const seen = document.elementFromPoint(innerWidth / 2, innerHeight / 3);
      const anchor = seen && (seen.closest("[data-en]") || seen);
      const before = anchor && anchor.getBoundingClientRect().top;
      this.lang = lang;
      apply(lang);
      document.dispatchEvent(new Event("langchange"));
      if (anchor && scrollY > 0) scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: "instant" });
      try { localStorage.setItem("lang", lang); } catch { /* navigation privée */ }
      const url = new URL(location.href);
      url.searchParams.set("lang", lang); // l'adresse copiée garde la langue
      history.replaceState(history.state, "", url);
    },
  };

  apply(root.I18N.lang);
  document.querySelectorAll("[data-set-lang]").forEach((b) => b.addEventListener("click", () => root.I18N.set(b.dataset.setLang)));
})(this);
