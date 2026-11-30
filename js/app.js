// StageFinder — version GitHub Pages + Firebase
import { firebaseConfig } from "./firebase-config.js?v=4";

const V = "13.4.0";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- Constantes ---------- */
const STATUS = [
  ["not_contacted", "Non contactée", "#71877f"],
  ["to_contact", "À contacter", "#70b7ff"],
  ["waiting", "En attente", "#ffc765"],
  ["follow_up", "À relancer", "#ff9f5a"],
  ["positive", "Réponse positive", "#67e3a8"],
  ["rejected", "Refus", "#ff7185"],
  ["found", "Stage trouvé", "#69edba"],
  ["paused", "En pause", "#9c8cff"],
];
const ST = Object.fromEntries(STATUS.map(([k, l, c]) => [k, { label: l, color: c }]));
const DOMAINS = ["Informatique", "Électronique", "Audiovisuel"];
const PRIORITY = [["high", "Haute"], ["normal", "Normale"], ["low", "Basse"]];
const THEMES = [
  { name: "Menthe", accent: "#69edba", strong: "#35c991", soft: "#153b30", text: "#052319" },
  { name: "Sable", accent: "#e3b27c", strong: "#c98f50", soft: "#3b2c1b", text: "#2a1a08" },
  { name: "Corail", accent: "#ff8a8a", strong: "#ef6464", soft: "#3e1c22", text: "#2e0a0d" },
  { name: "Lavande", accent: "#b2a4ff", strong: "#8d7cf5", soft: "#27224a", text: "#140f33" },
];
const QUOTES = [
  "Bonjour, avance tranquillement : une entreprise à la fois.",
  "Chaque appel te rapproche de ton stage.",
  "Une relance polie vaut mieux qu'une attente silencieuse.",
  "Aujourd'hui, une fiche de plus, c'est déjà une victoire.",
  "Le bon stage se trouve souvent après le cinquième contact.",
];
const TERMS = [
  ["Maintenance informatique", "Préparer, réparer et entretenir des ordinateurs.", ["diagnostic", "dépannage PC", "Windows / Linux", "composants", "antivirus"]],
  ["Assistance informatique", "Aider les utilisateurs à résoudre leurs problèmes quotidiens.", ["support technique", "help desk", "imprimantes", "logiciels", "comptes utilisateurs"]],
  ["Réseaux et télécommunications", "Installer et vérifier les connexions et équipements réseau.", ["Wi-Fi", "routeur", "switch", "câblage réseau", "fibre optique"]],
  ["Cybersécurité", "Protéger les appareils, les comptes, les réseaux et les données.", ["sauvegardes", "mots de passe", "droits d’accès", "pare-feu", "surveillance réseau"]],
  ["Création de sites web", "Créer, modifier et entretenir des pages ou des sites internet.", ["HTML / CSS", "WordPress", "maintenance web", "responsive", "correction de bugs"]],
  ["Développement informatique", "Réaliser de petits programmes, outils ou automatisations.", ["applications", "scripts", "bases de données", "automatisation", "tests"]],
  ["Réparation électronique", "Diagnostiquer et remettre en état des appareils ou des cartes.", ["soudure", "multimètre", "composants", "cartes électroniques", "tests"]],
  ["Domotique et objets connectés", "Installer des équipements intelligents, des capteurs et des sécurités.", ["IoT", "capteurs", "alarmes", "vidéosurveillance", "contrôle d’accès"]],
  ["Électronique industrielle", "Participer à la maintenance d’équipements et de machines automatisées.", ["automatismes", "maintenance de machines", "robots", "microcontrôleurs", "systèmes embarqués"]],
  ["Audiovisuel", "Préparer, installer ou maintenir du matériel audio et vidéo.", ["caméras", "sonorisation", "éclairage", "montage vidéo", "streaming"]],
  ["Téléphonie et appareils numériques", "Réparer ou configurer des appareils électroniques du quotidien.", ["smartphones", "tablettes", "consoles", "périphériques", "diagnostic"]],
  ["Reconditionnement", "Contrôler, nettoyer et remettre du matériel en état pour le réutiliser.", ["tests matériels", "nettoyage", "remise en état"]],
];
const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  pulse: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
  chat: '<path d="M4 5h16v11H8l-4 4z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1"/><path d="M2 19h20"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5M4 20h16"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5M4 20h16"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  phone: '<path d="M5 4h4l2 5-3 2a11 11 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  nav: '<path d="M3 11l18-8-8 18-2-8z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  focus: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4"/><circle cx="12" cy="12" r="3"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
};
const ic = (n) => `<i data-ic="${n}"><svg viewBox="0 0 24 24">${ICONS[n] || ""}</svg></i>`;
function paintIcons(root = document) { $$("i[data-ic]", root).forEach((i) => { if (!i.firstChild) i.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[i.dataset.ic] || ""}</svg>`; }); }

/* ---------- Outils ---------- */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todayISO = () => new Date().toISOString().slice(0, 10);
const nowISO = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
const fmtDate = (d) => { if (!d) return "—"; const x = new Date(d.length === 10 ? d + "T12:00:00" : d); return isNaN(x) ? "—" : x.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }); };
const fmtDT = (d) => { const x = new Date(d); return isNaN(x) ? "—" : x.toLocaleString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); };
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + Number(n || 0)); return d.toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
function km(a, b) { const R = 6371, t = Math.PI / 180; const dLa = (b.lat - a.lat) * t, dLo = (b.lng - a.lng) * t; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function toast(msg, ms = 2600) { const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.add("hidden"), ms); }
async function geocode(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fr&q=${encodeURIComponent(q)}`, { headers: { "Accept-Language": "fr" } });
  const j = await r.json(); return j[0] ? { lat: +j[0].lat, lng: +j[0].lon } : null;
}

/* ---------- État ---------- */
const S = {
  user: null, me: null, owner: null, ownerName: "", shares: [],
  boards: [], companies: [], comments: [], board: null,
  view: "home", sel: null,
  f: { q: "", dom: "all", city: "all", st: "all", fav: false, focus: false, near: null, nearText: "", radius: 15 },
  followTab: "all", talkTarget: "general", histTab: "history", hist: [], histF: { who: "all", act: "all", q: "" },
  undo: [], unsub: [], map: null, layer: null,
};
let FB = {};

/* ---------- Démarrage ---------- */
paintIcons();
applyTheme(+localStorage.getItem("sf-theme") || 0);
if (!firebaseConfig.apiKey) { $("#noconfig").classList.remove("hidden"); }
else boot();

