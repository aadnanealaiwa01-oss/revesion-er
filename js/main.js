/* ===== Données des chapitres ===== */
const CHAPTERS = [
  {
    id: "eolienne",
    file: "chapitres/01-eolienne.html",
    tag: "Éolien",
    title: "Énergie éolienne & aérodynamique",
    desc: "Origine du vent, loi cubique, chaîne de conversion, limite de Betz, courbe de puissance, étude d'une éolienne de 300 kW.",
    slides: "Slides 5–30"
  },
  {
    id: "solaire-pv",
    file: "chapitres/02-solaire-pv.html",
    tag: "Solaire",
    title: "Énergie solaire photovoltaïque",
    desc: "Rayonnement solaire, effet photovoltaïque, jonction PN, cellules, panneaux, formules, QCM et examens chronométrés.",
    slides: "Cours interactif"
  },
  {
    id: "ch6-1",
    file: "chapitres/03-chapitre-6-partie-1.html",
    tag: "Chapitre VI · 1",
    title: "Panneau solaire photovoltaïque",
    desc: "Technologies, conditions STC, caractéristique I-V et P-V, température et éclairement, associations de cellules.",
    slides: "Slides 55–83"
  },
  {
    id: "ch6-2",
    file: "chapitres/04-chapitre-6-partie-2.html",
    tag: "Chapitre VI · 2",
    title: "Installer un panneau photovoltaïque",
    desc: "Déclinaison solaire, formule de Cooper, inclinaison, azimut, course du soleil à Agadir, ombrage et espacement.",
    slides: "Slides 84–99"
  },
  {
    id: "ch7",
    file: "chapitres/05-chapitre-7.html",
    tag: "Chapitre VII",
    title: "Installation photovoltaïque",
    desc: "Chaîne de conversion, kit autonome, MPPT, hacheur Boost, batteries, couplages, onduleurs on-grid / off-grid.",
    slides: "Slides 101–121"
  },
  {
    id: "ch8",
    file: "chapitres/06-chapitre-8.html",
    tag: "Chapitre VIII",
    title: "Système photovoltaïque autonome (Off-Grid)",
    desc: "Dimensionnement en 9 étapes, champ PV, batteries, régulateur, onduleur, câbles, étude de cas à Taroudant.",
    slides: "Dimensionnement"
  },
  {
    id: "td1-td2",
    file: "chapitres/td1-td2.html",
    tag: "TD 1 & TD 2",
    title: "TD 1 & TD 2 : Énergie éolienne et photovoltaïque",
    desc: "Travaux dirigés sur l’éolien et le photovoltaïque.",
    slides: "Exercices"
  }
];

const STORE_KEY = "revision-er-vus";

/* ===== Éléments ===== */
const $ = (id) => document.getElementById(id);
const home = $("home"), viewer = $("viewer"), frame = $("frame"), loader = $("loader");
const navList = $("navList"), cards = $("cards");
let done = loadDone();

/* ===== Stockage (protégé : peut être bloqué sur certains navigateurs) ===== */
function loadDone() {
  try { return new Set(JSON.parse(localStorage.getItem(STORE_KEY) || "[]")); }
  catch (e) { return new Set(); }
}
function saveDone() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify([...done])); } catch (e) { /* ignoré */ }
}

/* ===== Construction du menu et des cartes ===== */
CHAPTERS.forEach((c, i) => {
  const li = document.createElement("li");
  li.dataset.search = (c.title + " " + c.tag + " " + c.desc).toLowerCase();
  li.innerHTML = `
    <a href="#${c.id}" class="nav-item" data-id="${c.id}">
      <span class="num">${i + 1}</span>
      <span class="label">${c.title}</span>
      <span class="tick">✓</span>
    </a>`;
  navList.appendChild(li);

  const card = document.createElement("a");
  card.href = "#" + c.id;
  card.className = "card";
  card.dataset.id = c.id;
  card.innerHTML = `
    <span class="tag">${c.tag}</span>
    <h3>${c.title}</h3>
    <p>${c.desc}</p>
    <div class="meta">${c.slides} · Ouvrir →</div>`;
  cards.appendChild(card);
});

