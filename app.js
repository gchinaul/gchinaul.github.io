(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const ongoing = $("#ongoing");
  const $$ = (s) => [...document.querySelectorAll(s)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const t = (fr, en) => I18N.t(fr, en);

  /* ---------- coordonnées ---------- */
  function fillConfig() {
    $$("[data-cfg]").forEach((el) => {
      const key = el.dataset.cfg;
      const v = (I18N.lang === "en" && CONFIG[key + "_en"]) || CONFIG[key];
      if (!v) return;
      const at = v.indexOf("@");
      if (at > 0) el.replaceChildren(v.slice(0, at), document.createElement("wbr"), v.slice(at));
      else el.textContent = v;
      el.hidden = false;
    });
  }
  function fillLinks() {
    $$("[data-link]").forEach((el) => {
      const key = el.dataset.link, v = (I18N.lang === "en" && CONFIG[key + "_en"]) || CONFIG[key];
      if (!v) return;
      if (key === "email") el.href = "mailto:" + v;
      else if (key === "phone") {
        const digits = v.replace(/\D/g, "");
        el.href = "tel:" + (digits.startsWith("0") ? "+33" + digits.slice(1) : "+" + digits);
      }
      else el.href = v;
      el.hidden = false;
    });
  }
  fillConfig();
  fillLinks();
  $$("[data-src]").forEach((el) => {
    const v = CONFIG[el.dataset.src];
    if (v) { el.src = v; el.hidden = false; }
  });

  /* ---------- le nom, à l'ouverture ---------- */
  if (!reduced) document.fonts.ready.then(() => $("#name").classList.add("opening"));
  let lastWidth = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth !== lastWidth) { lastWidth = innerWidth; drawChart(); }
  });

  /* ---------- un lien par métier : ?pour=securite met ce chapitre en premier ---------- */
  const wanted = new URLSearchParams(location.search).get("pour");
  const chosen = wanted ? [...document.querySelectorAll(`.chapter[data-chapter="${CSS.escape(wanted)}"]`)] : [];
  if (chosen.length) {
    $("#accueil").after(...chosen);
    $(`.pitch [data-line="${CSS.escape(wanted)}"]`)?.classList.add("picked");
  }

  /* ---------- au téléphone, l'écran du noyau tient en entier ; un bouton l'agrandit ---------- */
  $("#zoom").addEventListener("click", () => {
    const wide = $("#fit").classList.toggle("wide");
    $("#zoom").setAttribute("aria-pressed", wide);
    $("#fit").scrollLeft = 0;
  });

  /* ---------- tout lien vers le stage en ouvre le détail ---------- */
  $$('a[href="#experience"]').forEach((a) => a.addEventListener("click", () => { $$("#experience details").forEach((d) => { d.open = true; }); }));

  /* ---------- ce qui change avec le temps se calcule tout seul ---------- */
  const xp = $(".xp");
  // 25 cases : 21 jusqu'au RNCP 7, 4 pour l'objectif
  const whole = Math.floor(CONFIG.niveau), part = CONFIG.niveau - whole;
  xp.replaceChildren(...Array.from({ length: 25 }, (_, i) => {
    const cell = document.createElement("i");
    if (i >= 21) cell.className = "goal";
    if (i < whole) cell.className = "full";
    else if (i === whole && part > 0) {
      cell.className = "full now";
      cell.style.setProperty("--rest", Math.round((1 - part) * 100) + "%");
    }
    if (i <= whole) cell.style.setProperty("--n", i);
    return cell;
  }));
  function fillFigures() {
    $$("[data-combien]").forEach((el) => { el.textContent = el.closest("details").querySelectorAll("article:not([data-nomme])").length; });
    $$("[data-total-projets]").forEach((el) => { el.textContent = PROJECTS.length; });
    const level = CONFIG.niveau.toLocaleString(I18N.locale);
    $("#level").textContent = t(`Niveau ${level}`, `Level ${level}`);
    xp.setAttribute("aria-label", t(`Niveau ${level}. Le niveau 21 correspond au RNCP 7. La barre monte jusqu'à 25, mon objectif.`,
      `Level ${level}. Level 21 matches RNCP 7. The bar goes up to 25, my target.`));
  }
  fillFigures();

  /* ---------- la barre de niveau se remplit quand on arrive dessus ---------- */
  if (!reduced && "IntersectionObserver" in window) {
    xp.classList.add("wait");
    // elle se remplit à chaque retour : on ne la vide qu'une fois sortie de l'écran
    new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .6) xp.classList.remove("wait");
      else if (!entry.isIntersecting) xp.classList.add("wait");
    }, { threshold: [0, .6] }).observe(xp);
  }

  /* ---------- la barre flottante suit la lecture ---------- */
  const links = $$(".nav nav a, .nav-end .btn");
  const sections = $$("[data-view]");
  let lastY = scrollY;
  function follow() {
    const line = innerHeight * 0.4;
    let current = "accueil", chapter = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top <= line) { current = s.dataset.view; chapter = s.id; } });
    if (scrollY < 80) current = "accueil"; // tout en haut, aucune rubrique n'est « en cours »
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) current = "contact";
    links.forEach((a) => {
      if (a.getAttribute("href") === "#" + current) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
    const sub = document.getElementById("sub");
    sub.hidden = current !== "projets";
    // on descend : elle laisse la place ; on remonte : elle revient
    if (Math.abs(scrollY - lastY) > 4) { sub.classList.toggle("away", scrollY > lastY); lastY = scrollY; }
    sub.querySelectorAll("a").forEach((a) => {
      if (a.getAttribute("href") !== "#" + chapter) return a.removeAttribute("aria-current");
      a.setAttribute("aria-current", "location");
      // sur un petit écran la barre défile : on garde le domaine en cours en vue
      if (sub.scrollWidth > sub.clientWidth) sub.scrollLeft = a.offsetLeft - (sub.clientWidth - a.offsetWidth) / 2;
    });
  }
  let following = false;
  addEventListener("scroll", () => {
    if (following) return;
    following = true;
    requestAnimationFrame(() => { following = false; follow(); });
  }, { passive: true });
  addEventListener("resize", follow);

  /* ---------- le noyau qui tourne ---------- */
  const screen = $("#screen"), fit = $("#fit"), input = $("#cmd"), state = $("#state");
  const controls = [input, $("#restart"), ...$$("#keys button")];
  let emu = null, ready = false, busy = false, onScreen = true;
  let mouseCol = 0, mouseRow = 0;

  // le message est une fonction, pour pouvoir le redire dans l'autre langue
  let message = () => "";
  function say(next) {
    message = next;
    state.textContent = message();
  }
  function setReady(value, next) {
    ready = value;
    controls.forEach((c) => { c.disabled = !value; });
    state.classList.toggle("ready", value);
    say(next);
  }

  // codes d'un clavier QWERTY, la disposition par défaut du noyau
  const KEYS = new Map([[" ", 0x39], ["\n", 0x1c]]);
  [[0x02, "1234567890-="], [0x10, "qwertyuiop[]"], [0x1e, "asdfghjkl;'"], [0x2c, "zxcvbnm,./"]]
    .forEach(([first, chars]) => [...chars].forEach((c, i) => KEYS.set(c, first + i)));
  function scancodes(ch) {
    const shifted = ch === "_" || ch !== ch.toLowerCase();
    const code = KEYS.get(ch === "_" ? "-" : ch.toLowerCase());
    if (code === undefined) return [];
    return shifted ? [0x2a, code, code | 0x80, 0xaa] : [code, code | 0x80];
  }

  // notre noyau attend les touches en tournant en boucle : on le met en pause dès que personne ne s'en sert
  let awake = true, sleepTimer = 0;
  function rest() {
    if (emu && ready && awake && !busy) { awake = false; emu.stop(); } // jamais au milieu d'une commande
  }
  function wake(ms) {
    if (!emu || !ready) return;
    clearTimeout(sleepTimer);
    if (!awake) { awake = true; emu.run(); }
    sleepTimer = setTimeout(rest, ms);
  }

  // le noyau ne garde qu'une touche en attente : on les envoie une par une
  async function type(command) {
    if (!ready || busy) return;
    busy = true;
    wake(20000);
    for (const ch of command + "\n") {
      const codes = scancodes(ch);
      if (codes.length) await emu.keyboard_send_scancodes(codes);
      await wait(45);
    }
    busy = false;
    wake(6000); // le temps d'écrire sa réponse, ou de redémarrer
  }

  async function start() {
    if (location.protocol === "file:") {
      say(() => t("Ouvrez le site par un serveur pour démarrer le noyau.", "Serve the site over HTTP to boot the kernel."));
      return;
    }
    say(() => t("Démarrage de notre noyau…", "Booting our kernel…"));
    try {
      const res = await fetch("kernel/kfs.bin.gz");
      if (!res.ok) throw new Error(res.status);
      const image = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      const t0 = performance.now();
      emu = new V86({
        wasm_path: "vendor/v86.wasm",
        bios: { url: "vendor/seabios.bin" },
        vga_bios: { url: "vendor/vgabios.bin" },
        multiboot: { buffer: image },
        memory_size: 128 * 1024 * 1024,
        screen_container: screen,
        screen: { use_graphical_text: true }, // la vraie police du BIOS VGA
        disable_keyboard: true, // sinon l'émulateur capte le clavier de toute la page
        disable_mouse: true,
        disable_speaker: true,
        autostart: true,
      });
      // l'écran n'existe qu'une fois l'émulateur initialisé
      await new Promise((resolve) => emu.add_listener("emulator-ready", resolve));
      const booted = await emu.wait_until_vga_screen_contains("kernel$>", { timeout_msec: 30000 });
      if (!booted) { say(() => t("Le noyau ne répond pas : rechargez la page.", "The kernel is not responding: reload the page.")); return; }
      const seconds = ((performance.now() - t0) / 1000).toFixed(1);
      setReady(true, () => t(`démarré en ${seconds.replace(".", ",")} s`, `booted in ${seconds} s`));
      await type("help"); // montre au visiteur ce qu'il peut taper
      if (!onScreen) rest(); // démarré hors de vue : on attend le visiteur
    } catch (error) {
      console.error(error);
      say(() => t("Impossible de charger le noyau.", "Could not load the kernel."));
    }
  }

  $("#form").addEventListener("submit", (e) => {
    e.preventDefault();
    if (busy) return;
    const value = input.value;
    input.value = "";
    type(value);
  });
  $$("#keys button").forEach((b) => b.addEventListener("click", () => {
    // la réponse doit être sous les yeux : on amène la machine entière à l'écran
    $(".machine").scrollIntoView({ block: "nearest", behavior: reduced ? "instant" : "smooth" });
    type(b.dataset.cmd);
  }));
  fit.addEventListener("click", () => input.focus({ preventScroll: true }));

  // la souris du noyau avance d'une case de texte à la fois : on la place sous le pointeur
  fit.addEventListener("pointermove", (e) => {
    if (!ready) return;
    wake(1500);
    const r = screen.getBoundingClientRect();
    const col = Math.max(0, Math.min(79, Math.floor(((e.clientX - r.left) / r.width) * 80)));
    const row = Math.max(0, Math.min(24, Math.floor(((e.clientY - r.top) / r.height) * 25)));
    if (col === mouseCol && row === mouseRow) return;
    emu.bus.send("mouse-delta", [col - mouseCol, mouseRow - row]);
    mouseCol = col;
    mouseRow = row;
  });

  $("#restart").addEventListener("click", async () => {
    setReady(false, () => t("Redémarrage…", "Restarting…"));
    clearTimeout(sleepTimer);
    awake = true;
    emu.run();
    emu.restart();
    mouseCol = mouseRow = 0;
    await wait(1500);
    setReady(true, () => t("redémarré", "restarted"));
    wake(8000);
  });

  // processeur en pause hors de vue, pour ne pas chauffer la machine du visiteur
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (!onScreen) rest();
  }).observe(fit);

  /* ---------- coloration du code ---------- */
  const RULES = {
    c: /(\/\*[\s\S]*?\*\/|\/\/.*$)|\b(0x[0-9A-Fa-f]+|\d+)\b|\b(static|void|if|while|return|const|sizeof|char|size_t|ui8_t|ui32_t)\b|(?!)/gm,
    asm: /(;.*$)|\b(0x[0-9A-Fa-f]+|\d+)\b|\b(mov|push|call|ret|or|extern)\b|\b(eax|ebx|esp|cr0|cr3)\b/gm,
  };
  const CLASSES = ["c-com", "c-num", "c-key", "c-reg"];
  $$("pre[data-lang]").forEach((pre) => {
    const code = pre.textContent;
    const out = document.createDocumentFragment();
    let last = 0;
    for (const m of code.matchAll(RULES[pre.dataset.lang])) {
      const span = document.createElement("span");
      span.className = CLASSES[m.slice(1).findIndex((g) => g !== undefined)];
      span.textContent = m[0];
      out.append(code.slice(last, m.index), span);
      last = m.index + m[0].length;
    }
    out.append(code.slice(last));
    pre.replaceChildren(out);
  });

  /* ---------- le noyau en onglets ---------- */
  const tabs = $$(".tabs button"), panels = $$(".step"), segments = $$(".seg[data-seg]");
  function select(index) {
    tabs.forEach((t, i) => { t.setAttribute("aria-selected", String(i === index)); t.tabIndex = i === index ? 0 : -1; });
    panels.forEach((p, i) => { p.hidden = i !== index; });
    const wanted = panels[index].dataset.focus.split(" ");
    segments.forEach((s) => s.classList.toggle("on", wanted.includes(s.dataset.seg)));
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", (e) => {
      const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!move) return;
      e.preventDefault();
      const next = (i + move + tabs.length) % tabs.length;
      select(next);
      tabs[next].focus();
    });
  });
  select(0);

  /* ---------- copier l'adresse ---------- */
  $$("[data-need]").forEach((el) => { el.hidden = !CONFIG[el.dataset.need]; });
  $("#copy").addEventListener("click", async (e) => {
    try {
      await navigator.clipboard.writeText(CONFIG.email);
      e.target.textContent = t("Adresse copiée", "Address copied");
    } catch {
      e.target.textContent = t("Copie impossible, sélectionnez l'adresse", "Copy failed, please select the address");
    }
  });

  /* ---------- le parcours en courbe ---------- */
  let total = 0;
  const points = PROJECTS.map(([date, label, hours]) => ({ date, label, hours, time: Date.parse(date), total: (total += hours) }));
  const number = (n) => n.toLocaleString(I18N.locale);
  const day = (d) => new Date(d).toLocaleDateString(I18N.locale, { day: "numeric", month: "long", year: "numeric" });
  function fillTable() {
    $("#total").textContent = number(total);
    $("#rows").replaceChildren(...points.map((p) => {
      const tr = document.createElement("tr");
      [day(p.date), p.label, number(p.hours) + " h"].forEach((text) => {
        const td = document.createElement("td");
        td.textContent = text;
        tr.append(td);
      });
      return tr;
    }));
  }
  fillTable();

  // repères écrits sur la courbe : [projet, texte, texte anglais, décalage horizontal, hauteur au-dessus]
  const MARKS = [
    ["minishell", "minishell", "minishell", -52, 46],
    ["miniRT", "miniRT", "miniRT", -12, 54],
    ["ft_transcendence", "Tronc commun terminé", "Common core done", -116, 62],
    ["kfs-2", "Premiers noyaux", "First kernels", -84, 48],
    ["kfs-3", "kfs-3", "kfs-3", -16, 42],
  ];
  const NS = "http://www.w3.org/2000/svg";
  function el(tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    for (const k in attrs) node.setAttribute(k, attrs[k]);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function drawChart() {
    const box = $("#chart");
    const phone = matchMedia("(max-width: 759px)").matches;
    const W = box.clientWidth, small = W < 640, H = phone ? 340 : small ? 300 : 440;
    const left = 44, right = 8, top = 56, bottom = 30;
    // de la place à droite et en haut pour les prochains projets (kfs-4 et la suite) : suit data.js
    const t0 = Date.parse("2024-11-01"), t1 = points[points.length - 1].time + (phone ? 90 : small ? 560 : 300) * 864e5, max = Math.ceil((total * 1.25) / 500) * 500;
    const x = (t) => left + ((t - t0) / (t1 - t0)) * (W - left - right);
    const y = (v) => top + (1 - v / max) * (H - top - bottom);
    const month = (time) => new Date(time).toLocaleDateString(I18N.locale, { month: "long", year: "numeric" });
    const first = month(points[0].time), latest = month(points[points.length - 1].time);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, height: H, role: "img",
      "aria-label": t(`Heures de projets validés cumulées, de 0 à ${number(total)} entre ${first} et ${latest}. En cours : ${ONGOING.join(", ")}. Le détail est dans le tableau qui suit.`,
        `Cumulative hours of passed projects, from 0 to ${number(total)} between ${first} and ${latest}. In progress: ${ONGOING.join(", ")}. Details are in the table below.`) });

    for (let v = 0; v <= max; v += 1000) {
      svg.append(el("line", { class: "grid", x1: left, x2: W - right, y1: y(v), y2: y(v) }));
      svg.append(el("text", { class: "tick", x: left - 8, y: y(v) + 4, "text-anchor": "end" }, v ? number(v) : "0 h"));
    }
    // la suite : une zone hachurée et les projets en chantier, sans courbe (rien n'est acquis)
    const from = x(points[points.length - 1].time) + 9, wide = W - right - from;
    const hatch = el("pattern", { id: "hatch", width: 9, height: 9, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" });
    hatch.append(el("line", { x1: 0, y1: 0, x2: 0, y2: 9 }));
    const defs = el("defs", {});
    defs.append(hatch);
    svg.append(defs, el("rect", { class: "todo", x: from, y: y(max), width: wide, height: y(0) - y(max), fill: "url(#hatch)" }));

    // une date par semestre, une par an sur un petit écran
    for (let d = new Date(2025, 0, 1); d < t1; d.setMonth(d.getMonth() + (small ? 12 : 6))) {
      const label = d.toLocaleDateString(I18N.locale, small ? { year: "numeric" } : { month: "short", year: "numeric" });
      svg.append(el("text", { class: "tick", x: x(d.getTime()), y: H - 6, "text-anchor": "middle" }, label));
    }

    let path = `M${x(t0)} ${y(0)}`;
    points.forEach((p) => { path += `H${x(p.time)}V${y(p.total)}`; });
    svg.append(el("path", { class: "area", d: `${path}V${y(0)}Z` }));
    svg.append(el("path", { class: "line", d: path, pathLength: 1 }));

    if (!small) {
      MARKS.forEach(([project, fr, en, dx, up]) => {
        const p = points.find((q) => q.label === project);
        const px = x(p.time), py = y(p.total);
        svg.append(el("line", { class: "lead", x1: px, x2: px, y1: py - 8, y2: py - up + 6 }));
        svg.append(el("text", { class: "mark", x: px + dx, y: py - up }, t(fr, en)));
      });
    }

    // au téléphone, les grandes étapes se lisent à gauche de leur point
    if (phone) {
      MARKS.filter(([project]) => ["minishell", "miniRT", "ft_transcendence"].includes(project)).forEach(([project, fr, en]) => {
        const p = points.find((q) => q.label === project);
        svg.append(el("text", { class: "mark", x: x(p.time) - 8, y: y(p.total) - 8, "text-anchor": "end" }, t(fr, en)));
      });
    }

    // la carte « En cours » est un bouton, posé sur la zone hachurée : il ouvre la liste complète
    const todo = document.createElement("button");
    todo.type = "button";
    todo.className = "todo-card";
    todo.setAttribute("aria-haspopup", "dialog");
    todo.style.cssText = `left:${from + wide / 2}px;top:${(y(max) + y(0)) / 2}px;width:${Math.min(wide - 4, 128)}px`;
    const part = (tag, text, name) => {
      const node = document.createElement(tag);
      node.textContent = text;
      if (name) node.className = name;
      return node;
    };
    const title = part("b", t("En cours", "Ongoing"));
    title.append(part("span", "_", "caret"));
    todo.append(title, ...ONGOING.slice(0, 3).map((name) => part("span", name)),
      part("span", t(`Voir les ${ONGOING.length}`, `See all ${ONGOING.length}`), "todo-more"));
    todo.addEventListener("click", () => ongoing.showModal());

    const tip = document.createElement("div");
    tip.className = "tip";
    tip.hidden = true;
    const dots = points.map((p) => {
      const dot = el("circle", { class: "dot", cx: x(p.time), cy: y(p.total), r: small ? 3.5 : 5 });
      svg.append(dot);
      return dot;
    });
    let active = null;
    function show(e) {
      const r = svg.getBoundingClientRect();
      const mx = ((e.clientX - r.left) / r.width) * W, my = ((e.clientY - r.top) / r.height) * H;
      let best = -1, bestDistance = 28;
      points.forEach((p, i) => {
        const d = Math.hypot(x(p.time) - mx, y(p.total) - my);
        if (d < bestDistance) { best = i; bestDistance = d; }
      });
      if (active) active.classList.remove("on");
      tip.hidden = best < 0;
      if (best < 0) return;
      const p = points[best];
      active = dots[best];
      active.classList.add("on");
      const title = document.createElement("b");
      title.textContent = p.label;
      tip.replaceChildren(title, `${day(p.date)}, ${number(p.hours)} h`);
      tip.style.left = Math.max(90, Math.min(W - 90, x(p.time))) + "px";
      tip.style.top = y(p.total) + "px";
    }
    svg.addEventListener("pointermove", show);
    svg.addEventListener("pointerdown", show);
    svg.addEventListener("pointerleave", () => { tip.hidden = true; if (active) active.classList.remove("on"); });
    // au téléphone elle passe sous la courbe, qui prend toute la largeur
    if (phone) { todo.classList.add("below"); todo.removeAttribute("style"); }
    box.replaceChildren(svg, todo, tip);
  }
  let field = 0; // le domaine ouvert, conservé au changement de langue
  const running = (name) => ONGOING.includes(name);
  const finished = (name) => READY.includes(name);
  function make(tag, text, name) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (name) node.className = name;
    return node;
  }
  function road() {
    const list = make("ol", undefined, "path");
    ["kfs-1", "kfs-2", "kfs-3", ...FIELDS[0][2].map((p) => p[0]).filter((n) => n.startsWith("kfs-"))]
      .forEach((name) => list.append(make("li", name, PROJECTS.some((p) => p[1] === name) ? "done" : finished(name) ? "ready" : running(name) ? "now" : "")));
    return list;
  }
  function showField(index) {
    field = index;
    [...$("#later-tabs").children].forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    const cards = make("ul", undefined, "works");
    [...FIELDS[index][2]].filter((p) => p[1]).sort((a, b) => (finished(b[0]) * 2 + running(b[0])) - (finished(a[0]) * 2 + running(a[0]))).forEach(([name, fr, en, repo]) => {
      const item = make("li", undefined, running(name) || finished(name) ? "now" : "");
      item.append(make("h4", name), make("p", finished(name) ? t("terminé", "finished") : running(name) ? t("en cours", "in progress") : t("à venir", "coming up"), "state"),
        make("p", t(fr, en)));
      if (repo) {
        const link = make("a", t("Lire le code", "Read the code"));
        link.href = `https://github.com/gchinaul/${repo}`;
        link.target = "_blank";
        link.rel = "noopener";
        item.append(link);
      }
      cards.append(item);
    });
    const panel = $("#later-panel");
    panel.replaceChildren(cards);
    if (FIELDS[index][2].some((p) => !p[1])) {
      panel.prepend(make("p", t("Notre noyau, étape par étape, jusqu'à kfs-x. Et à côté, le noyau Linux.",
        "Our kernel, step by step, up to kfs-x. Alongside it, the Linux kernel.")), road());
    }
  }
  function fillOngoing() {
    const rest = FIELDS.reduce((sum, f) => sum + f[2].length, 0) - ONGOING.length - READY.length;
    $("#ongoing-lead").textContent = t(`${ONGOING.length} projets en cours, en orange. Les ${rest} autres viennent ensuite.`,
      `${ONGOING.length} projects in progress, in orange. The other ${rest} come next.`);
    $("#later-tabs").replaceChildren(...FIELDS.map(([fr, en, items], i) => {
      const count = items.filter((p) => running(p[0])).length;
      const tab = make("button", t(fr, en));
      tab.type = "button";
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", "later-panel");
      if (count) {
        tab.setAttribute("aria-label", t(`${fr} : ${count} en cours`, `${en}: ${count} in progress`));
        tab.append(make("span", String(count)));
      }
      tab.addEventListener("click", () => showField(i));
      tab.addEventListener("keydown", (e) => {
        const move = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!move) return;
        e.preventDefault();
        const next = (i + move + FIELDS.length) % FIELDS.length;
        showField(next);
        $("#later-tabs").children[next].focus();
      });
      return tab;
    }));
    showField(field);
  }
  // un clic à côté de la fenêtre la referme
  ongoing.addEventListener("click", (e) => { if (e.target === ongoing) ongoing.close(); });

  // changement de langue : on redit ce que le script a écrit, sans relancer le noyau
  document.addEventListener("langchange", () => {
    fillConfig();
    fillLinks();
    fillFigures();
    state.textContent = message();
    fillTable();
    fillOngoing();
    drawChart();
  });

  fillOngoing();
  drawChart();
  follow();
  // le noyau démarre une fois la page arrivée, pour ne pas la freiner
  const boot = () => setTimeout(start, 900);
  if (document.readyState === "complete") boot(); else addEventListener("load", boot);
})();
