// Au fil de la lecture : le contenu arrive quand on le rejoint, repart quand on le quitte, dans les deux sens.
// Les titres se tapent au curseur, les filets se tracent, la courbe se dessine (styles : « .anim » dans style.css).
// Ce qui n'est pas encore atteint reste visible en pâle. Sans script, ou avec « moins d'animations », tout est net.
(function () {
  "use strict";
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const TITLES = ".chapter header h2, #moi h2, #contact h2";
  const LINES = ".duo > article";
  const CURVE = "#chart";
  const BLOCKS = [
    ".avatar", ".pitch .line", ".seek", ".chapter header p",
    ".duo > article > h3", ".duo > article > p:not(.meta)", ".duo > article > figure", ".did li", ".aside", ".road", ".logos li",
    "#moi .intro", "#astronaute", "#moi .share", "#moi .school-note", "#moi .panel",
    "#contact p", "#contact .mail", "#contact .actions", "footer p",
  ].join(", ");
  const TOP = innerWidth < 640 ? 0 : 70; // sous la barre flottante, on ne lit plus : le contenu peut repartir

  const titles = [...document.querySelectorAll(TITLES)];
  const watched = [...document.querySelectorAll([TITLES, LINES, CURVE, BLOCKS].join(", "))]; // dans l'ordre de la page
  for (const el of watched) {
    el.classList.add(el.matches(TITLES) ? "typed" : el.matches(LINES) ? "ln" : el.matches(CURVE) ? "curve" : "rv");
  }

  // un titre, lettre par lettre ; les mots restent entiers et le lecteur d'écran lit la phrase
  function split(title) {
    const text = title.textContent;
    const spoken = document.createElement("span");
    spoken.setAttribute("aria-hidden", "true");
    let i = 0;
    text.split(" ").forEach((word, k) => {
      if (k) { spoken.append(" "); i++; }
      const whole = document.createElement("span");
      whole.className = "w";
      for (const letter of word) {
        const ch = document.createElement("span");
        ch.className = "ch";
        ch.textContent = letter;
        ch.style.setProperty("--i", i++);
        whole.append(ch);
      }
      spoken.append(whole);
    });
    title.replaceChildren(spoken);
    title.setAttribute("aria-label", text);
    title.style.setProperty("--n", i);
    title.style.setProperty("--step", `${Math.min(34, 900 / i).toFixed(1)}ms`); // un long titre ne traîne pas
  }

  // le navigateur signale lui-même ce qui entre et sort : rien à mesurer pendant le défilement
  function light(entries) {
    let order = 0;
    for (const { target: el, isIntersecting: shown, boundingClientRect: box } of entries) {
      if (shown && !el.classList.contains("in")) el.style.setProperty("--d", `${Math.min(order++, 8) * 70}ms`);
      el.classList.toggle("above", !shown && box.height > 0 && box.bottom <= TOP); // repart par où il est sorti
      el.classList.toggle("in", shown);
    }
  }
  let observers = [];
  function observe() {
    observers.forEach((o) => o.disconnect());
    // au premier écran et tout en bas (le contact ne peut plus monter), on allume dès que c'est visible
    observers = [`${Math.round(innerHeight * .03)}px`, "0px"].map((bottom) =>
      new IntersectionObserver(light, { rootMargin: `-${TOP}px 0px -${bottom} 0px` }));
    for (const el of watched) observers[el.closest("#accueil, #contact, footer") ? 1 : 0].observe(el);
  }

  titles.forEach(split);
  document.documentElement.classList.add("anim");
  let height = innerHeight;
  addEventListener("resize", () => {
    // au téléphone, la barre d'adresse fait varier la hauteur de peu : inutile de tout reprendre
    if (Math.abs(innerHeight - height) > 100) { height = innerHeight; observe(); }
  });
  document.addEventListener("langchange", () => titles.forEach(split));
  observe();
})();