async function boot() {
  const [appM, authM, fsM] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const app = appM.initializeApp(firebaseConfig);
  FB = { ...authM, ...fsM, auth: authM.getAuth(app), db: fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache() }) };
  FB.onAuthStateChanged(FB.auth, async (u) => {
    S.unsub.forEach((f) => f()); S.unsub = [];
    if (!u) { $("#app").classList.add("hidden"); $("#login").classList.remove("hidden"); return; }
    S.user = u;
    const ref = FB.doc(FB.db, "users", u.uid);
    let snap = await FB.getDoc(ref);
    if (!snap.exists()) { await FB.setDoc(ref, { name: u.displayName || u.email.split("@")[0], email: u.email.toLowerCase(), createdAt: nowISO() }); snap = await FB.getDoc(ref); }
    S.me = { uid: u.uid, ...snap.data() };
    $("#meName").textContent = S.me.name;
    $("#login").classList.add("hidden"); $("#app").classList.remove("hidden");
    await loadShares();
    setOwner(u.uid, S.me.name);
  });
}

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault(); $("#loginError").textContent = ""; $("#loginBtn").disabled = true;
  try { await FB.signInWithEmailAndPassword(FB.auth, $("#loginEmail").value.trim(), $("#loginPass").value); }
  catch (err) { $("#loginError").textContent = "E-mail ou mot de passe incorrect."; }
  $("#loginBtn").disabled = false;
});
$("#resetBtn").onclick = async () => {
  const em = $("#loginEmail").value.trim(); if (!em) { $("#loginError").textContent = "Écris ton e-mail d'abord."; return; }
  try { await FB.sendPasswordResetEmail(FB.auth, em); toast("E-mail de réinitialisation envoyé."); } catch { $("#loginError").textContent = "Envoi impossible pour cet e-mail."; }
};
$("#logoutBtn").onclick = () => FB.signOut(FB.auth);
$("#meName").title = "Changer mon nom affiché";
$("#meName").onclick = () => openModal("Mon nom affiché", "Enregistrer", `<label class="full">Nom visible par les autres<input id="me-name" value="${esc(S.me.name)}"></label>`, async () => {
  const n = $("#me-name").value.trim(); if (!n) return false;
  await FB.updateDoc(FB.doc(FB.db, "users", S.me.uid), { name: n }); S.me.name = n; $("#meName").textContent = n; toast("Nom modifié.");
});

/* ---------- Données ---------- */
const col = (name) => FB.collection(FB.db, "users", S.owner, name);
const dref = (name, id) => FB.doc(FB.db, "users", S.owner, name, id);

async function loadShares() {
  try {
    const q = await FB.getDocs(FB.collection(FB.db, "shares", S.me.email, "owners"));
    S.shares = q.docs.map((d) => ({ uid: d.id, ...d.data() })).filter((x) => x.active);
  } catch { S.shares = []; }
  const sel = $("#ownerSelect");
  if (!S.shares.length) { sel.classList.add("hidden"); return; }
  sel.innerHTML = `<option value="${S.me.uid}">Mon suivi</option>` + S.shares.map((s) => `<option value="${s.uid}">Suivi de ${esc(s.ownerName)}</option>`).join("");
  sel.classList.remove("hidden");
  sel.onchange = () => { const s = S.shares.find((x) => x.uid === sel.value); setOwner(sel.value, s ? s.ownerName : S.me.name); };
}

function setOwner(ownerUid, ownerName) {
  S.unsub.forEach((f) => f()); S.unsub = [];
  S.owner = ownerUid; S.ownerName = ownerName; S.sel = null; S.undo = []; updateUndo();
  $("#navAccess").classList.toggle("hidden", ownerUid !== S.me.uid);
  setSync("busy");
  S.unsub.push(FB.onSnapshot(col("workspaces"), (q) => {
    S.boards = q.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
    const live = S.boards.filter((b) => !b.deletedAt);
    const saved = localStorage.getItem("sf-board-" + S.owner);
    if (!S.board || !live.find((b) => b.id === S.board)) S.board = (live.find((b) => b.id === saved) || live[live.length - 1] || {}).id || null;
    renderBoards(); render(); setSync("ok");
  }, () => setSync("off")));
  S.unsub.push(FB.onSnapshot(col("companies"), (q) => { S.companies = q.docs.map((d) => ({ id: d.id, ...d.data() })); render(); setSync("ok"); }, () => setSync("off")));
  S.unsub.push(FB.onSnapshot(col("comments"), (q) => { S.comments = q.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.at.localeCompare(a.at)); if (["talk", "explore", "map"].includes(S.view)) render(); }));
}
function setSync(s) { const el = $("#syncState"); el.className = "sync" + (s === "busy" ? " busy" : s === "off" ? " off" : ""); el.lastChild.textContent = s === "busy" ? "Synchronisation…" : s === "off" ? "Hors ligne" : "Synchronisé"; }

const board = () => S.boards.find((b) => b.id === S.board);
const comps = () => S.companies.filter((c) => c.workspaceId === S.board && !c.deletedAt).sort((a, b) => a.name.localeCompare(b.name, "fr"));
const actor = () => ({ actorUid: S.me.uid, actorName: S.me.name });

async function log(action, target, extra = {}) {
  try { await FB.addDoc(col("history"), { at: nowISO(), action, target, boardId: S.board, ...actor(), ...extra }); } catch {}
}
async function saveCompany(c, action = "update", label) {
  const before = S.companies.find((x) => x.id === c.id) || null;
  const data = { ...c, updatedAt: nowISO() }; delete data.id;
  setSync("busy");
  await FB.setDoc(dref("companies", c.id), data);
  S.undo.push({ kind: "companies", id: c.id, before }); updateUndo();
  log(action, c.name, { targetId: c.id, detail: label || "" });
}
async function saveBoard(b, action = "board", label) {
  const before = S.boards.find((x) => x.id === b.id) || null;
  const data = { ...b, updatedAt: nowISO() }; delete data.id;
  await FB.setDoc(dref("workspaces", b.id), data);
  S.undo.push({ kind: "workspaces", id: b.id, before }); updateUndo();
  if (label) log(action, b.name, { detail: label });
}
function updateUndo() { const b = $("#undoBtn"); b.disabled = !S.undo.length; b.title = S.undo.length ? "Annuler la dernière action" : "Aucune action à annuler"; }
$("#undoBtn").onclick = async () => {
  const u = S.undo.pop(); updateUndo(); if (!u) return;
  if (u.before) { const d = { ...u.before }; delete d.id; await FB.setDoc(dref(u.kind, u.id), d); }
  else await FB.deleteDoc(dref(u.kind, u.id));
  log("undo", u.before?.name || "élément"); toast("Action annulée.");
};

/* ---------- Tableaux ---------- */
function renderBoards() {
  const sel = $("#boardSelect");
  const live = S.boards.filter((b) => !b.deletedAt);
  sel.innerHTML = live.map((b) => `<option value="${b.id}" ${b.id === S.board ? "selected" : ""}>${esc(b.name)}</option>`).join("") +
    `<option value="__new">＋ Nouveau tableau</option><option value="__import">＋ Importer un tableau Excel</option>`;
  if (!live.length) sel.value = "";
}
$("#boardSelect").onchange = (e) => {
  const v = e.target.value;
  if (v === "__new") { renderBoards(); return newBoardModal(); }
  if (v === "__import") { renderBoards(); S.importMode = "new"; return $("#fileInput").click(); }
  S.board = v; S.sel = null; localStorage.setItem("sf-board-" + S.owner, v); render();
};
$("#deleteBoardBtn").onclick = async () => {
  const b = board(); if (!b) return;
  if (!confirmBox(`Mettre le tableau « ${b.name} » à la corbeille ? Tu pourras le restaurer depuis Historique > Corbeille.`)) return;
  await saveBoard({ ...b, deletedAt: nowISO(), deletedBy: S.me.name }, "delete", "Tableau mis à la corbeille");
  S.board = null; toast("Tableau mis à la corbeille.");
};
function confirmBox(msg) { return window.confirm(msg); }

function newBoardModal() {
  openModal("Nouveau tableau", "Créer un tableau", `
    <label class="full">Nom du tableau<input id="nb-name" placeholder="Ex. PFMP_reseau_2027" required></label>
    <label>Date de début du stage<input type="date" id="nb-date"></label>
    <label>Relance après (jours)<input type="number" id="nb-rem" value="7" min="1"></label>`, async () => {
    const name = $("#nb-name").value.trim(); if (!name) return false;
    const b = { id: uid(), ownerId: S.owner, name, kind: "manual", country: "France", stageDate: $("#nb-date").value, reminderDays: +$("#nb-rem").value || 7, createdAt: nowISO(), deletedAt: "", deletedBy: "" };
    await saveBoard(b, "board", "Tableau créé"); S.board = b.id; localStorage.setItem("sf-board-" + S.owner, b.id); toast("Tableau créé.");
  });
}