/* Bouton pour quitter le plein écran */
const exitBtn = document.createElement("button");
exitBtn.className = "btn exit-full";
exitBtn.textContent = "✕ Quitter le plein écran";
document.body.appendChild(exitBtn);

/* ===== Affichage ===== */
function currentIndex() {
  const id = location.hash.slice(1);
  return CHAPTERS.findIndex((c) => c.id === id);
}

function render() {
  const idx = currentIndex();
  document.body.classList.remove("menu-open");

  // surbrillance du menu
  document.querySelectorAll(".nav-item").forEach((el) => {
    const id = el.dataset.id;
    const isActive = idx === -1 ? id === "accueil" : CHAPTERS[idx].id === id;
    el.classList.toggle("active", isActive);
    el.classList.toggle("done", done.has(id));
  });
  document.querySelectorAll(".card").forEach((el) => el.classList.toggle("done", done.has(el.dataset.id)));
  updateProgress();

  if (idx === -1) {                       // ----- accueil -----
    viewer.hidden = true;
    home.hidden = false;
    frame.removeAttribute("src");
    $("newTabBtn").hidden = true;
    document.title = "Révision Énergies Renouvelables — EEIA S5";
    return;
  }

  // ----- chapitre -----
  const c = CHAPTERS[idx];
  home.hidden = true;
  viewer.hidden = false;
  $("viewerNum").textContent = `${c.tag} · ${c.slides}`;
  $("viewerTitle").textContent = c.title;
  $("doneCheck").checked = done.has(c.id);
  $("prevBtn").disabled = idx === 0;
  $("nextBtn").disabled = idx === CHAPTERS.length - 1;
  $("newTabBtn").href = c.file;
  $("newTabBtn").hidden = false;
  document.title = c.title + " — Révision EEIA S5";

  if (frame.dataset.current !== c.file) {
    loader.classList.remove("off");
    frame.dataset.current = c.file;
    frame.src = c.file;
  }
}

frame.addEventListener("load", () => {
  if (frame.getAttribute("src")) loader.classList.add("off");
});

/* ===== Progression ===== */
function updateProgress() {
  const n = done.size;
  $("progressText").textContent = `${n} / ${CHAPTERS.length}`;
  $("progressFill").style.width = (n / CHAPTERS.length) * 100 + "%";
}

$("doneCheck").addEventListener("change", (e) => {
  const idx = currentIndex();
  if (idx === -1) return;
  const id = CHAPTERS[idx].id;
  e.target.checked ? done.add(id) : done.delete(id);
  saveDone();
  render();
});

$("resetBtn").addEventListener("click", () => {
  if (confirm("Effacer la progression ?")) {
    done.clear();
    saveDone();
    render();
  }
});

/* ===== Navigation ===== */
function go(delta) {
  const idx = currentIndex() + delta;
  if (idx >= 0 && idx < CHAPTERS.length) location.hash = CHAPTERS[idx].id;
}
$("prevBtn").addEventListener("click", () => go(-1));
$("nextBtn").addEventListener("click", () => go(1));
window.addEventListener("hashchange", render);

/* ===== Recherche dans le menu ===== */
$("search").addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  navList.querySelectorAll("li").forEach((li) => li.classList.toggle("hidden", q && !li.dataset.search.includes(q)));
});

/* ===== Menu mobile ===== */
$("menuBtn").addEventListener("click", () => document.body.classList.toggle("menu-open"));
$("overlay").addEventListener("click", () => document.body.classList.remove("menu-open"));

/* ===== Plein écran ===== */
function toggleFull() {
  if (currentIndex() === -1) return;
  document.body.classList.toggle("full");
}
$("fullBtn").addEventListener("click", toggleFull);
exitBtn.addEventListener("click", toggleFull);

/* ===== Raccourcis clavier ===== */
document.addEventListener("keydown", (e) => {
  if (e.target.matches("input, textarea")) return;
  if (e.key === "ArrowRight") go(1);
  else if (e.key === "ArrowLeft") go(-1);
  else if (e.key === "f" || e.key === "F") toggleFull();
  else if (e.key === "h" || e.key === "H") location.hash = "accueil";
  else if (e.key === "Escape") document.body.classList.remove("full", "menu-open");
});

render();