/* ---------- Navigation ---------- */
$$("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go)));
function go(v) {
  S.view = v;
  $$(".nav button").forEach((b) => b.classList.toggle("active", b.dataset.go === v));
  $$(".view").forEach((s) => s.classList.toggle("hidden", s.id !== "view-" + v));
  render();
}
function render() {
  if (!S.me) return;
  const fn = { home: rHome, explore: rExplore, follow: rFollow, map: rMap, talk: rTalk, history: rHistory, access: rAccess }[S.view];
  fn(); paintIcons();
}
function noBoard(el) {
  el.innerHTML = `<div class="page"><div class="card empty"><h2>Aucun tableau</h2><p>Crée ton premier tableau ou importe un fichier Excel pour commencer.</p>
  <button class="btn primary" id="nb1">${ic("plus")}Nouveau tableau</button> <button class="btn" id="nb2">${ic("upload")}Importer un Excel</button></div></div>`;
  $("#nb1").onclick = newBoardModal; $("#nb2").onclick = () => { S.importMode = "new"; $("#fileInput").click(); };
}

/* ---------- Calculs ---------- */
function isOverdue(c) { return c.contactStatus === "waiting" && c.followUpAt && c.followUpAt <= todayISO(); }
function stats(list) {
  return {
    total: list.length,
    contacted: list.filter((c) => !["not_contacted", "to_contact"].includes(c.contactStatus)).length,
    never: list.filter((c) => ["not_contacted", "to_contact"].includes(c.contactStatus)).length,
    waiting: list.filter((c) => c.contactStatus === "waiting").length,
    follow: list.filter((c) => c.contactStatus === "follow_up" || isOverdue(c)).length,
    answers: list.filter((c) => ["positive", "rejected", "found"].includes(c.contactStatus)).length,
  };
}

/* ---------- Accueil ---------- */
function rHome() {
  const el = $("#view-home"); const b = board(); if (!b) return noBoard(el);
  const list = comps(); const s = stats(list);
  const q = QUOTES[new Date().getDate() % QUOTES.length];
  let big = "DATE À CHOISIR", sub = "Choisis la date de début de ton stage.";
  if (b.stageDate) { const d = daysBetween(todayISO(), b.stageDate); big = d > 0 ? `J-${d}` : d === 0 ? "C'EST AUJOURD'HUI" : "STAGE COMMENCÉ"; sub = `Début prévu le ${fmtDate(b.stageDate)}.` + (d > 0 ? ` Encore ${d} jours.` : ""); }
  const due = list.filter((c) => c.contactStatus === "follow_up" || isOverdue(c));
  const doms = DOMAINS.map((d) => ({ d, n: list.filter((c) => (c.domains || []).includes(d)).length }));
  el.innerHTML = `<div class="page">
    <div class="hero"><div><p class="kicker">La pensée du jour</p><h1 class="title">${esc(q)}</h1><p class="soft small">${esc(b.name)} · ${esc(b.country || "Pays à définir")}${S.owner !== S.me.uid ? " · suivi de " + esc(S.ownerName) : ""}</p></div>
      <button class="btn primary" data-go2="explore">${ic("search")}Explorer les entreprises</button></div>
    <div class="card stage-card"><div><p class="kicker" style="color:var(--text-soft)">${ic("cal")} Début du stage</p><div class="stage-big">${big}</div><p class="soft">${sub}</p></div>
      <div class="stage-form"><label>Date de début<input type="date" id="h-date" value="${esc(b.stageDate || "")}"></label>
      <label>Relance après (jours)<input type="number" id="h-rem" min="1" value="${b.reminderDays || 7}"></label>
      <div class="full soft small" style="text-align:center">${ic("check")} Sauvegarde automatique</div></div></div>
    <div class="stats">
      ${[["Entreprises", s.total, "building"], ["Contactées", s.contacted, "check"], ["Jamais contactées", s.never, "user"], ["En attente", s.waiting, "cal"], ["À relancer", s.follow, "bell"], ["Réponses", s.answers, "chat"]]
        .map(([l, n, i]) => `<div class="card stat"><div class="lbl">${l}${ic(i)}</div><div class="num">${String(n).padStart(2, "0")}</div></div>`).join("")}
    </div>
    <div class="two">
      <div class="card"><div class="card-h"><div class="badge-ic" style="color:var(--red)">${ic("bell")}</div><div><h3>Relances intelligentes</h3><p>Les échéances qui demandent ton attention.</p></div><span class="spacer"></span><span class="chip">${due.length}</span></div>
        ${due.length ? due.map((c) => `<div class="info" style="grid-template-columns:1fr auto;cursor:pointer" data-open="${c.id}"><div><b>${esc(c.name)}</b><div class="small soft">Relance prévue le ${fmtDate(c.followUpAt)}</div></div><span class="pill" style="--sc:${ST.follow_up.color}">À relancer</span></div>`).join("")
        : `<div class="empty">${ic("check")}<p><b>Aucune relance en retard</b><br><span class="small">Tout est à jour pour le moment.</span></p></div>`}
        <button class="btn small ghost" data-go2="follow">Ouvrir le suivi</button></div>
      <div class="card"><div class="card-h"><div class="badge-ic" style="color:var(--accent)">${ic("chart")}</div><div><h3>Répartition des domaines</h3><p>La structure de ton tableau actuel.</p></div></div>
        ${doms.map(({ d, n }) => { const p = s.total ? Math.round((n / s.total) * 100) : 0; return `<div class="dom-row"><div><b>${d}</b><div class="small faint">${n} entreprises</div></div><div class="bar"><span style="width:${p}%"></span></div><div class="small soft">${p}%</div></div>`; }).join("")}
        <p class="small soft">${ic("star")} ${list.filter((c) => c.favorite).length} favoris · ${ic("pin")} ${list.filter((c) => c.latitude).length} localisées</p></div>
    </div></div>`;
  const save = async () => { await saveBoard({ ...b, stageDate: $("#h-date").value, reminderDays: +$("#h-rem").value || 7 }); };
  $("#h-date").onchange = save; $("#h-rem").onchange = save;
  bindCommon(el);
}
function bindCommon(el) {
  $$("[data-go2]", el).forEach((x) => (x.onclick = () => go(x.dataset.go2)));
  $$("[data-open]", el).forEach((x) => (x.onclick = (e) => { if (e.target.closest(".star")) return; S.sel = x.dataset.open; go("explore"); }));
}

/* ---------- Explorer ---------- */
function filtered() {
  const f = S.f; const q = norm(f.q);
  return comps().filter((c) =>
    (!q || norm([c.name, c.subdomain, c.detailedActivity, c.city, (c.tags || []).join(" "), c.notes].join(" ")).includes(q)) &&
    (f.dom === "all" || (c.domains || []).includes(f.dom)) &&
    (f.city === "all" || c.city === f.city) &&
    (f.st === "all" || c.contactStatus === f.st || (f.st === "follow_up" && isOverdue(c))) &&
    (!f.fav || c.favorite) &&
    (!f.focus || ["not_contacted", "to_contact", "follow_up"].includes(c.contactStatus) || isOverdue(c)) &&
    (!f.near || (c.latitude && km(f.near, { lat: +c.latitude, lng: +c.longitude }) <= f.radius)));
}
function rExplore() {
  const el = $("#view-explore"); if (!board()) return noBoard(el);
  const cities = [...new Set(comps().map((c) => c.city).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
  const f = S.f;
  if (!el.querySelector(".filters")) {
    el.innerHTML = `<div class="filters">
      <input id="f-q" placeholder="Rechercher…" style="width:180px">
      <select id="f-dom"></select><select id="f-city"></select><select id="f-st"></select>
      <div class="near">${ic("pin")}<input id="f-near" placeholder="Autour de…"><select id="f-rad">${[5, 10, 15, 25, 50, 100].map((k) => `<option value="${k}">${k} km</option>`).join("")}</select>
        <button class="icon-btn" style="width:30px;height:30px;border:none" id="f-go" title="Chercher">${ic("search")}</button>
        <button class="icon-btn" style="width:30px;height:30px;border:none" id="f-loc" title="Ma position">${ic("nav")}</button></div>
      <button class="btn small" id="f-fav">${ic("star")}Favoris</button><button class="btn small" id="f-focus">${ic("focus")}Focus</button>
      <button class="btn primary small" id="f-add">${ic("plus")}Ajouter</button></div>
      <div class="split"><div class="list" id="ex-list"></div><div class="detail" id="ex-detail"></div></div>`;
    $("#f-q").oninput = (e) => { f.q = e.target.value; drawList(); };
    $("#f-dom").onchange = (e) => { f.dom = e.target.value; drawList(); };
    $("#f-city").onchange = (e) => { f.city = e.target.value; drawList(); };
    $("#f-st").onchange = (e) => { f.st = e.target.value; drawList(); };
    $("#f-rad").onchange = (e) => { f.radius = +e.target.value; drawList(); };
    $("#f-fav").onclick = () => { f.fav = !f.fav; rExplore(); };
    $("#f-focus").onclick = () => { f.focus = !f.focus; rExplore(); };
    $("#f-add").onclick = () => companyModal();
    const near = async () => { const t = $("#f-near").value.trim(); f.nearText = t; if (!t) { f.near = null; return drawList(); } const g = await geocode(t); if (!g) return toast("Lieu introuvable."); f.near = g; drawList(); };
    $("#f-go").onclick = near; $("#f-near").onkeydown = (e) => { if (e.key === "Enter") near(); };
    $("#f-loc").onclick = () => navigator.geolocation?.getCurrentPosition((p) => { f.near = { lat: p.coords.latitude, lng: p.coords.longitude }; $("#f-near").value = "Ma position"; drawList(); }, () => toast("Position refusée."));
  }
  $("#f-dom").innerHTML = `<option value="all">Tous les domaines</option>` + DOMAINS.map((d) => `<option ${f.dom === d ? "selected" : ""}>${d}</option>`).join("");
  $("#f-city").innerHTML = `<option value="all">Toutes les villes</option>` + cities.map((d) => `<option ${f.city === d ? "selected" : ""}>${esc(d)}</option>`).join("");
  $("#f-st").innerHTML = `<option value="all">Tous les états</option>` + STATUS.map(([k, l]) => `<option value="${k}" ${f.st === k ? "selected" : ""}>${l}</option>`).join("");
  $("#f-rad").value = f.radius; $("#f-fav").classList.toggle("primary", f.fav); $("#f-focus").classList.toggle("primary", f.focus);
  drawList(); drawDetail(); paintIcons(el);
}
function drawList() {
  const list = filtered();
  $("#ex-list").innerHTML = `<div class="list-h"><span><b>${list.length}</b> entreprises</span><span>Clique pour ouvrir la fiche</span></div>` +
    (list.length ? list.map((c) => { const st = ST[isOverdue(c) ? "follow_up" : c.contactStatus] || ST.not_contacted; return `
    <div class="row ${S.sel === c.id ? "sel" : ""}" data-id="${c.id}"><span class="st-dot" style="--sc:${st.color}"></span>
      <div><h4>${esc(c.name)}</h4><div class="sub">${esc(c.subdomain || "Activité à préciser")}</div><div style="display:flex;gap:4px;flex-wrap:wrap">${(c.domains || []).map((d) => `<span class="chip">${esc(d)}</span>`).join("")}</div></div>
      <div class="city">${c.city ? ic("pin") + esc(c.city) : ""}</div><div class="st">${st.label}</div>
      <button class="star ${c.favorite ? "on" : ""}" data-star="${c.id}" title="Favori">${ic("star")}</button></div>`; }).join("") : `<div class="empty">Aucune entreprise ne correspond aux filtres.</div>`);
  $$("#ex-list .row").forEach((r) => (r.onclick = (e) => { if (e.target.closest(".star")) return; S.sel = r.dataset.id; drawList(); drawDetail(); }));
  $$("#ex-list [data-star]").forEach((b) => (b.onclick = () => toggleFav(b.dataset.star)));
  paintIcons($("#ex-list"));
}
async function toggleFav(id) { const c = S.companies.find((x) => x.id === id); if (c) await saveCompany({ ...c, favorite: !c.favorite }, "update", c.favorite ? "Retiré des favoris" : "Ajouté aux favoris"); }

function companyCard(c, compact = false) {
  const stKey = c.contactStatus || "not_contacted"; const st = ST[stKey];
  const cms = S.comments.filter((m) => m.target === c.id);
  const maps = c.latitude ? `https://www.google.com/maps/dir/?api=1&destination=${c.latitude},${c.longitude}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent([c.address, c.city].filter(Boolean).join(" "))}`;
  return `<div class="detail-top"><span class="pill" style="--sc:${st.color}">${st.label}</span>
    <div style="display:flex;gap:8px">${compact ? "" : `<button class="icon-btn ${c.favorite ? "on" : ""}" data-fav title="Favori">${ic("star")}</button><button class="icon-btn danger" data-del title="Mettre à la corbeille">${ic("trash")}</button>`}<button class="icon-btn" data-x title="Fermer">${ic("close")}</button></div></div>
    <p class="kicker" style="margin-top:16px">Fiche entreprise</p><h2>${esc(c.name)}</h2><p class="soft" style="margin:0 0 8px">${esc(c.subdomain || "Activité à préciser")}</p>
    <div style="display:flex;gap:6px">${(c.domains || []).map((d) => `<span class="chip accent">${esc(d)}</span>`).join("")}</div>
    <div class="actions4"><a href="${c.email ? "mailto:" + esc(c.email) : "#"}" class="${c.email ? "" : "off"}">${ic("mail")}Écrire</a><a href="${c.phone ? "tel:" + esc(c.phone.replace(/\s/g, "")) : "#"}" class="${c.phone ? "" : "off"}">${ic("phone")}Appeler</a>
      <a href="${maps}" target="_blank" rel="noopener" class="${c.latitude || c.address || c.city ? "" : "off"}">${ic("nav")}Itinéraire</a><a href="${c.website ? esc(c.website) : "#"}" target="_blank" rel="noopener" class="${c.website ? "" : "off"}">${ic("globe")}Site</a></div>
    <div class="contacted"><b>${ic("cal")} Je l’ai contactée</b><div class="small soft">Choisis la vraie date : l’entreprise passera en attente.</div>
      <div class="inline"><input type="date" data-cdate value="${todayISO()}"><button class="btn small" data-cok>${ic("check")}Valider</button></div></div>
    <label style="margin-top:14px">État actuel<select data-st>${STATUS.map(([k, l]) => `<option value="${k}" ${k === stKey ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <div class="info">${ic("pin")}<div><div class="k">Localisation</div><div class="v">${esc([c.address, c.city].filter(Boolean).join(", ") || "Adresse à compléter")}</div></div></div>
    <div class="info">${ic("brief")}<div><div class="k">Activité</div><div class="v">${esc(c.detailedActivity || "À compléter")}</div></div></div>
    <div class="info">${ic("user")}<div><div class="k">Contact public</div><div class="v">${esc([c.contact, c.email, c.phone].filter(Boolean).join(" · ") || "Contact à compléter")}</div></div></div>
    ${c.firstContactAt ? `<div class="info">${ic("cal")}<div><div class="k">Suivi</div><div class="v">Premier contact le ${fmtDate(c.firstContactAt)}${c.followUpAt ? " · relance prévue le " + fmtDate(c.followUpAt) : ""}${c.followUpCount ? " · " + c.followUpCount + " relance(s)" : ""}</div></div></div>` : ""}
    ${compact ? `<button class="btn small" data-openx style="margin-top:12px">Ouvrir dans Explorer</button>` : `
    <p class="section-t">Notes</p><textarea data-notes>${esc(c.notes || "")}</textarea>
    <div style="display:flex;gap:8px;margin-top:8px"><button class="btn small" data-savenotes>Enregistrer les notes</button><button class="btn small ghost" data-edit>Modifier toute la fiche</button></div>
    <p class="section-t">Commentaires</p><textarea data-cm placeholder="Laisser un commentaire"></textarea><div style="text-align:right;margin-top:8px"><button class="btn small primary" data-cmok>Publier</button></div>
    ${cms.length ? cms.map((m) => `<div class="comment"><div class="meta">${esc(m.authorName)} · ${fmtDT(m.at)}</div>${esc(m.text)}</div>`).join("") : `<p class="empty small">Aucun commentaire pour le moment.</p>`}`}`;
}
function bindCard(root, c, onClose) {
  const q = (s) => root.querySelector(s);
  q("[data-x]").onclick = onClose;
  q("[data-fav]") && (q("[data-fav]").onclick = () => toggleFav(c.id));
  q("[data-del]") && (q("[data-del]").onclick = async () => { if (!confirmBox(`Mettre « ${c.name} » à la corbeille ?`)) return; await saveCompany({ ...c, deletedAt: nowISO(), deletedBy: S.me.name }, "delete", "Fiche mise à la corbeille"); S.sel = null; toast("Fiche mise à la corbeille."); });
  q("[data-cok]").onclick = async () => {
    const d = q("[data-cdate]").value || todayISO(); const rem = board()?.reminderDays || 7;
    const first = c.firstContactAt && c.firstContactAt < d ? c.firstContactAt : d;
    const wasWaiting = c.contactStatus === "waiting" || c.contactStatus === "follow_up";
    await saveCompany({ ...c, contactStatus: "waiting", firstContactAt: first, lastActionAt: d, followUpAt: addDays(d, rem), followUpCount: wasWaiting ? (c.followUpCount || 0) + 1 : c.followUpCount || 0 }, "contact", `Contactée le ${fmtDate(d)}`);
    toast("Entreprise passée en attente.");
  };
  q("[data-st]").onchange = async (e) => { const v = e.target.value; await saveCompany({ ...c, contactStatus: v, lastActionAt: todayISO() }, "status", `État : ${ST[v].label}`); };
  q("[data-openx]") && (q("[data-openx]").onclick = () => { S.sel = c.id; go("explore"); });
  q("[data-savenotes]") && (q("[data-savenotes]").onclick = async () => { await saveCompany({ ...c, notes: q("[data-notes]").value }, "update", "Notes modifiées"); toast("Notes enregistrées."); });
  q("[data-edit]") && (q("[data-edit]").onclick = () => companyModal(c));
  q("[data-cmok]") && (q("[data-cmok]").onclick = () => postComment(c.id, q("[data-cm]").value, c.name));
  paintIcons(root);
}
function drawDetail() {
  const box = $("#ex-detail"); const c = S.companies.find((x) => x.id === S.sel && !x.deletedAt);
  if (!c) { box.innerHTML = `<div class="detail-empty"><div class="badge-ic">${ic("building")}</div><h3 style="margin:8px 0 0">Choisis une entreprise</h3><p class="soft small">Sa fiche complète et toutes les actions apparaîtront ici.</p></div>`; paintIcons(box); return; }
  box.innerHTML = companyCard(c); bindCard(box, c, () => { S.sel = null; drawList(); drawDetail(); });
}

/* ---------- Fiche : ajout / modification ---------- */
function companyModal(c = null) {
  const x = c || { domains: ["Informatique"], priority: "normal" };
  openModal(c ? "Modifier la fiche" : "Ajouter une entreprise", "Enregistrer la fiche", `
    <label class="full">Nom de l’entreprise<input id="m-name" value="${esc(x.name || "")}" required></label>
    <div class="full"><label>Domaines de stage</label><div class="checks">${DOMAINS.map((d) => `<label><input type="checkbox" value="${d}" class="m-dom" ${(x.domains || []).includes(d) ? "checked" : ""}>${d}</label>`).join("")}</div></div>
    <label>Sous-domaine / activité<input id="m-sub" value="${esc(x.subdomain || "")}"></label>
    <label>Priorité<select id="m-prio">${PRIORITY.map(([k, l]) => `<option value="${k}" ${x.priority === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <label class="full">Activité détaillée<textarea id="m-det">${esc(x.detailedActivity || "")}</textarea></label>
    <label>Contact (nom)<input id="m-contact" value="${esc(x.contact || "")}"></label>
    <label>E-mail<input type="email" id="m-email" value="${esc(x.email || "")}"></label>
    <label>Téléphone<input id="m-phone" value="${esc(x.phone || "")}"></label>
    <label>Site internet<input id="m-web" value="${esc(x.website || "")}"></label>
    <label>Ville<input id="m-city" value="${esc(x.city || "")}"></label>
    <label>Adresse<input id="m-addr" value="${esc(x.address || "")}"></label>
    <label>Latitude<input id="m-lat" value="${esc(x.latitude ?? "")}"></label>
    <label>Longitude<input id="m-lng" value="${esc(x.longitude ?? "")}"></label>
    <div class="full"><button type="button" class="btn small" id="m-geo">${ic("locate")}Trouver la position depuis l’adresse</button></div>
    <label class="full">Remarque / source<textarea id="m-src">${esc(x.sourceNote || "")}</textarea></label>`, async () => {
    const name = $("#m-name").value.trim(); if (!name) { toast("Le nom est obligatoire."); return false; }
    let lat = $("#m-lat").value.trim(), lng = $("#m-lng").value.trim();
    const addr = [$("#m-addr").value.trim(), $("#m-city").value.trim()].filter(Boolean).join(", ");
    if ((!lat || !lng) && addr) { const g = await geocode(addr).catch(() => null); if (g) { lat = g.lat; lng = g.lng; } }
    const data = {
      ...(c || { id: uid(), ownerId: S.owner, workspaceId: S.board, contactStatus: "not_contacted", favorite: false, followUpCount: 0, tags: [], notes: "", createdAt: nowISO(), deletedAt: "", deletedBy: "", verificationStatus: "À vérifier" }),
      name, domains: $$(".m-dom:checked").map((i) => i.value), subdomain: $("#m-sub").value.trim(), priority: $("#m-prio").value,
      detailedActivity: $("#m-det").value.trim(), contact: $("#m-contact").value.trim(), email: $("#m-email").value.trim(), phone: $("#m-phone").value.trim(),
      website: $("#m-web").value.trim(), city: $("#m-city").value.trim(), address: $("#m-addr").value.trim(),
      latitude: lat === "" ? null : +lat, longitude: lng === "" ? null : +lng, sourceNote: $("#m-src").value.trim(),
    };
    await saveCompany(data, c ? "update" : "create", c ? "Fiche modifiée" : "Fiche créée");
    S.sel = data.id; toast(c ? "Fiche modifiée." : "Entreprise ajoutée."); setTimeout(render, 50);
  });
  $("#m-geo").onclick = async () => { const a = [$("#m-addr").value, $("#m-city").value].filter(Boolean).join(", "); if (!a) return toast("Écris une adresse ou une ville."); const g = await geocode(a); if (!g) return toast("Adresse introuvable."); $("#m-lat").value = g.lat.toFixed(5); $("#m-lng").value = g.lng.toFixed(5); toast("Position trouvée."); };
}
function openModal(title, okLabel, body, onOk) {
  const m = $("#modal");
  m.innerHTML = `<div class="modal-box"><div class="modal-h"><div><p class="kicker">StageFinder</p><h2>${esc(title)}</h2></div><button class="icon-btn" id="m-x">${ic("close")}</button></div>
    <div class="modal-b">${body}</div><div class="modal-f"><button class="btn" id="m-cancel">Annuler</button><button class="btn primary" id="m-ok">${esc(okLabel)}</button></div></div>`;
  m.classList.remove("hidden"); paintIcons(m);
  const close = () => { m.classList.add("hidden"); m.innerHTML = ""; };
  $("#m-x").onclick = close; $("#m-cancel").onclick = close; m.onclick = (e) => { if (e.target === m) close(); };
  $("#m-ok").onclick = async () => { $("#m-ok").disabled = true; try { const r = await onOk(); if (r !== false) close(); } catch (e) { toast("Erreur : " + e.message); } const b = $("#m-ok"); if (b) b.disabled = false; };
}

/* ---------- Suivi ---------- */
function rFollow() {
  const el = $("#view-follow"); const b = board(); if (!b) return noBoard(el);
  const list = comps(); const keyOf = (c) => (isOverdue(c) ? "follow_up" : c.contactStatus || "not_contacted");
  const tabs = [["all", "Tout", list.length], ...STATUS.filter(([k]) => k !== "not_contacted").map(([k, l]) => [k, l, list.filter((c) => keyOf(c) === k).length])];
  const rows = list.filter((c) => S.followTab === "all" || keyOf(c) === S.followTab);
  el.innerHTML = `<div class="page"><div class="hero"><div><p class="kicker">Suivi actuel</p><h1 class="title">Contacts et relances</h1><p class="soft">L’état présent et les prochaines échéances de chaque entreprise.</p></div>
    <span class="chip" style="padding:10px 14px">${ic("bell")} Relance automatique après <b>&nbsp;${b.reminderDays || 7} jours</b></span></div>
    <div class="tabs">${tabs.map(([k, l, n]) => `<button data-tab="${k}" class="${S.followTab === k ? "on" : ""}">${l}<em>${n}</em></button>`).join("")}</div>
    <div class="card tbl"><table><thead><tr><th>Entreprise</th><th>État</th><th>Dernière action</th><th>Attente</th><th>Prochaine relance</th><th>Action</th></tr></thead><tbody>
    ${rows.map((c) => { const k = keyOf(c); return `<tr><td><b>${esc(c.name)}</b><div class="sub">${esc(c.city || "")}</div></td><td><span class="pill" style="--sc:${ST[k].color}">${ST[k].label}</span></td>
      <td>${fmtDate(c.lastActionAt)}</td><td>${c.lastActionAt ? daysBetween(c.lastActionAt, todayISO()) + " j" : "—"}</td><td>${c.followUpAt && ["waiting", "follow_up"].includes(c.contactStatus) ? fmtDate(c.followUpAt) : "—"}</td>
      <td><button class="btn small" data-open="${c.id}">Ouvrir</button></td></tr>`; }).join("") || `<tr><td colspan="6" class="empty">Aucune entreprise dans cette catégorie.</td></tr>`}
    </tbody></table></div></div>`;
  $$("[data-tab]", el).forEach((x) => (x.onclick = () => { S.followTab = x.dataset.tab; rFollow(); paintIcons(el); }));
  bindCommon(el);
}

/* ---------- Carte ---------- */
function rMap() {
  const el = $("#view-map"); const b = board(); if (!b) return noBoard(el);
  const list = comps().filter((c) => c.latitude && c.longitude);
  if (!el.querySelector("#mapBox")) {
    el.innerHTML = `<div class="page"><div class="hero"><div><p class="kicker">Carte interactive</p><h1 class="title" id="mapTitle"></h1></div>
      <div style="display:flex;gap:8px"><button class="btn small" id="toTerms">Voir les termes techniques</button><span class="chip" style="padding:8px 12px" id="mapCount"></span></div></div>
      <div id="mapBox"></div><div id="mapCard" class="card" style="margin-top:16px;display:none"></div>
      <div class="card" style="margin-top:20px" id="termsBox"><div class="hero" style="margin:0"><div><p class="kicker">Repères pour tes recherches</p><h1 class="title">Termes techniques</h1><p class="soft">Des domaines larges et des mots-clés concrets pour trouver des entreprises et expliquer ce que tu peux faire en stage.</p></div><span class="chip accent">${TERMS.length} pistes</span></div>
      <div class="terms">${TERMS.map(([t, d, k], i) => `<div class="card term"><h4><span class="n">${String(i + 1).padStart(2, "0")}</span>${t}</h4><p>${d}</p><div class="chips">${k.map((x) => `<span class="chip">${x}</span>`).join("")}</div></div>`).join("")}</div></div></div>`;
    $("#toTerms").onclick = () => $("#termsBox").scrollIntoView({ behavior: "smooth" });
    S.map = L.map("mapBox", { zoomControl: true }).setView([46.87, -0.95], 9);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", maxZoom: 18 }).addTo(S.map);
    S.layer = L.layerGroup().addTo(S.map);
  }
  $("#mapTitle").textContent = b.name; $("#mapCount").innerHTML = `${ic("pin")} ${list.length} entreprises localisées`;
  S.layer.clearLayers();
  list.forEach((c) => {
    const col = ST[isOverdue(c) ? "follow_up" : c.contactStatus || "not_contacted"].color;
    L.circleMarker([+c.latitude, +c.longitude], { radius: 9, color: "#07100f", weight: 2, fillColor: col, fillOpacity: 0.95 })
      .addTo(S.layer).bindTooltip(c.name).on("click", () => showMapCard(c.id));
  });
  if (list.length) S.map.fitBounds(L.latLngBounds(list.map((c) => [+c.latitude, +c.longitude])).pad(0.2), { maxZoom: 12 });
  setTimeout(() => S.map.invalidateSize(), 50);
}
function showMapCard(id) {
  const c = S.companies.find((x) => x.id === id); const box = $("#mapCard"); box.style.display = "block";
  box.innerHTML = companyCard(c, true); bindCard(box, c, () => (box.style.display = "none"));
}

/* ---------- Échanges ---------- */
async function postComment(target, text, targetName) {
  text = (text || "").trim(); if (!text) return toast("Écris un commentaire.");
  await FB.addDoc(col("comments"), { target, boardId: S.board, text, at: nowISO(), authorUid: S.me.uid, authorName: S.me.name });
  log("comment", targetName || "Discussion générale", { detail: text.slice(0, 80) }); toast("Commentaire publié.");
}
function rTalk() {
  const el = $("#view-talk"); if (!board()) return noBoard(el);
  const list = comps(); const t = S.talkTarget;
  const cms = S.comments.filter((m) => (t === "general" ? m.target === "general" && m.boardId === S.board : m.target === t));
  el.innerHTML = `<div class="page narrow"><p class="kicker">Échanger ensemble</p><h1 class="title">Commentaires</h1><p class="soft">Partagez vos conseils et vos prochaines pistes.</p>
    <label style="max-width:320px;margin:16px 0">Discussion<select id="t-sel"><option value="general">Discussion générale</option>${list.map((c) => `<option value="${c.id}" ${t === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select></label>
    <div class="card"><div class="card-h"><h3>${ic("chat")} Discussion</h3></div><label>Laisser un commentaire<textarea id="t-txt" placeholder="Un conseil, une piste, une question…"></textarea></label>
    <div style="text-align:right;margin:10px 0"><button class="btn primary" id="t-ok">Publier</button></div>
    ${cms.length ? cms.map((m) => `<div class="comment"><div class="meta">${esc(m.authorName)} · ${fmtDT(m.at)}</div>${esc(m.text)}</div>`).join("") : `<p class="empty">Aucun commentaire pour le moment.</p>`}</div></div>`;
  $("#t-sel").onchange = (e) => { S.talkTarget = e.target.value; rTalk(); paintIcons(el); };
  $("#t-ok").onclick = () => { const name = t === "general" ? "Discussion générale" : list.find((c) => c.id === t)?.name; postComment(t, $("#t-txt").value, name); };
}

/* ---------- Historique et corbeille ---------- */
const ACT = { create: "Création", update: "Modification", status: "Changement d’état", contact: "Contact", delete: "Mise à la corbeille", restore: "Restauration", comment: "Commentaire", import: "Import Excel", board: "Tableau", undo: "Annulation", access: "Accès" };
async function loadHist() {
  const q = FB.query(col("history"), FB.orderBy("at", "desc"), FB.limit(400));
  const s = await FB.getDocs(q); S.hist = s.docs.map((d) => d.data());
}
async function rHistory() {
  const el = $("#view-history");
  const head = `<div class="page narrow"><div class="hero"><div><p class="kicker">Travail partagé</p><h1 class="title">Historique et corbeille</h1><p class="soft">Les actions de chacun, enregistrées au fil du suivi.</p></div><button class="btn" id="h-ref">${ic("refresh")}Actualiser</button></div>
    <div class="tabs"><button data-ht="history" class="${S.histTab === "history" ? "on" : ""}">${ic("history")} Historique</button><button data-ht="trash" class="${S.histTab === "trash" ? "on" : ""}">${ic("trash")} Corbeille</button></div>`;
  if (S.histTab === "trash") {
    const bs = S.boards.filter((b) => b.deletedAt), cs = S.companies.filter((c) => c.deletedAt);
    el.innerHTML = head + `<div class="card">${[...bs.map((b) => ["workspaces", b, "Tableau"]), ...cs.map((c) => ["companies", c, S.boards.find((b) => b.id === c.workspaceId)?.name || "Fiche"])]
      .map(([k, x, t]) => `<div class="info" style="grid-template-columns:1fr auto"><div><b>${esc(x.name)}</b><div class="small soft">${esc(t)} · supprimé le ${fmtDT(x.deletedAt)} par ${esc(x.deletedBy || "—")}</div></div><button class="btn small" data-rest="${k}|${x.id}">Restaurer</button></div>`).join("") || `<p class="empty">La corbeille est vide.</p>`}</div></div>`;
    $$("[data-rest]", el).forEach((b) => (b.onclick = async () => {
      const [k, id] = b.dataset.rest.split("|"); const arr = k === "workspaces" ? S.boards : S.companies; const x = arr.find((y) => y.id === id);
      if (k === "workspaces") await saveBoard({ ...x, deletedAt: "", deletedBy: "" }, "restore", "Tableau restauré"); else await saveCompany({ ...x, deletedAt: "", deletedBy: "" }, "restore", "Fiche restaurée");
      toast("Élément restauré."); rHistory();
    }));
  } else {
    el.innerHTML = head + `<div class="filters3"><label>Personne<select id="h-who"></select></label><label>Action<select id="h-act"><option value="all">Toutes les actions</option>${Object.entries(ACT).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label>
      <label>Entreprise ou tableau<input id="h-q" placeholder="Rechercher dans l’historique" value="${esc(S.histF.q)}"></label></div><div id="h-list" class="card"><p class="soft">Chargement…</p></div></div>`;
    try { await loadHist(); } catch { $("#h-list").innerHTML = `<p class="empty">Historique indisponible.</p>`; }
    const who = [...new Set(S.hist.map((h) => h.actorName))];
    $("#h-who").innerHTML = `<option value="all">Tout le monde</option>` + who.map((w) => `<option ${S.histF.who === w ? "selected" : ""}>${esc(w)}</option>`).join("");
    $("#h-act").value = S.histF.act;
    const draw = () => {
      const f = S.histF; const q = norm(f.q);
      const rows = S.hist.filter((h) => (f.who === "all" || h.actorName === f.who) && (f.act === "all" || h.action === f.act) && (!q || norm(h.target + " " + (h.detail || "")).includes(q)));
      $("#h-list").innerHTML = rows.map((h) => `<div class="comment"><div class="meta">${fmtDT(h.at)} · ${esc(h.actorName)} · ${ACT[h.action] || h.action}</div><b>${esc(h.target)}</b>${h.detail ? ` — <span class="soft">${esc(h.detail)}</span>` : ""}</div>`).join("") || `<p class="empty">Aucune action trouvée.</p>`;
    };
    $("#h-who").onchange = (e) => { S.histF.who = e.target.value; draw(); };
    $("#h-act").onchange = (e) => { S.histF.act = e.target.value; draw(); };
    $("#h-q").oninput = (e) => { S.histF.q = e.target.value; draw(); };
    draw();
  }
  $$("[data-ht]", el).forEach((b) => (b.onclick = () => { S.histTab = b.dataset.ht; rHistory(); }));
  $("#h-ref").onclick = () => rHistory();
  paintIcons(el);
}

/* ---------- Accès (partage avec les professeurs) ---------- */
async function rAccess() {
  const el = $("#view-access");
  if (S.owner !== S.me.uid) { el.innerHTML = `<div class="page narrow"><p class="empty">Seul le propriétaire du suivi gère les accès.</p></div>`; return; }
  el.innerHTML = `<div class="page narrow"><div class="hero"><div><p class="kicker">Tes collaborateurs</p><h1 class="title">Partager StageFinder</h1><p class="soft">Un accès personnel par professeur. Tu gardes le contrôle des accès.</p></div>${ic("shield")}</div>
    <div class="card"><div class="card-h"><h3>${ic("users")} Créer un accès</h3></div><p class="soft small">Les personnes invitées pourront modifier les tableaux, ajouter ou supprimer des entreprises, commenter et consulter l’historique. Elles se connectent avec leur propre compte StageFinder.</p>
    <div class="two"><label>Nom du professeur<input id="a-name" placeholder="Ex. M. Dupont"></label><label>E-mail de son compte<input id="a-mail" type="email" placeholder="prof@exemple.fr"></label></div>
    <div style="text-align:right;margin-top:12px"><button class="btn primary" id="a-ok">${ic("plus")}Créer l’accès</button></div></div>
    <div class="card" style="margin-top:16px"><h3 style="margin-top:0">Accès créés</h3><div id="a-list"><p class="soft">Chargement…</p></div></div></div>`;
  const draw = async () => {
    const s = await FB.getDocs(col("members"));
    const m = s.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
    $("#a-list").innerHTML = m.map((x) => `<div class="info" style="grid-template-columns:1fr auto"><div><b>${esc(x.name)}</b><div class="small soft">${esc(x.id)} · ${x.active ? "Accès actif" : "Accès désactivé"} · créé le ${fmtDT(x.createdAt)}</div></div>
      <button class="btn small ${x.active ? "danger" : ""}" data-tog="${esc(x.id)}">${x.active ? "Désactiver" : "Réactiver"}</button></div>`).join("") || `<p class="empty">Aucun accès pour le moment.</p>`;
    $$("[data-tog]", el).forEach((b) => (b.onclick = async () => { const x = m.find((y) => y.id === b.dataset.tog); await setMember(x.id, x.name, !x.active); draw(); }));
  };
  $("#a-ok").onclick = async () => {
    const name = $("#a-name").value.trim(), mail = $("#a-mail").value.trim().toLowerCase();
    if (!name || !mail.includes("@")) return toast("Nom et e-mail obligatoires.");
    await setMember(mail, name, true, true); $("#a-name").value = ""; $("#a-mail").value = ""; toast("Accès créé."); draw();
  };
  paintIcons(el); draw();
}
async function setMember(mail, name, active, isNew = false) {
  const data = { name, active, updatedAt: nowISO() }; if (isNew) data.createdAt = nowISO();
  await FB.setDoc(dref("members", mail), data, { merge: true });
  await FB.setDoc(FB.doc(FB.db, "shares", mail, "owners", S.me.uid), { ownerName: S.me.name, active }, { merge: true });
  log("access", name, { detail: active ? "Accès actif" : "Accès désactivé" });
}

/* ---------- Excel ---------- */
$("#importBtn").onclick = () => { S.importMode = board() ? "ask" : "new"; $("#fileInput").click(); };
$("#fileInput").onchange = async (e) => {
  const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  const wb = XLSX.read(await file.arrayBuffer()); const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
  if (!rows.length) return toast("Fichier vide.");
  const go2 = async (mode) => {
    let wid = S.board;
    if (mode === "new") {
      const b = { id: uid(), ownerId: S.owner, name: file.name.replace(/\.[^.]+$/, ""), kind: "excel", country: "France", stageDate: "", reminderDays: 7, createdAt: nowISO(), sourceFileName: file.name, deletedAt: "", deletedBy: "" };
      await saveBoard(b); wid = b.id; S.board = wid; localStorage.setItem("sf-board-" + S.owner, wid);
    }
    const list = rows.map((r) => rowToCompany(r, wid)).filter((c) => c.name);
    setSync("busy");
    for (let i = 0; i < list.length; i += 400) {
      const batch = FB.writeBatch(FB.db);
      list.slice(i, i + 400).forEach((c) => { const d = { ...c }; delete d.id; batch.set(dref("companies", c.id), d); });
      await batch.commit();
    }
    log("import", file.name, { detail: `${list.length} entreprises importées` }); toast(`${list.length} entreprises importées.`);
  };
  if (S.importMode === "ask") openModal("Importer un Excel", "Importer", `<p class="full soft">${rows.length} lignes trouvées dans « ${esc(file.name)} ».</p>
    <label class="full"><span><input type="radio" name="im" value="cur" checked style="width:auto"> Ajouter au tableau actuel « ${esc(board().name)} »</span></label>
    <label class="full"><span><input type="radio" name="im" value="new" style="width:auto"> Créer un nouveau tableau</span></label>`, async () => go2($("input[name=im]:checked").value === "new" ? "new" : "cur"));
  else go2("new");
};
function rowToCompany(r, wid) {
  const pick = (...keys) => { for (const k of Object.keys(r)) { const n = norm(k); if (keys.some((x) => n === x || n.includes(x))) { const v = r[k]; if (v !== "" && v != null) return String(v).trim(); } } return ""; };
  const domTxt = norm(pick("domaine"));
  const domains = DOMAINS.filter((d) => domTxt.includes(norm(d).slice(0, 5)));
  const stTxt = norm(pick("etat", "statut"));
  const st = (STATUS.find(([k, l]) => norm(l) === stTxt || k === stTxt) || ["not_contacted"])[0];
  const lat = parseFloat(pick("latitude", "lat").replace(",", ".")), lng = parseFloat(pick("longitude", "lng", "lon").replace(",", "."));
  return {
    id: uid(), ownerId: S.owner, workspaceId: wid, name: pick("nom", "entreprise", "societe", "raison sociale"),
    domains: domains.length ? domains : ["Informatique"], subdomain: pick("sous-domaine", "sous domaine", "activite"), detailedActivity: pick("activite detaillee", "description", "detail"),
    contact: pick("contact", "interlocuteur", "responsable"), email: pick("e-mail", "email", "mail", "courriel"), phone: pick("telephone", "tel", "phone"),
    city: pick("ville", "commune"), address: pick("adresse"), latitude: isNaN(lat) ? null : lat, longitude: isNaN(lng) ? null : lng,
    website: pick("site", "web", "url"), verificationStatus: "À vérifier", sourceNote: pick("source", "remarque"), favorite: false, priority: "normal",
    contactStatus: st, firstContactAt: "", lastActionAt: "", followUpAt: "", followUpCount: 0, tags: [], notes: pick("notes", "note", "commentaire"),
    createdAt: nowISO(), updatedAt: nowISO(), deletedAt: "", deletedBy: "",
  };
}
$("#exportBtn").onclick = () => {
  const b = board(); if (!b) return toast("Aucun tableau à exporter.");
  const data = comps().map((c) => ({ Nom: c.name, Domaines: (c.domains || []).join(", "), "Sous-domaine": c.subdomain, "Activité détaillée": c.detailedActivity, Contact: c.contact, "E-mail": c.email, Téléphone: c.phone, Ville: c.city, Adresse: c.address, Latitude: c.latitude, Longitude: c.longitude, "Site internet": c.website, État: ST[c.contactStatus]?.label, "Premier contact": c.firstContactAt, "Dernière action": c.lastActionAt, "Prochaine relance": c.followUpAt, Relances: c.followUpCount, Favori: c.favorite ? "Oui" : "", Notes: c.notes, Source: c.sourceNote }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), "Entreprises"); XLSX.writeFile(wb, `${b.name}.xlsx`);
};

/* ---------- Thèmes ---------- */
function applyTheme(i) {
  const t = THEMES[i] || THEMES[0]; const r = document.documentElement.style;
  r.setProperty("--accent", t.accent); r.setProperty("--accent-strong", t.strong); r.setProperty("--accent-soft", t.soft); r.setProperty("--accent-text", t.text);
  localStorage.setItem("sf-theme", i);
  $("#themes").innerHTML = THEMES.map((x, j) => `<button title="${x.name}" style="background:${x.accent}" class="${i === j ? "on" : ""}" data-th="${j}"></button>`).join("");
  $$("[data-th]").forEach((b) => (b.onclick = () => applyTheme(+b.dataset.th)));
}

/* ---------- Installation (PWA) ---------- */
let installEvt = null;
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installEvt = e; });
$("#installBtn").onclick = async () => { if (installEvt) { installEvt.prompt(); installEvt = null; } else toast("Utilise le menu du navigateur : « Installer » ou « Sur l’écran d’accueil »."); };
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
