// StageFinder v2 — GitHub Pages + Firebase (rôles admin / prof / élève)
import { firebaseConfig, ADMIN_EMAIL } from "./firebase-config.js?v=25";

const V = "13.4.0";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ================= Constantes ================= */
const STATUS = [
  ["not_contacted", "À contacter", "#70b7ff"],
  ["waiting", "En attente", "#ffc765"],
  ["follow_up", "À relancer", "#ff9f5a"],
  ["positive", "Réponse positive", "#67e3a8"],
  ["rejected", "Refus", "#ff7185"],
  ["found", "Stage trouvé", "#69edba"],
  ["paused", "En pause", "#9c8cff"],
];
const ST = Object.fromEntries(STATUS.map(([k, l, c]) => [k, { label: l, color: c }]));
ST.to_contact = ST.not_contacted;
const DOMAINS = ["Informatique", "Réseaux", "Électronique", "Audiovisuel"];
const PRIORITY = [["high", "Haute"], ["normal", "Normale"], ["low", "Basse"]];
const ROLES = { admin: "Admin", prof: "Professeur", eleve: "Élève" };

// Codes NAF utiles pour un Bac Pro CIEL (annuaire officiel des entreprises).
const NAF = {
  "Informatique": { "62.01Z": "Programmation informatique", "62.02A": "Conseil en systèmes informatiques", "62.02B": "Maintenance de systèmes informatiques", "62.03Z": "Gestion d'installations informatiques", "62.09Z": "Autres services informatiques", "63.11Z": "Traitement de données, hébergement", "95.11Z": "Réparation d'ordinateurs", "47.41Z": "Commerce de détail informatique", "46.51Z": "Commerce de gros informatique" },
  "Réseaux": { "61.10Z": "Télécommunications filaires", "61.20Z": "Télécommunications sans fil", "61.90Z": "Autres télécommunications", "43.21A": "Installation électrique (bâtiments)", "80.20Z": "Systèmes de sécurité", "95.12Z": "Réparation d'équipements de communication" },
  "Électronique": { "26.11Z": "Composants électroniques", "26.12Z": "Cartes électroniques assemblées", "26.20Z": "Ordinateurs et périphériques", "26.30Z": "Équipements de communication", "26.51A": "Équipements d'aide à la navigation", "26.51B": "Instruments de mesure", "27.12Z": "Matériel de distribution électrique", "33.13Z": "Réparation de matériel électronique", "95.21Z": "Réparation électronique grand public" },
  "Audiovisuel": { "59.11A": "Production de films (TV)", "59.11B": "Production de films institutionnels", "59.12Z": "Post-production", "60.20A": "Chaînes de télévision", "90.02Z": "Soutien au spectacle vivant" },
};
const NAF_ALL = Object.fromEntries(Object.values(NAF).flatMap((o) => Object.entries(o)));
const NAF_EXTRA = { "47.42Z": "Boutique de télécoms", "33.12Z": "Réparation de machines", "71.12B": "Ingénierie, études techniques", "43.22B": "Installation d'équipements thermiques" };
const NAF_DOMAIN = Object.fromEntries(Object.entries(NAF).flatMap(([d, o]) => Object.keys(o).map((k) => [k, d])));
const EFFECTIF = { NN: "Sans salarié", "00": "0 salarié", "01": "1 à 2 salariés", "02": "3 à 5 salariés", "03": "6 à 9 salariés", "11": "10 à 19 salariés", "12": "20 à 49 salariés", "21": "50 à 99 salariés", "22": "100 à 199 salariés", "31": "200 à 249 salariés", "32": "250 à 499 salariés", "41": "500 à 999 salariés", "42": "1 000 à 1 999 salariés", "51": "2 000 à 4 999 salariés", "52": "5 000 à 9 999 salariés", "53": "10 000 salariés et plus" };

const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  users: '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-4 3-6 7-6s7 2 7 6M16 4a4 4 0 0 1 0 8M22 21c0-3-2-5-4-5.5"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  logout: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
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
  plus: '<path d="M12 5v14M5 12h14"/>',
  dots: '<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  kanban: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  send: '<path d="M4 12l16-8-6 16-2-6z"/>',
  locate: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  edit: '<path d="M4 20h4l11-11-4-4L4 16z"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v2a3 3 0 0 0 4 3M16 6h4v2a3 3 0 0 1-4 3M12 13v4M8 21h8M9 17h6"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 5v16"/>',
  chat: '<path d="M4 5h16v11H8l-4 4z"/>',
};
const ic = (n) => `<i data-ic="${n}"><svg viewBox="0 0 24 24">${ICONS[n] || ""}</svg></i>`;
function paintIcons(root = document) { $$("i[data-ic]", root).forEach((i) => { if (!i.firstChild) i.innerHTML = `<svg viewBox="0 0 24 24">${ICONS[i.dataset.ic] || ""}</svg>`; }); }

const TERMS = [
  ["Maintenance informatique", ["diagnostic", "dépannage PC", "Windows / Linux", "composants"]],
  ["Assistance / help desk", ["support technique", "imprimantes", "logiciels", "comptes utilisateurs"]],
  ["Réseaux et télécoms", ["Wi-Fi", "routeur", "switch", "câblage", "fibre optique"]],
  ["Cybersécurité", ["sauvegardes", "pare-feu", "droits d’accès", "surveillance réseau"]],
  ["Électronique", ["soudure", "multimètre", "cartes électroniques", "tests"]],
  ["Objets connectés / sécurité", ["IoT", "alarmes", "vidéosurveillance", "contrôle d’accès"]],
  ["Électronique industrielle", ["automatismes", "maintenance de machines", "systèmes embarqués"]],
  ["Audiovisuel", ["caméras", "sonorisation", "éclairage", "streaming"]],
];

// Thèmes complets : couleurs de fond, surfaces, textes, accent et dégradés.
const THEMES = [
  { name: "Menthe", dark: true, bg: "#07100f", bgSoft: "#0a1513", surface: "#0e1c19", surface2: "#132521", surface3: "#19302a", field: "#0a1715", text: "#f3faf7", textSoft: "#adc0b9", textFaint: "#71877f", line: "#223b35", lineStrong: "#315248", accent: "#69edba", accentStrong: "#35c991", accentSoft: "#153b30", accentText: "#052319",
    grad: "radial-gradient(1200px 600px at 85% -10%, #1d5c4733, transparent 60%), radial-gradient(900px 500px at -10% 110%, #154a6b26, transparent 60%), #07100f", card: "linear-gradient(160deg, #10221e, #0c1916)", hero: "linear-gradient(135deg, #1a4d3d, #0e1c19 70%)" },
  { name: "Océan", dark: true, bg: "#060d18", bgSoft: "#09121f", surface: "#0d1a2b", surface2: "#122338", surface3: "#182d47", field: "#081221", text: "#eef5ff", textSoft: "#a6b8d0", textFaint: "#6a7f9b", line: "#1e3350", lineStrong: "#2b4669", accent: "#5fc4ff", accentStrong: "#2fa3ea", accentSoft: "#11314d", accentText: "#03182b",
    grad: "radial-gradient(1200px 700px at 90% -20%, #1e6fa844, transparent 60%), radial-gradient(900px 600px at -20% 120%, #14b8a633, transparent 60%), #060d18", card: "linear-gradient(160deg, #102238, #0b1626)", hero: "linear-gradient(135deg, #15507a, #0d1a2b 70%)" },
  { name: "Nuit violette", dark: true, bg: "#0c0818", bgSoft: "#110c20", surface: "#171129", surface2: "#1f1736", surface3: "#291f45", field: "#0f0a1d", text: "#f4f0ff", textSoft: "#bcb2d8", textFaint: "#7f75a0", line: "#2e2450", lineStrong: "#41356d", accent: "#b69cff", accentStrong: "#9373fb", accentSoft: "#2b2152", accentText: "#150c33",
    grad: "radial-gradient(1100px 650px at 80% -15%, #7c3aed40, transparent 60%), radial-gradient(900px 600px at -10% 110%, #db277733, transparent 60%), #0c0818", card: "linear-gradient(160deg, #1d1533, #140f24)", hero: "linear-gradient(135deg, #4c2a8c, #171129 70%)" },
  { name: "Coucher de soleil", dark: true, bg: "#140a0b", bgSoft: "#1a0e0f", surface: "#221315", surface2: "#2c191b", surface3: "#382123", field: "#190d0e", text: "#fff3ef", textSoft: "#d6b6ad", textFaint: "#9a7b74", line: "#43282a", lineStrong: "#5c3739", accent: "#ff9a6b", accentStrong: "#f47a45", accentSoft: "#4a2418", accentText: "#2a0e04",
    grad: "radial-gradient(1100px 650px at 85% -15%, #f9731640, transparent 60%), radial-gradient(900px 600px at -10% 115%, #e11d4840, transparent 60%), #140a0b", card: "linear-gradient(160deg, #2a1719, #1c0f11)", hero: "linear-gradient(135deg, #7a2f1d, #221315 70%)" },
  { name: "Graphite", dark: true, bg: "#0b0c0e", bgSoft: "#0f1013", surface: "#15171b", surface2: "#1c1f24", surface3: "#25292f", field: "#101215", text: "#f2f4f7", textSoft: "#b1b6bf", textFaint: "#757b85", line: "#2a2e35", lineStrong: "#3a3f48", accent: "#e8eaee", accentStrong: "#c5c9d1", accentSoft: "#2a2e35", accentText: "#0b0c0e",
    grad: "radial-gradient(1100px 650px at 85% -15%, #ffffff12, transparent 60%), #0b0c0e", card: "linear-gradient(160deg, #1a1d22, #131519)", hero: "linear-gradient(135deg, #33373f, #15171b 70%)" },
  { name: "Clair", dark: false, bg: "#f4f7f6", bgSoft: "#eef3f1", surface: "#ffffff", surface2: "#f1f5f3", surface3: "#e5ece9", field: "#ffffff", text: "#0f1f1b", textSoft: "#4a5e58", textFaint: "#7d8f89", line: "#dbe5e1", lineStrong: "#c3d2cc", accent: "#10a974", accentStrong: "#0b8a5e", accentSoft: "#d9f4ea", accentText: "#ffffff",
    grad: "radial-gradient(1100px 650px at 85% -15%, #10a97422, transparent 60%), radial-gradient(900px 600px at -10% 115%, #3b82f61c, transparent 60%), #f4f7f6", card: "linear-gradient(160deg, #ffffff, #f8fbfa)", hero: "linear-gradient(135deg, #c9f0e1, #ffffff 70%)" },
];
function applyTheme(i, fromPrefs = false) {
  const t = THEMES[i] || THEMES[0]; const r = document.documentElement.style;
  const map = { bg: "--bg", bgSoft: "--bg-soft", surface: "--surface", surface2: "--surface-2", surface3: "--surface-3", field: "--field", text: "--text", textSoft: "--text-soft", textFaint: "--text-faint", line: "--line", lineStrong: "--line-strong", accent: "--accent", accentStrong: "--accent-strong", accentSoft: "--accent-soft", accentText: "--accent-text", grad: "--grad", card: "--card", hero: "--hero" };
  Object.entries(map).forEach(([k, v]) => r.setProperty(v, t[k]));
  r.setProperty("--overlay", t.dark ? "#000000b3" : "#0f1f1b66");
  r.setProperty("--shadow", t.dark ? "0 24px 70px #00000052" : "0 18px 50px #0f1f1b1f");
  r.colorScheme = t.dark ? "dark" : "light";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", t.bg);
  try { localStorage.setItem("sf-theme", i); } catch {}
  document.querySelectorAll(".themes").forEach(drawThemes);
  if (!fromPrefs && typeof S !== "undefined" && S.me && S.prefs && S.prefs.theme !== i) { S.prefs.theme = i; FB.updateDoc(FB.doc(FB.db, "users", S.me.uid), { "prefs.theme": i }).catch(() => {}); }
  if (typeof S !== "undefined" && S.map && S.view === "map") { S.map.remove(); S.map = null; render(); }
}
function drawThemes(box) {
  const cur = +(localStorage.getItem("sf-theme") || 0);
  box.innerHTML = THEMES.map((x, j) => `<button type="button" title="Thème ${x.name}" aria-label="Thème ${x.name}" style="--dot:linear-gradient(135deg, ${x.surface3} 0 45%, ${x.accent} 55%)" class="${cur === j ? "on" : ""}" data-th="${j}"><span>${x.name}</span></button>`).join("");
  box.querySelectorAll("[data-th]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); applyTheme(+b.dataset.th); }));
}
function labelTables(root) {
  root.querySelectorAll("table").forEach((t) => { const h = [...t.querySelectorAll("th")].map((th) => th.textContent.trim()); t.querySelectorAll("tr").forEach((tr) => [...tr.children].forEach((td, i) => td.tagName === "TD" && td.setAttribute("data-label", h[i] || ""))); });
}

/* ================= Outils ================= */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const todayISO = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
const nowISO = () => new Date().toISOString();
const uid = () => crypto.randomUUID();
const fmtDate = (d) => { if (!d) return "—"; const x = new Date(d.length === 10 ? d + "T12:00:00" : d); return isNaN(x) ? "—" : x.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" }); };
const fmtDT = (d) => { const x = new Date(d); return isNaN(x) ? "—" : x.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }); };
const fmtLong = (d) => (d ? new Date(d + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "");
const addDays = (iso, n) => { const d = new Date(iso + "T12:00:00"); d.setDate(d.getDate() + Number(n || 0)); return d.toISOString().slice(0, 10); };
const daysBetween = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
const title = (s) => String(s || "").toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (m, a, b) => a + b.toUpperCase());
const initials = (n) => String(n || "?").split(/\s+/).map((x) => x[0]).slice(0, 2).join("").toUpperCase();
function km(a, b) { const R = 6371, t = Math.PI / 180; const dLa = (b.lat - a.lat) * t, dLo = (b.lng - a.lng) * t; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
function toast(msg, ms = 2600) { const t = $("#toast"); t.textContent = msg; t.classList.remove("hidden"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.add("hidden"), ms); }
async function geocode(q) {
  const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=fr&q=${encodeURIComponent(q)}`, { headers: { "Accept-Language": "fr" } });
  const j = await r.json(); return j[0] ? { lat: +j[0].lat, lng: +j[0].lon } : null;
}

/* ================= État ================= */
const S = {
  me: null, role: "eleve", owner: null, ownerName: "", boards: [], companies: [], comments: [], board: null,
  view: "home", sel: null, exMode: localStorage.getItem("sf-exmode") || "list",
  f: { q: "", dom: "all", st: "all", fav: false, trash: false },
  srch: { emp: true, q: "", dom: "CIEL", place: "", center: null, radius: 15, results: [], page: 1, pages: 1, total: null, loading: false },
  people: [], unsub: [], map: null, layer: null,
  dir: [], df: { q: "", dom: "all", place: "", center: null, radius: 30, kind: "all", contact: false, limit: 60 },
};
let FB = {};
const isAdmin = () => S.role === "admin";
const isStaff = () => S.role === "admin" || S.role === "prof";
const viewingOther = () => S.owner && S.owner !== S.me.uid;
const canEdit = () => !viewingOther() || isAdmin();

/* ================= Démarrage ================= */
paintIcons();
applyTheme(+(localStorage.getItem("sf-theme") || 0));
boot();
async function boot() {
  const [appM, authM, fsM] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`),
    import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
  ]);
  const app = appM.initializeApp(firebaseConfig);
  FB = { ...appM, ...authM, ...fsM, app, auth: authM.getAuth(app), db: fsM.initializeFirestore(app, { localCache: fsM.persistentLocalCache({ tabManager: fsM.persistentMultipleTabManager() }) }) };
  FB.auth.languageCode = "fr";
  FB.onAuthStateChanged(FB.auth, onUser);
}
// Tableau créé automatiquement pour chaque nouveau compte élève.
const STARTER_BOARD = { name: "PFMP CIEL", stageDate: "2027-03-22", stageEnd: "2027-04-16", reminderDays: 7, country: "France" };
async function onUser(u) {
  S.unsub.forEach((f) => f()); S.unsub = [];
  if (!u) { $("#app").classList.add("hidden"); $("#login").classList.remove("hidden"); return; }
  const email = (u.email || "").toLowerCase();
  const rref = FB.doc(FB.db, "roles", u.uid);
  let r = await FB.getDoc(rref).catch(() => null);
  if (email === ADMIN_EMAIL && (!r || !r.exists())) {
    let name = "Administrateur";
    try { const us = await FB.getDoc(FB.doc(FB.db, "users", u.uid)); if (us.exists() && us.data().name) name = us.data().name; } catch {}
    await FB.setDoc(rref, { email, name, role: "admin", classe: "", active: true, createdAt: nowISO() });
    r = await FB.getDoc(rref);
  }
  const data = r && r.exists() ? r.data() : null;
  if (!data || !data.active) { $("#loginError").textContent = "Ce compte est désactivé ou inconnu. Contacte l'administrateur."; await FB.signOut(FB.auth); return; }
  S.me = { uid: u.uid, email, ...data };
  S.role = email === ADMIN_EMAIL ? "admin" : data.role;
  const uref = FB.doc(FB.db, "users", u.uid);
  const us = await FB.getDoc(uref).catch(() => null);
  if (!us || !us.exists()) await FB.setDoc(uref, { name: data.name, email, createdAt: nowISO() });
  const up = us && us.exists() ? us.data().prefs || {} : {};
  if (S.role !== "prof" && !(us && us.exists() && us.data().starterBoard)) {
    try {
      const ws = await FB.getDocs(FB.collection(FB.db, "users", u.uid, "workspaces"));
      if (ws.empty) { const id = uid(); await FB.setDoc(FB.doc(FB.db, "users", u.uid, "workspaces", id), { ...STARTER_BOARD, id, ownerId: u.uid, createdAt: nowISO(), updatedAt: nowISO(), deletedAt: "", deletedBy: "", kind: "manual" }); }
      await FB.setDoc(uref, { starterBoard: true }, { merge: true });
    } catch {}
  }
  S.prefs = { ...DEFAULT_PREFS, ...up };
  if (up.theme != null && +up.theme !== +(localStorage.getItem("sf-theme") || 0)) applyTheme(+up.theme, true);
  $("#login").classList.add("hidden"); $("#app").classList.remove("hidden");
  drawMe();
  listenDirectory();
  if (S.role === "admin") window.__sf = S;
  setOwner(u.uid, S.me.name);
  go(S.role === "prof" ? "students" : "home");
}

$("#loginForm").addEventListener("submit", async (e) => {
  e.preventDefault(); $("#loginError").textContent = ""; $("#loginBtn").disabled = true;
  try { await FB.signInWithEmailAndPassword(FB.auth, $("#loginEmail").value.trim(), $("#loginPass").value); }
  catch { $("#loginError").textContent = "E-mail ou mot de passe incorrect."; }
  $("#loginBtn").disabled = false;
});
$("#resetBtn").onclick = async () => {
  const em = $("#loginEmail").value.trim(); if (!em) { $("#loginError").textContent = "Écris ton e-mail d'abord."; return; }
  try { await FB.sendPasswordResetEmail(FB.auth, em); toast("Si ce compte existe, un e-mail de réinitialisation est envoyé."); } catch { toast("Envoi impossible."); }
};
$("#logoutBtn").onclick = () => FB.signOut(FB.auth);
function drawMe() { $("#meName").textContent = S.me.name; $("#meRole").textContent = ROLES[S.role]; $("#meAvatar").textContent = initials(S.me.name); }
$("#meBtn").onclick = () => openModal("Mon profil", "Enregistrer", `
  <label class="full">Nom affiché<input id="me-name" value="${esc(S.me.name)}" ${isAdmin() ? "" : "readonly"}></label>
  <p class="full small soft">${esc(S.me.email)} · ${ROLES[S.role]}${S.me.classe ? " · " + esc(S.me.classe) : ""}${isAdmin() ? "" : "<br>Pour changer ton nom, demande à l'administrateur."}</p>
  <div class="full"><span class="lbl">Couleur du thème</span><div class="themes big" id="me-themes"></div></div>
  <div class="full"><button type="button" class="btn small" id="me-pw">${ic("key")}Changer mon mot de passe (par e-mail)</button></div>`, async () => {
  if (!isAdmin()) return;
  const n = $("#me-name").value.trim(); if (!n) return false;
  await FB.updateDoc(FB.doc(FB.db, "roles", S.me.uid), { name: n });
  await FB.updateDoc(FB.doc(FB.db, "users", S.me.uid), { name: n });
  S.me.name = n; drawMe(); toast("Profil mis à jour.");
}, () => { drawThemes($("#me-themes")); $("#me-pw").onclick = async () => { await FB.sendPasswordResetEmail(FB.auth, S.me.email); toast("E-mail envoyé : suis le lien pour choisir un nouveau mot de passe."); }; });

/* ================= Navigation ================= */
function navItems() {
  const own = [["home", "home", "Accueil"], ["companies", "building", "Entreprises"], ["search", "book", "Répertoire"], ["map", "map", "Carte"], ["followups", "bell", "Relances"]];
  if (S.role === "eleve") return own;
  if (S.role === "prof") return viewingOther() ? [["students", "users", "Élèves"], ["search", "book", "Répertoire"], ["sep"], ...own.filter(([k]) => k !== "search")] : [["students", "users", "Élèves"], ["search", "book", "Répertoire"]];
  return [...own, ["sep"], ["students", "users", "Élèves"], ["accounts", "key", "Comptes"], ["history", "history", "Historique"]];
}
function buildNav() {
  const items = navItems().filter(([k]) => k !== "sep");
  let n = 0;
  $("#nav").innerHTML = navItems().map(([k, i, l]) => (k === "sep" ? `<hr>` : `<button data-go="${k}" class="${S.view === k ? "active" : ""} ${n++ >= 4 ? "extra" : ""}">${ic(i)}<span>${l}</span></button>`)).join("") +
    `<button class="more-btn ${items.slice(4).some(([k]) => k === S.view) ? "active" : ""}" id="moreBtn">${ic("dots")}<span>Plus</span></button>`;
  $$("#nav [data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));
  $("#moreBtn").onclick = (e) => {
    e.stopPropagation();
    const extra = items.slice(4).map(([k, i, l]) => [i, l, () => go(k)]);
    openMenu(e.currentTarget, [...extra, ["user", "Mon profil et thème", () => $("#meBtn").click()], ["logout", "Se déconnecter", () => FB.signOut(FB.auth)]], true);
  };
  $(".sidebar .logo").onclick = () => go(S.role === "prof" && !viewingOther() ? "students" : "home");
}
function go(v) {
  if (S.map) { S.map.remove(); S.map = null; }
  S.view = v; buildNav();
  const staffPage = ["students", "accounts", "history"].includes(v);
  $("#topbar").classList.toggle("hidden", staffPage);
  $("#view").innerHTML = ""; $("#view").scrollTop = 0; $("#view").dataset.page = "";
  render();
}
function render() {
  if (!S.me) return;
  const fn = { home: rHome, companies: rCompanies, search: rSearch, map: rMap, followups: rFollow, students: rStudents, accounts: rAccounts, history: rHistory }[S.view] || rHome;
  if (["students", "accounts", "history"].includes(S.view) && $("#view").dataset.page === S.view) return; // pages chargées une fois
  $("#view").dataset.page = ["students", "accounts", "history"].includes(S.view) ? S.view : "";
  fn(); paintIcons();
}

/* ================= Données d'un suivi ================= */
const col = (name, owner = S.owner) => FB.collection(FB.db, "users", owner, name);
const dref = (name, id, owner = S.owner) => FB.doc(FB.db, "users", owner, name, id);

function setOwner(ownerUid, ownerName) {
  S.unsub.forEach((f) => f()); S.unsub = [];
  S.owner = ownerUid; S.ownerName = ownerName; S.sel = null; S.board = null;
  S.boards = []; S.companies = []; S.comments = [];
  const v = $("#viewing");
  if (viewingOther()) {
    v.innerHTML = `${ic("eye")}<span>Suivi de <b>${esc(ownerName)}</b>${canEdit() ? "" : " · lecture et commentaires"}</span><button class="btn small" id="backMe">${ic("back")}Retour aux élèves</button>`;
    v.classList.remove("hidden"); paintIcons(v);
    $("#backMe").onclick = () => { setOwner(S.me.uid, S.me.name); go("students"); };
  } else v.classList.add("hidden");
  buildNav(); setSync("busy");
  S.unsub.push(FB.onSnapshot(col("workspaces"), (q) => {
    S.boards = q.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
    const live = S.boards.filter((b) => !b.deletedAt);
    const saved = localStorage.getItem("sf-board-" + S.owner);
    if (!S.board || !live.find((b) => b.id === S.board)) S.board = (live.find((b) => b.id === saved) || live[live.length - 1] || {}).id || null;
    renderBoards(); render(); setSync("ok");
  }, () => setSync("off")));
  S.unsub.push(FB.onSnapshot(col("companies"), (q) => { S.companies = q.docs.map((d) => ({ id: d.id, ...d.data() })); render(); setSync("ok"); }, () => setSync("off")));
  S.unsub.push(FB.onSnapshot(col("comments"), (q) => { S.comments = q.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => b.at.localeCompare(a.at)); if (S.view === "companies") render(); }));
}
function setSync(s) { const el = $("#syncState"); el.className = "sync" + (s === "busy" ? " busy" : s === "off" ? " off" : ""); el.lastChild.textContent = s === "busy" ? "Synchronisation…" : s === "off" ? "Hors ligne" : "Synchronisé"; }

const board = () => S.boards.find((b) => b.id === S.board);
const comps = (all = false) => S.companies.filter((c) => c.workspaceId === S.board && (all || !c.deletedAt)).sort((a, b) => a.name.localeCompare(b.name, "fr"));
function stKey(c) {
  let k = c.contactStatus === "to_contact" ? "not_contacted" : c.contactStatus;
  if (!ST[k]) k = "not_contacted";
  if (k === "waiting" && c.followUpAt && c.followUpAt <= todayISO()) k = "follow_up";
  return k;
}

async function log(action, target, detail = "", owner = S.owner) {
  try { await FB.addDoc(col("history", owner), { at: nowISO(), action, target, detail, boardId: S.board || "", actorUid: S.me.uid, actorName: S.me.name, actorRole: S.role }); } catch {}
}
async function saveCompany(c, action = "update", label) {
  if (!canEdit()) return toast("Lecture seule.");
  const data = { ...c, updatedAt: nowISO() }; delete data.id;
  setSync("busy");
  try { await FB.setDoc(dref("companies", c.id), data); }
  catch (e) { setSync("off"); toast("Erreur d'enregistrement : " + (e.code || e.message), 5000); throw e; }
  log(action, c.name, label || "");
}
async function saveBoard(b, label) {
  const data = { ...b, updatedAt: nowISO() }; delete data.id;
  try { await FB.setDoc(dref("workspaces", b.id), data); }
  catch (e) { toast("Erreur d'enregistrement : " + (e.code || e.message), 5000); throw e; }
  if (label) log("board", b.name, label);
}

/* ================= Tableaux ================= */
function renderBoards() {
  const sel = $("#boardSelect"); const live = S.boards.filter((b) => !b.deletedAt);
  sel.innerHTML = (live.length ? "" : `<option value="" selected>Aucun tableau</option>`) + live.map((b) => `<option value="${b.id}" ${b.id === S.board ? "selected" : ""}>${esc(b.name)}</option>`).join("") +
    (canEdit() ? `<option value="__new">＋ Nouveau tableau</option>` : "");
}
$("#boardSelect").onchange = (e) => {
  const v = e.target.value;
  if (v === "__new") { renderBoards(); return boardModal(); }
  S.board = v; S.sel = null; localStorage.setItem("sf-board-" + S.owner, v); go(S.view);
};
$("#boardMenuBtn").onclick = (e) => {
  e.stopPropagation();
  const b = board(); const items = [];
  if (b && canEdit()) items.push(["edit", "Modifier le tableau (dates, relances)", () => boardModal(b)]);
  if (canEdit()) items.push(["upload", "Importer un fichier Excel", () => $("#fileInput").click()]);
  if (b) items.push(["download", "Exporter en Excel", exportExcel]);
  if (b && canEdit()) items.push(["trash", "Supprimer le tableau", async () => {
    if (!confirm(`Supprimer le tableau « ${b.name} » ?`)) return;
    await saveBoard({ ...b, deletedAt: nowISO(), deletedBy: S.me.name }, "Tableau supprimé"); S.board = null;
    const live = S.boards.filter((x) => !x.deletedAt && x.id !== b.id); S.board = live.length ? live[live.length - 1].id : null; renderBoards(); render(); toast("Tableau supprimé.");
  }]);
  openMenu(e.currentTarget, items);
};
function openMenu(anchor, items, up = false) {
  const m = $("#menu"); const r = anchor.getBoundingClientRect();
  m.innerHTML = items.map(([i, l], k) => `<button data-k="${k}">${ic(i)}${l}</button>`).join("");
  m.classList.remove("hidden"); paintIcons(m);
  m.style.left = Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8)) + "px";
  m.style.top = (up ? Math.max(8, r.top - m.offsetHeight - 6) : r.bottom + 6) + "px";
  $$("button", m).forEach((b) => (b.onclick = () => { m.classList.add("hidden"); items[+b.dataset.k][2](); }));
  setTimeout(() => document.addEventListener("click", () => m.classList.add("hidden"), { once: true }), 0);
}
function boardModal(b = null) {
  const x = b || { name: "", stageDate: "", stageEnd: "", reminderDays: 7 };
  openModal(b ? "Modifier le tableau" : "Nouveau tableau", b ? "Enregistrer" : "Créer le tableau", `
    <label class="full">Nom du tableau<input id="nb-name" value="${esc(x.name)}" placeholder="Ex. PFMP CIEL"></label>
    <label>Début du stage<input type="date" id="nb-date" value="${esc(x.stageDate || "")}"></label>
    <label>Fin du stage<input type="date" id="nb-end" value="${esc(x.stageEnd || "")}"></label>
    <label>Relance après (jours)<input type="number" id="nb-rem" value="${x.reminderDays || 7}" min="1"></label>`, async () => {
    const name = $("#nb-name").value.trim(); if (!name) { toast("Donne un nom au tableau."); return false; }
    const nb = { ...(b || { id: uid(), ownerId: S.owner, createdAt: nowISO(), deletedAt: "", deletedBy: "" }), name, stageDate: $("#nb-date").value, stageEnd: $("#nb-end").value, reminderDays: +$("#nb-rem").value || 7 };
    await saveBoard(nb, b ? "Tableau modifié" : "Tableau créé");
    S.board = nb.id; localStorage.setItem("sf-board-" + S.owner, nb.id); renderBoards(); render(); toast(b ? "Tableau modifié." : "Tableau créé.");
  });
}
function noBoard(el) {
  el.innerHTML = `<div class="page"><div class="card empty big-empty">${ic("brief")}<h2>${canEdit() ? "Crée ton premier tableau" : "Aucun tableau"}</h2>
  ${canEdit() ? `<p class="soft">Un tableau = une période de stage (ex. « PFMP mars 2027 »). Tu y ranges les entreprises que tu contactes.</p><div class="row-btns center"><button class="btn primary" id="nb1">${ic("plus")}Nouveau tableau</button><button class="btn" id="nb2">${ic("upload")}Importer un Excel</button></div>` : `<p class="soft">Cet élève n'a pas encore créé de tableau.</p>`}</div></div>`;
  if (canEdit()) { $("#nb1").onclick = () => boardModal(); $("#nb2").onclick = () => $("#fileInput").click(); }
}

/* ================= Accueil ================= */
/* ================= Accueil personnalisable ================= */
const WIDGETS = {
  countdown: { label: "Compte à rebours du stage", icon: "cal" },
  goal: { label: "Objectif de la semaine", icon: "check" },
  progress: { label: "Progression", icon: "trophy" },
  todo: { label: "À faire", icon: "list" },
  upcoming: { label: "Relances à venir", icon: "bell" },
  tip: { label: "Conseil du jour", icon: "chat" },
  suggest: { label: "Suggestions du répertoire", icon: "book" },
};
const DEFAULT_PREFS = { widgets: Object.keys(WIDGETS).map((id) => ({ id, on: true })), greeting: "", city: "", cityCoords: null, weeklyGoal: 5, theme: null };
const TIPS = [
  "Appelle plutôt le mardi ou le jeudi matin : les responsables sont plus disponibles.",
  "Un mail court (5 à 8 lignes) est plus souvent lu qu'un long mail.",
  "Cite une chose précise sur l'entreprise : ça montre que tu as cherché.",
  "Relance une seule fois après 7 jours, poliment, puis passe à la suite.",
  "Prépare 2 phrases sur ce que tu sais faire : câblage, configuration, soudure…",
  "Note le nom de la personne au téléphone : tu pourras la citer dans ton mail.",
  "Vise large : plus tu contactes d'entreprises, plus vite tu trouves.",
  "Une réponse négative n'est pas grave : demande si elle connaît une autre entreprise.",
];
function prefs() { return S.prefs || DEFAULT_PREFS; }
function widgetList() {
  const p = prefs().widgets || []; const known = p.filter((w) => WIDGETS[w.id]);
  Object.keys(WIDGETS).forEach((id) => { if (!known.some((w) => w.id === id)) known.push({ id, on: true }); });
  return known;
}
async function savePrefs(patch) {
  S.prefs = { ...prefs(), ...patch };
  try { await FB.updateDoc(FB.doc(FB.db, "users", S.me.uid), { prefs: S.prefs }); } catch (e) { toast("Réglages non enregistrés : " + (e.code || e.message)); }
}
function ring(pct, label, sub, color = "var(--accent)") {
  const r = 52, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(1, pct)));
  return `<div class="ring"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="${r}" class="ring-bg"/><circle cx="60" cy="60" r="${r}" class="ring-fg" style="stroke:${color};stroke-dasharray:${c};stroke-dashoffset:${off}"/></svg><div class="ring-txt"><b>${label}</b><span>${sub}</span></div></div>`;
}
function rHome() {
  const el = $("#view"); const b = board(); if (!b) return noBoard(el);
  const list = comps(); const n = (f) => list.filter(f).length;
  const contacted = n((c) => stKey(c) !== "not_contacted");
  const answers = n((c) => ["positive", "rejected", "found"].includes(stKey(c)));
  const positive = n((c) => ["positive", "found"].includes(stKey(c)));
  const found = list.find((c) => stKey(c) === "found");
  const due = list.filter((c) => stKey(c) === "follow_up");
  const pos = list.filter((c) => stKey(c) === "positive");
  const toContact = list.filter((c) => stKey(c) === "not_contacted").sort((a, c) => (c.priority === "high") - (a.priority === "high") || (c.favorite ? 1 : 0) - (a.favorite ? 1 : 0));
  const first = (viewingOther() ? S.ownerName : S.me.name || "").split(" ")[0];
  const h = new Date().getHours(); const hello = h < 6 ? "Bonne nuit" : h < 12 ? "Bonjour" : h < 18 ? "Bon après-midi" : "Bonsoir";
  const p = prefs();
  const W = {};

  // Compte à rebours
  {
    let label = "?", sub = "Ajoute les dates", pct = 0, info = "Ajoute les dates du stage dans les options du tableau (⋯).";
    if (b.stageDate) {
      const d = daysBetween(todayISO(), b.stageDate); const created = (b.createdAt || "").slice(0, 10) || todayISO();
      if (d > 0) { pct = Math.max(0.04, 1 - d / 180); label = d; sub = d > 1 ? "jours" : "jour"; }
      else if (!b.stageEnd || b.stageEnd >= todayISO()) { const tot = b.stageEnd ? Math.max(1, daysBetween(b.stageDate, b.stageEnd)) : 1; pct = b.stageEnd ? -d / tot : 1; label = "En"; sub = "stage"; }
      else { pct = 1; label = "Fini"; sub = "bravo"; }
      info = `Du ${fmtLong(b.stageDate)}${b.stageEnd ? " au " + fmtLong(b.stageEnd) : ""}`;
    }
    W.countdown = `<div class="card w-countdown"><div class="w-h">${ic("cal")}<span>${esc(b.name)}</span></div><div class="cd-body">${ring(pct, label, sub)}<div><div class="cd-title">${found ? "Stage trouvé !" : b.stageDate && daysBetween(todayISO(), b.stageDate) > 0 ? "avant le début du stage" : "Ton stage"}</div><p class="soft">${info}</p>${found ? `<span class="chip accent">${ic("trophy")} ${esc(found.name)}</span>` : ""}</div></div></div>`;
  }
  // Progression
  {
    const steps = [["Entreprises", list.length, "var(--blue)", "building"], ["Contactées", contacted, "var(--amber)", "send"], ["Réponses", answers, "var(--purple)", "chat"], ["Positives", positive, "var(--green)", "trophy"]];
    W.progress = `<div class="card w-progress"><div class="w-h">${ic("trophy")}<span>Progression</span></div><div class="kpis">${steps.map(([l, v, c, i]) => `<div class="kpi" style="--k:${c}"><div class="kpi-ic">${ic(i)}</div><div class="kpi-n">${v}</div><div class="kpi-l">${l}</div><div class="bar"><span style="width:${list.length ? Math.round((v / list.length) * 100) : 0}%;background:${c}"></span></div></div>`).join("")}</div></div>`;
  }
  // Objectif de la semaine
  {
    const monday = (() => { const d = new Date(); const k = (d.getDay() + 6) % 7; d.setDate(d.getDate() - k); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); })();
    const done = list.filter((c) => c.lastActionAt && c.lastActionAt >= monday && stKey(c) !== "not_contacted").length;
    const goal = Math.max(1, +p.weeklyGoal || 5);
    W.goal = `<div class="card w-goal"><div class="w-h">${ic("check")}<span>Objectif de la semaine</span></div><div class="cd-body">${ring(done / goal, `${done}/${goal}`, "contacts", done >= goal ? "var(--green)" : "var(--amber)")}<div><div class="cd-title">${done >= goal ? "Objectif atteint !" : `Encore ${goal - done} entreprise${goal - done > 1 ? "s" : ""}`}</div><p class="soft">Contacts et relances depuis lundi. Change l'objectif dans « Personnaliser ».</p></div></div></div>`;
  }
  // À faire
  {
    const tasks = [
      ...due.map((c) => ({ c, t: "Relancer", d: `Contactée le ${fmtDate(c.lastActionAt)}, toujours sans réponse.`, cls: "warn", act: "relance", i: "bell" })),
      ...pos.map((c) => ({ c, t: "Confirmer le stage", d: "Réponse positive : remercie et demande le nom du tuteur.", cls: "good", act: "merci", i: "trophy" })),
      ...toContact.slice(0, 5).map((c) => ({ c, t: "Contacter", d: c.subdomain || "Envoie ta candidature.", cls: "", act: "candidature", i: "send" })),
    ];
    W.todo = `<div class="card w-todo"><div class="w-h">${ic("list")}<span>À faire</span><em>${tasks.length}</em></div>
      ${tasks.length ? tasks.slice(0, 7).map((x) => `<div class="task ${x.cls}"><div class="task-ic">${ic(x.i)}</div><div class="task-main"><b>${x.t} · ${esc(x.c.name)}</b><div class="small soft">${esc(x.d)}</div></div>
        <div class="row-btns">${canEdit() ? `<button class="btn small" data-tpl="${x.act}|${x.c.id}">${ic("mail")}${x.act === "relance" ? "Relancer" : x.act === "merci" ? "Remercier" : "Écrire"}</button>` : ""}<button class="btn small ghost" data-open="${x.c.id}">Ouvrir</button></div></div>`).join("")
        : `<div class="empty">${ic("trophy")}<p>Rien à faire pour l'instant.${canEdit() ? `<br><button class="btn small primary" data-go2="search" style="margin-top:10px">${ic("book")}Trouver des entreprises</button>` : ""}</p></div>`}</div>`;
  }
  // Relances à venir
  {
    const up = list.filter((c) => stKey(c) === "waiting" && c.followUpAt).sort((a, c) => a.followUpAt.localeCompare(c.followUpAt)).slice(0, 5);
    W.upcoming = `<div class="card w-upcoming"><div class="w-h">${ic("bell")}<span>Relances à venir</span></div>${up.length ? up.map((c) => { const d = daysBetween(todayISO(), c.followUpAt); return `<div class="mini-row" data-open="${c.id}"><span class="date-pill"><b>${new Date(c.followUpAt + "T12:00").getDate()}</b>${new Date(c.followUpAt + "T12:00").toLocaleDateString("fr-FR", { month: "short" })}</span><div><b>${esc(c.name)}</b><div class="small soft">dans ${d} jour${d > 1 ? "s" : ""}</div></div></div>`; }).join("") : `<p class="soft small">Aucune relance prévue. Quand tu contactes une entreprise, la relance s'affiche ici.</p>`}</div>`;
  }
  // Suggestions du répertoire
  {
    const have = new Set(S.companies.filter((c) => !c.deletedAt).map((c) => c.dirId).filter(Boolean));
    const haveName = new Set(S.companies.filter((c) => !c.deletedAt).map((c) => norm(c.name)));
    const center = p.cityCoords;
    const sug = (S.dir || []).filter((d) => !have.has(d.id) && !haveName.has(norm(d.name)) && cielHist(d).length && (d.email || (d.tutors || []).some((t) => t.email)))
      .map((d) => ({ d, dist: center && d.lat != null ? km(center, { lat: +d.lat, lng: +d.lng }) : null }))
      .sort((a, c) => (a.dist ?? 999) - (c.dist ?? 999) || cielHist(c.d).length - cielHist(a.d).length).slice(0, 4);
    W.suggest = `<div class="card w-suggest"><div class="w-h">${ic("book")}<span>Suggestions${p.city ? " près de " + esc(p.city) : ""}</span></div>
      ${sug.length ? `<div class="sug-grid">${sug.map(({ d, dist }) => `<div class="sug" data-dir="${d.id}"><b>${esc(d.name)}</b><div class="small soft">${esc(d.city || "")}${dist != null ? " · " + dist.toFixed(0) + " km" : ""}</div><span class="chip accent">${ic("users")} ${cielHist(d).length} stage${cielHist(d).length > 1 ? "s" : ""} CIEL</span></div>`).join("")}</div>` : `<p class="soft small">${(S.dir || []).length ? "Tu as déjà ajouté les meilleures suggestions." : "Le répertoire se charge…"}</p>`}
      ${!p.city ? `<p class="small faint">Indique ta ville dans « Personnaliser » pour avoir les plus proches.</p>` : ""}</div>`;
  }
  // Conseil du jour
  W.tip = `<div class="card w-tip"><div class="w-h">${ic("chat")}<span>Conseil du jour</span></div><p class="tip">${TIPS[(new Date().getDate() + new Date().getMonth()) % TIPS.length]}</p></div>`;

  const order = widgetList().filter((w) => w.on).map((w) => w.id);
  const msg = p.greeting ? esc(p.greeting) : found ? "Stage trouvé, bravo !" : due.length ? `${due.length} relance${due.length > 1 ? "s" : ""} à faire aujourd'hui.` : list.length ? "Continue, une entreprise à la fois." : "Commence par trouver des entreprises.";
  el.innerHTML = `<div class="page">
    <div class="home-hero">
      <div><p class="kicker">${new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 class="title">${viewingOther() ? "Suivi de " + esc(S.ownerName) : `${hello} ${esc(first)}`}</h1><p class="hero-msg">${msg}</p></div>
      <div class="row-btns">${canEdit() ? `<button class="btn primary" data-go2="search">${ic("book")}Répertoire</button>` : ""}<button class="btn" id="h-custom">${ic("edit")}Personnaliser</button></div>
    </div>
    <div class="widgets">${order.map((id) => W[id]).join("") || `<div class="card empty">Tous les blocs sont masqués. Clique sur « Personnaliser ».</div>`}</div></div>`;
  bindCommon(el);
  $$("[data-dir]", el).forEach((x) => (x.onclick = () => dirModal(S.dir.find((d) => d.id === x.dataset.dir))));
  $$(".mini-row", el).forEach((x) => (x.onclick = () => { S.sel = x.dataset.open; S.exMode = "list"; go("companies"); }));
  $("#h-custom").onclick = customizeModal;
}
function customizeModal() {
  const p = prefs(); let ws = widgetList().map((w) => ({ ...w }));
  const drawList = () => {
    $("#cz-list").innerHTML = ws.map((w, i) => `<div class="cz-row ${w.on ? "" : "off"}"><label class="cz-check"><input type="checkbox" data-on="${i}" ${w.on ? "checked" : ""}>${ic(WIDGETS[w.id].icon)}<span>${WIDGETS[w.id].label}</span></label>
      <div class="row-btns"><button type="button" class="icon-btn" data-up="${i}" title="Monter" ${i === 0 ? "disabled" : ""}>↑</button><button type="button" class="icon-btn" data-down="${i}" title="Descendre" ${i === ws.length - 1 ? "disabled" : ""}>↓</button></div></div>`).join("");
    paintIcons($("#cz-list"));
    $$("[data-on]").forEach((c) => (c.onchange = () => { ws[+c.dataset.on].on = c.checked; drawList(); }));
    $$("[data-up]").forEach((b) => (b.onclick = () => { const i = +b.dataset.up; [ws[i - 1], ws[i]] = [ws[i], ws[i - 1]]; drawList(); }));
    $$("[data-down]").forEach((b) => (b.onclick = () => { const i = +b.dataset.down; [ws[i + 1], ws[i]] = [ws[i], ws[i + 1]]; drawList(); }));
  };
  openModal("Personnaliser mon accueil", "Enregistrer", `
    <p class="full small soft">Ces réglages ne concernent que ton compte. Ils te suivent sur tous tes appareils.</p>
    <div class="full"><span class="lbl">Blocs affichés (coche, puis range avec ↑ ↓)</span><div id="cz-list" class="cz-list"></div></div>
    <label class="full">Message d'accueil<input id="cz-msg" maxlength="90" value="${esc(p.greeting || "")}" placeholder="Laisse vide pour un message automatique"></label>
    <label>Ma ville (pour les suggestions)<input id="cz-city" value="${esc(p.city || "")}" placeholder="Ex. Les Épesses"></label>
    <label>Objectif : entreprises par semaine<input id="cz-goal" type="number" min="1" max="50" value="${p.weeklyGoal || 5}"></label>
    <div class="full"><span class="lbl">Thème</span><div class="themes big" id="cz-themes"></div></div>
    <div class="full"><button type="button" class="btn small ghost" id="cz-reset">Remettre l'accueil par défaut</button></div>`, async () => {
    const city = $("#cz-city").value.trim(); let cityCoords = p.cityCoords;
    if (city && city !== p.city) { const g = await geocode(city).catch(() => null); if (!g) { toast("Ville introuvable."); return false; } cityCoords = g; }
    if (!city) cityCoords = null;
    await savePrefs({ widgets: ws, greeting: $("#cz-msg").value.trim(), city, cityCoords, weeklyGoal: Math.max(1, +$("#cz-goal").value || 5) });
    toast("Accueil personnalisé."); render();
  }, () => {
    drawList(); drawThemes($("#cz-themes"));
    $("#cz-reset").onclick = () => { ws = DEFAULT_PREFS.widgets.map((w) => ({ ...w })); $("#cz-msg").value = ""; $("#cz-goal").value = 5; drawList(); };
  });
}
function bindCommon(el) {
  $$("[data-go2]", el).forEach((x) => (x.onclick = () => go(x.dataset.go2)));
  $$("[data-open]", el).forEach((x) => (x.onclick = (e) => { e.stopPropagation(); S.sel = x.dataset.open; S.exMode = "list"; go("companies"); }));
  $$("[data-tpl]", el).forEach((x) => (x.onclick = () => { const [t, id] = x.dataset.tpl.split("|"); mailModal(S.companies.find((c) => c.id === id), t); }));
}

/* ================= Entreprises ================= */
function filtered() {
  const f = S.f; const q = norm(f.q);
  return comps(true).filter((c) => (f.trash ? c.deletedAt : !c.deletedAt) &&
    (!q || norm([c.name, c.subdomain, c.detailedActivity, c.city, c.notes].join(" ")).includes(q)) &&
    (f.dom === "all" || (c.domains || []).includes(f.dom)) && (S.exMode === "kanban" || f.st === "all" || stKey(c) === f.st) && (!f.fav || c.favorite));
}
function rCompanies() {
  const el = $("#view"); if (!board()) return noBoard(el);
  const f = S.f; const keepQ = document.activeElement?.id === "f-q";
  el.innerHTML = `<div class="toolbar">
      <div class="seg"><button data-mode="list" class="${S.exMode === "list" ? "on" : ""}">${ic("list")}Liste</button><button data-mode="kanban" class="${S.exMode === "kanban" ? "on" : ""}">${ic("kanban")}Colonnes</button></div>
      <input id="f-q" placeholder="Filtrer mes entreprises…" value="${esc(f.q)}">
      <select id="f-dom"><option value="all">Tous les domaines</option>${DOMAINS.map((d) => `<option ${f.dom === d ? "selected" : ""}>${d}</option>`).join("")}</select>
      ${S.exMode === "list" ? `<select id="f-st"><option value="all">Tous les états</option>${STATUS.map(([k, l]) => `<option value="${k}" ${f.st === k ? "selected" : ""}>${l}</option>`).join("")}</select>` : ""}
      <button class="btn small ${f.fav ? "primary" : ""}" id="f-fav">${ic("star")}Favoris</button>
      ${canEdit() ? `<button class="btn small ${f.trash ? "primary" : ""}" id="f-trash">${ic("trash")}Corbeille</button><span class="spacer"></span><button class="btn small" id="f-add">${ic("plus")}Ajouter à la main</button>` : ""}
    </div><div id="ex-body"></div>`;
  $$("[data-mode]", el).forEach((b) => (b.onclick = () => { S.exMode = b.dataset.mode; localStorage.setItem("sf-exmode", S.exMode); rCompanies(); paintIcons(el); }));
  $("#f-q").oninput = (e) => { f.q = e.target.value; drawBody(); paintIcons($("#ex-body")); };
  if (keepQ) { const i = $("#f-q"); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  $("#f-dom").onchange = (e) => { f.dom = e.target.value; drawBody(); paintIcons($("#ex-body")); };
  $("#f-st") && ($("#f-st").onchange = (e) => { f.st = e.target.value; drawBody(); paintIcons($("#ex-body")); });
  $("#f-fav").onclick = () => { f.fav = !f.fav; rCompanies(); paintIcons(el); };
  if (canEdit()) { $("#f-trash").onclick = () => { f.trash = !f.trash; S.sel = null; rCompanies(); paintIcons(el); }; $("#f-add").onclick = () => companyModal(); }
  drawBody();
}
function drawBody() {
  const box = $("#ex-body"); if (!box) return;
  if (S.exMode === "kanban") return drawKanban(box);
  box.className = "split" + (S.sel ? " has-sel" : "");
  box.onclick = (e) => { if (e.target === box && S.sel) { S.sel = null; box.classList.remove("has-sel"); drawList(); drawDetail(); } };
  box.innerHTML = `<div class="list" id="ex-list"></div><div class="detail" id="ex-detail"></div>`;
  drawList(); drawDetail();
}
function drawList() {
  const list = filtered();
  $("#ex-list").innerHTML = `<div class="list-h"><span><b>${list.length}</b> ${S.f.trash ? "dans la corbeille" : "entreprises"}</span></div>` +
    (list.length ? list.map((c) => { const st = ST[stKey(c)]; return `
    <div class="row ${S.sel === c.id ? "sel" : ""}" data-id="${c.id}"><span class="st-dot" style="--sc:${st.color}"></span>
      <div class="row-main"><h4>${esc(c.name)}${c.priority === "high" ? ` <span class="chip hot">Prioritaire</span>` : ""}</h4><div class="sub">${esc(c.subdomain || "Activité à préciser")}${c.city ? " · " + esc(c.city) : ""}</div></div>
      <span class="pill" style="--sc:${st.color}">${st.label}</span>
      <button class="star ${c.favorite ? "on" : ""}" data-star="${c.id}" title="Favori">${ic("star")}</button></div>`; }).join("")
    : `<div class="empty">${S.f.trash ? "La corbeille est vide." : `Aucune entreprise ici.${canEdit() ? `<br><button class="btn small primary" data-go2="search" style="margin-top:10px">${ic("book")}Ouvrir le répertoire</button>` : ""}`}</div>`);
  $$("#ex-list .row").forEach((r) => (r.onclick = (e) => { if (e.target.closest(".star")) return; S.sel = r.dataset.id; $("#ex-body").classList.add("has-sel"); drawList(); drawDetail(); }));
  $$("#ex-list [data-star]").forEach((b) => (b.onclick = () => canEdit() && toggleFav(b.dataset.star)));
  bindCommon($("#ex-list")); paintIcons($("#ex-list"));
}
function drawKanban(box) {
  box.className = "kanban";
  const list = filtered(); const cols = STATUS.filter(([k]) => k !== "paused" || list.some((c) => stKey(c) === "paused"));
  box.innerHTML = cols.map(([k, l, colr]) => { const items = list.filter((c) => stKey(c) === k); return `
    <div class="kcol" data-st="${k}" style="--kc:${colr}"><div class="kcol-h"><span class="dot" style="background:${colr}"></span>${l}<em>${items.length}</em></div>
    <div class="kcol-b">${items.map((c) => `<div class="kcard" draggable="${canEdit()}" data-id="${c.id}"><b>${esc(c.name)}</b><div class="small soft">${esc(c.city || "")}${c.followUpAt && k === "follow_up" ? " · prévue le " + fmtDate(c.followUpAt) : ""}</div></div>`).join("") || `<p class="kempty">${canEdit() ? "Glisse une fiche ici" : "—"}</p>`}</div></div>`; }).join("");
  $$(".kcard", box).forEach((c) => {
    c.onclick = () => { S.sel = c.dataset.id; S.exMode = "list"; localStorage.setItem("sf-exmode", "list"); rCompanies(); paintIcons(); };
    c.ondragstart = (e) => { e.dataTransfer.setData("text/plain", c.dataset.id); c.classList.add("drag"); };
    c.ondragend = () => c.classList.remove("drag");
  });
  $$(".kcol", box).forEach((k) => {
    k.ondragover = (e) => { if (!canEdit()) return; e.preventDefault(); k.classList.add("over"); };
    k.ondragleave = () => k.classList.remove("over");
    k.ondrop = async (e) => { e.preventDefault(); k.classList.remove("over"); const c = S.companies.find((x) => x.id === e.dataTransfer.getData("text/plain")); if (c && stKey(c) !== k.dataset.st) await setStatus(c, k.dataset.st); };
  });
}
async function setStatus(c, st) {
  const d = todayISO(); const rem = board()?.reminderDays || 7;
  const extra = st === "waiting" ? { firstContactAt: c.firstContactAt || d, lastActionAt: d, followUpAt: addDays(d, rem) } : st === "follow_up" ? { followUpAt: d, contactStatus: "waiting" } : { lastActionAt: d };
  await saveCompany({ ...c, contactStatus: st === "follow_up" ? "waiting" : st, ...extra }, "status", `État : ${ST[st].label}`);
}
async function toggleFav(id) { const c = S.companies.find((x) => x.id === id); if (c) await saveCompany({ ...c, favorite: !c.favorite }, "update", c.favorite ? "Retirée des favoris" : "Ajoutée aux favoris"); }

function companyCard(c, compact = false) {
  const k = stKey(c); const st = ST[k]; const ed = canEdit();
  const cms = S.comments.filter((m) => m.target === c.id);
  const maps = c.latitude ? `https://www.google.com/maps/dir/?api=1&destination=${c.latitude},${c.longitude}` : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent([c.address, c.city].filter(Boolean).join(" "))}`;
  if (c.deletedAt) return `<div class="detail-top"><span class="pill">Dans la corbeille</span><button class="icon-btn" data-x>${ic("close")}</button></div><h2>${esc(c.name)}</h2><p class="soft">Supprimée le ${fmtDT(c.deletedAt)}.</p>${ed ? `<div class="row-btns"><button class="btn primary" data-restore>Restaurer la fiche</button><button class="btn danger" data-purge>Supprimer définitivement</button></div>` : ""}`;
  return `<div class="detail-top"><span class="pill" style="--sc:${st.color}">${st.label}</span>
    <div class="row-btns">${compact || !ed ? "" : `<button class="icon-btn ${c.favorite ? "on" : ""}" data-fav title="Favori">${ic("star")}</button><button class="icon-btn" data-edit title="Modifier">${ic("edit")}</button><button class="icon-btn danger" data-del title="Supprimer">${ic("trash")}</button>`}<button class="icon-btn" data-x title="Fermer">${ic("close")}</button></div></div>
    <h2>${esc(c.name)}</h2><p class="soft" style="margin:0 0 8px">${esc(c.subdomain || "Activité à préciser")}${c.effectif ? " · " + esc(c.effectif) : ""}</p>
    <div class="chips">${(c.domains || []).map((d) => `<span class="chip accent">${esc(d)}</span>`).join("")}</div>
    <div class="actions4">
      <a href="#" data-mail class="${ed ? "" : "off"}">${ic("mail")}Écrire</a>
      <a href="${c.phone ? "tel:" + esc(c.phone.replace(/\s/g, "")) : "#"}" class="${c.phone ? "" : "off"}">${ic("phone")}Appeler</a>
      <a href="${maps}" target="_blank" rel="noopener" class="${c.latitude || c.address || c.city ? "" : "off"}">${ic("nav")}Itinéraire</a>
      <a href="${c.website ? esc(c.website) : c.siret ? "https://annuaire-entreprises.data.gouv.fr/etablissement/" + esc(c.siret) : "#"}" target="_blank" rel="noopener" class="${c.website || c.siret ? "" : "off"}">${ic("globe")}${c.website ? "Site" : "Fiche officielle"}</a></div>
    ${ed ? `<p class="section-t">Où en es-tu ?</p><div class="steps">${STATUS.map(([sk, sl, scol]) => `<button class="${k === sk ? "on" : ""}" style="--sc:${scol}" data-set="${sk}">${sl}</button>`).join("")}</div>` : ""}
    ${k === "not_contacted" && ed ? `<div class="contacted"><b>${ic("send")} Je l’ai contactée le</b><div class="inline"><input type="date" data-cdate value="${todayISO()}"><button class="btn small primary" data-cok>${ic("check")}Valider</button></div><div class="small soft">Elle passe « En attente ». Relance prévue ${board()?.reminderDays || 7} jours après.</div></div>` : ""}
    <div class="info">${ic("pin")}<div><div class="k">Adresse</div><div class="v">${esc([c.address, c.city].filter(Boolean).join(", ") || "À compléter")}</div></div></div>
    <div class="info">${ic("user")}<div><div class="k">Contact</div><div class="v">${esc([c.contact, c.email, c.phone].filter(Boolean).join(" · ") || "À compléter")}</div>${!c.email && !c.phone && ed ? `<div class="small faint">Cherche l'e-mail et le téléphone sur leur site, puis « Modifier ».</div>` : ""}</div></div>
    ${c.detailedActivity ? `<div class="info">${ic("brief")}<div><div class="k">Activité</div><div class="v">${esc(c.detailedActivity)}</div></div></div>` : ""}
    ${c.firstContactAt ? `<div class="info">${ic("cal")}<div><div class="k">Suivi</div><div class="v">1er contact le ${fmtDate(c.firstContactAt)}${c.followUpAt && ["waiting", "follow_up"].includes(k) ? " · relance le " + fmtDate(c.followUpAt) : ""}${c.followUpCount ? " · " + c.followUpCount + " relance(s)" : ""}</div></div></div>` : ""}
    ${compact ? `<button class="btn small" data-openx style="margin-top:12px">Ouvrir la fiche</button>` : `
    <p class="section-t">Notes</p><textarea data-notes ${ed ? "" : "readonly"} placeholder="Qui as-tu eu au téléphone ? Que t'a-t-on dit ?">${esc(c.notes || "")}</textarea>
    ${ed ? `<div style="margin-top:8px"><button class="btn small" data-savenotes>Enregistrer les notes</button></div>` : ""}
    <p class="section-t">Commentaires${!isStaff() ? ` <span class="small faint">(visibles par tes profs)</span>` : ""}</p>
    <div class="inline"><input data-cm placeholder="Un conseil, une question…"><button class="btn small primary" data-cmok title="Publier">${ic("send")}</button></div>
    ${cms.map((m) => `<div class="comment"><div class="meta">${esc(m.authorName)}${m.authorRole && m.authorRole !== "eleve" ? " (" + ROLES[m.authorRole] + ")" : ""} · ${fmtDT(m.at)}</div>${esc(m.text)}</div>`).join("")}`}`;
}
function bindCard(root, c, onClose) {
  const q = (s) => root.querySelector(s);
  q("[data-x]").onclick = onClose;
  q("[data-restore]") && (q("[data-restore]").onclick = async () => { await saveCompany({ ...c, deletedAt: "", deletedBy: "" }, "restore", "Fiche restaurée"); toast("Fiche restaurée."); });
  q("[data-purge]") && (q("[data-purge]").onclick = async () => {
    if (!confirm(`Supprimer définitivement « ${c.name} » ? Cette action ne peut pas être annulée.`)) return;
    await FB.deleteDoc(dref("companies", c.id)); log("delete", c.name, "Supprimée définitivement"); S.sel = null; toast("Fiche supprimée définitivement.");
  });
  q("[data-fav]") && (q("[data-fav]").onclick = () => toggleFav(c.id));
  q("[data-edit]") && (q("[data-edit]").onclick = () => companyModal(c));
  q("[data-del]") && (q("[data-del]").onclick = async () => { if (!confirm(`Mettre « ${c.name} » à la corbeille ?`)) return; await saveCompany({ ...c, deletedAt: nowISO(), deletedBy: S.me.name }, "delete", "Fiche supprimée"); S.sel = null; toast("Fiche mise à la corbeille."); });
  q("[data-mail]") && (q("[data-mail]").onclick = (e) => { e.preventDefault(); if (canEdit()) mailModal(c, ["waiting", "follow_up"].includes(stKey(c)) ? "relance" : stKey(c) === "positive" ? "merci" : "candidature"); });
  $$("[data-set]", root).forEach((b) => (b.onclick = () => setStatus(c, b.dataset.set)));
  q("[data-cok]") && (q("[data-cok]").onclick = async () => {
    const d = q("[data-cdate]").value || todayISO(); const rem = board()?.reminderDays || 7;
    await saveCompany({ ...c, contactStatus: "waiting", firstContactAt: c.firstContactAt || d, lastActionAt: d, followUpAt: addDays(d, rem) }, "contact", `Contactée le ${fmtDate(d)}`);
    toast("Entreprise passée en attente.");
  });
  q("[data-openx]") && (q("[data-openx]").onclick = () => { S.sel = c.id; S.exMode = "list"; go("companies"); });
  q("[data-savenotes]") && (q("[data-savenotes]").onclick = async () => { await saveCompany({ ...c, notes: q("[data-notes]").value }, "update", "Notes modifiées"); toast("Notes enregistrées."); });
  q("[data-cmok]") && (q("[data-cmok]").onclick = () => postComment(c, q("[data-cm]").value));
  q("[data-cm]") && (q("[data-cm]").onkeydown = (e) => { if (e.key === "Enter") postComment(c, e.target.value); });
  paintIcons(root);
}
function drawDetail() {
  const box = $("#ex-detail"); if (!box) return;
  const c = S.companies.find((x) => x.id === S.sel);
  if (!c) { box.innerHTML = `<div class="detail-empty">${ic("building")}<h3>Choisis une entreprise</h3><p class="soft small">Sa fiche et toutes les actions apparaîtront ici.</p></div>`; paintIcons(box); return; }
  box.innerHTML = companyCard(c); bindCard(box, c, () => { S.sel = null; $("#ex-body").classList.remove("has-sel"); drawList(); drawDetail(); });
}
async function postComment(c, text) {
  text = (text || "").trim(); if (!text) return toast("Écris un commentaire.");
  await FB.addDoc(col("comments"), { target: c.id, boardId: S.board, text, at: nowISO(), authorUid: S.me.uid, authorName: S.me.name, authorRole: S.role });
  log("comment", c.name, text.slice(0, 80)); toast("Commentaire publié.");
}

/* ================= Fiche : ajout / modification ================= */
function companyModal(c = null) {
  const x = c || { domains: ["Informatique"], priority: "normal" };
  openModal(c ? "Modifier la fiche" : "Ajouter une entreprise", "Enregistrer", `
    <label class="full">Nom de l’entreprise<input id="m-name" value="${esc(x.name || "")}"></label>
    <div class="full"><span class="lbl">Domaines</span><div class="checks">${DOMAINS.map((d) => `<label><input type="checkbox" value="${d}" class="m-dom" ${(x.domains || []).includes(d) ? "checked" : ""}>${d}</label>`).join("")}</div></div>
    <label>Activité (courte)<input id="m-sub" value="${esc(x.subdomain || "")}"></label>
    <label>Priorité<select id="m-prio">${PRIORITY.map(([k, l]) => `<option value="${k}" ${x.priority === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <label class="full">Ce qu'elle fait<textarea id="m-det">${esc(x.detailedActivity || "")}</textarea></label>
    <label>Nom du contact<input id="m-contact" value="${esc(x.contact || "")}"></label>
    <label>E-mail<input type="email" id="m-email" value="${esc(x.email || "")}"></label>
    <label>Téléphone<input id="m-phone" value="${esc(x.phone || "")}"></label>
    <label>Site internet<input id="m-web" value="${esc(x.website || "")}" placeholder="https://"></label>
    <label>Adresse<input id="m-addr" value="${esc(x.address || "")}"></label>
    <label>Ville<input id="m-city" value="${esc(x.city || "")}"></label>
    <p class="full small faint">La position sur la carte est trouvée automatiquement avec l'adresse.</p>`, async () => {
    const name = $("#m-name").value.trim(); if (!name) { toast("Le nom est obligatoire."); return false; }
    const addr = $("#m-addr").value.trim(), city = $("#m-city").value.trim();
    let lat = x.latitude ?? null, lng = x.longitude ?? null;
    if ((addr !== (x.address || "") || city !== (x.city || "") || !lat) && (addr || city)) { const g = await geocode([addr, city].filter(Boolean).join(", ")).catch(() => null); if (g) { lat = g.lat; lng = g.lng; } }
    let web = $("#m-web").value.trim(); if (web && !/^https?:\/\//i.test(web)) web = "https://" + web;
    const data = {
      ...(c || { id: uid(), ownerId: S.owner, workspaceId: S.board, contactStatus: "not_contacted", favorite: false, followUpCount: 0, notes: "", createdAt: nowISO(), deletedAt: "", deletedBy: "", sourceNote: "Ajout manuel" }),
      name, domains: $$(".m-dom:checked").map((i) => i.value), subdomain: $("#m-sub").value.trim(), priority: $("#m-prio").value,
      detailedActivity: $("#m-det").value.trim(), contact: $("#m-contact").value.trim(), email: $("#m-email").value.trim(), phone: $("#m-phone").value.trim(),
      website: web, city, address: addr, latitude: lat, longitude: lng,
    };
    await saveCompany(data, c ? "update" : "create", c ? "Fiche modifiée" : "Fiche créée");
    S.sel = data.id; S.exMode = "list"; toast(c ? "Fiche modifiée." : "Entreprise ajoutée."); if (S.view !== "companies") go("companies"); else setTimeout(render, 60);
  });
}
function openModal(t, okLabel, body, onOk, after) {
  const m = $("#modal");
  m.innerHTML = `<div class="modal-box"><div class="modal-h"><h2>${esc(t)}</h2><button class="icon-btn" id="m-x">${ic("close")}</button></div>
    <div class="modal-b">${body}</div><div class="modal-f">${okLabel ? `<button class="btn" id="m-cancel">Annuler</button><button class="btn primary" id="m-ok">${esc(okLabel)}</button>` : `<button class="btn" id="m-cancel">Fermer</button>`}</div></div>`;
  m.classList.remove("hidden"); paintIcons(m);
  const close = () => { m.classList.add("hidden"); m.innerHTML = ""; };
  $("#m-x").onclick = close; $("#m-cancel").onclick = close; m.onmousedown = (e) => { if (e.target === m) close(); };
  if (okLabel) $("#m-ok").onclick = async () => { $("#m-ok").disabled = true; try { const r = await onOk(); if (r !== false) close(); } catch (e) { toast("Erreur : " + e.message); } if ($("#m-ok")) $("#m-ok").disabled = false; };
  after && after(close);
}

/* ================= Modèles de mails ================= */
function mailText(c, type) {
  const b = board() || {}; const me = S.ownerName || S.me.name; const cls = S.me.classe ? `${S.me.classe} (Bac Pro CIEL)` : "Bac Pro CIEL";
  const dates = b.stageDate ? `du ${fmtLong(b.stageDate)}${b.stageEnd ? " au " + fmtLong(b.stageEnd) : ""}` : "[dates du stage]";
  const hello = c.contact ? `Bonjour ${c.contact},` : "Madame, Monsieur,";
  return {
    candidature: [`Demande de stage – ${cls} – ${dates}`, `${hello}\n\nJe suis élève en ${cls} : cybersécurité, informatique et réseaux, électronique. Je recherche un stage ${dates}.\n\nJe m'intéresse à ${c.name}${c.subdomain ? ", notamment à votre activité « " + c.subdomain.toLowerCase() + " »" : ""}. Ce stage me permettrait de mettre en pratique ce que j'apprends : [compétence 1], [compétence 2].\n\nJe suis disponible pour en parler par téléphone ou pour venir vous rencontrer. Mon CV est en pièce jointe.\n\nMerci pour votre attention.\n\nCordialement,\n${me}`],
    relance: [`Relance – demande de stage ${dates}`, `${hello}\n\nJe reviens vers vous au sujet de ma demande de stage envoyée le ${fmtDate(c.firstContactAt || c.lastActionAt)}, pour la période ${dates}.\n\nJe suis toujours très motivé pour rejoindre ${c.name}. Pouvez-vous me dire si ma demande est possible ?\n\nMerci par avance pour votre réponse.\n\nCordialement,\n${me}`],
    merci: [`Merci – stage ${dates}`, `${hello}\n\nMerci beaucoup pour votre réponse positive. Je suis très content de faire mon stage chez ${c.name} ${dates}.\n\nMon lycée va vous envoyer la convention de stage. Pouvez-vous me dire à qui l'adresser et qui sera mon tuteur ?\n\nCordialement,\n${me}`],
  }[type];
}
function mailModal(c, type = "candidature") {
  if (!c) return;
  const draw = (t) => { const [s, body] = mailText(c, t); $("#mt-subj").value = s; $("#mt-body").value = body; };
  const canMark = ["not_contacted", "follow_up"].includes(stKey(c));
  openModal(`Écrire à ${c.name}`, null, `
    <div class="full seg">${[["candidature", "Candidature"], ["relance", "Relance"], ["merci", "Remerciement"]].map(([k, l]) => `<button type="button" data-t="${k}" class="${k === type ? "on" : ""}">${l}</button>`).join("")}</div>
    <label class="full">À<input id="mt-to" value="${esc(c.email || "")}" placeholder="E-mail de l'entreprise"></label>
    <label class="full">Objet<input id="mt-subj"></label>
    <label class="full">Message<textarea id="mt-body" style="min-height:240px"></textarea></label>
    <p class="full small faint">Remplace les [crochets], relis, et joins ton CV avant d'envoyer.</p>
    <div class="full row-btns"><button type="button" class="btn" id="mt-copy">${ic("copy")}Copier</button><button type="button" class="btn" id="mt-open">${ic("mail")}Ouvrir ma messagerie</button>
    ${canMark ? `<button type="button" class="btn primary" id="mt-done">${ic("check")}C'est envoyé</button>` : ""}</div>`, null, (close) => {
    draw(type);
    $$("[data-t]").forEach((b) => (b.onclick = () => { $$("[data-t]").forEach((x) => x.classList.toggle("on", x === b)); draw(b.dataset.t); }));
    $("#mt-copy").onclick = async () => { try { await navigator.clipboard.writeText(`Objet : ${$("#mt-subj").value}\n\n${$("#mt-body").value}`); toast("Texte copié."); } catch { toast("Copie impossible : sélectionne le texte à la main."); } };
    $("#mt-open").onclick = () => { location.href = `mailto:${encodeURIComponent($("#mt-to").value)}?subject=${encodeURIComponent($("#mt-subj").value)}&body=${encodeURIComponent($("#mt-body").value)}`; };
    $("#mt-done") && ($("#mt-done").onclick = async () => {
      const d = todayISO(); const rem = board()?.reminderDays || 7; const relance = stKey(c) === "follow_up";
      await saveCompany({ ...c, contactStatus: "waiting", firstContactAt: c.firstContactAt || d, lastActionAt: d, followUpAt: addDays(d, rem), followUpCount: (c.followUpCount || 0) + (relance ? 1 : 0), email: c.email || $("#mt-to").value.trim() }, "contact", relance ? "Relancée" : "Candidature envoyée");
      close(); toast(relance ? "Relance notée." : `Candidature notée. Relance prévue dans ${rem} jours.`);
    });
  });
}

/* ================= Répertoire (entreprises sûres : École Directe, SkillsCIEL, Excel de la classe) ================= */
const DIR_DOMAINS = ["Informatique", "Réseaux", "Électronique", "Audiovisuel", "Électrotechnique", "Industrie", "Autre"];
const SRC_LABEL = { ed: "École Directe", skills: "SkillsCIEL", excel: "Excel de la classe", sirene: "Annuaire officiel" };
// Type d'une fiche : déjà accueilli un élève CIEL / SN, connue (autres stages) ou potentielle (aucun stagiaire connu).
function dirKind(d) { return cielHist(d).length ? "ciel" : (d.history || []).length || (d.tutors || []).length ? "known" : "potential"; }
const KIND = { ciel: ["Déjà accueilli CIEL", "#2f9e6e"], known: ["Déjà pris des stagiaires", "#4f7fd9"], potential: ["Potentielle (aucun stagiaire connu)", "#d9822b"] };

/* Recherche d'entreprises potentielles dans l'annuaire officiel (recherche-entreprises.api.gouv.fr, gratuit). */
const SIRENE_NAF = {
  "62.01Z": "Programmation informatique", "62.02A": "Conseil en systèmes et logiciels informatiques", "62.02B": "Tierce maintenance informatique", "62.03Z": "Gestion d'installations informatiques", "62.09Z": "Autres activités informatiques",
  "63.11Z": "Traitement de données, hébergement", "58.29C": "Édition de logiciels applicatifs", "95.11Z": "Réparation d'ordinateurs", "46.51Z": "Commerce de gros de matériel informatique", "47.41Z": "Magasin d'informatique",
  "61.10Z": "Télécommunications filaires", "61.20Z": "Télécommunications sans fil", "61.90Z": "Autres télécommunications", "80.20Z": "Systèmes de sécurité (alarme, vidéo)", "95.12Z": "Réparation d'équipements de communication", "46.52Z": "Commerce de gros de composants électroniques", "47.42Z": "Magasin de téléphonie",
  "26.11Z": "Fabrication de composants électroniques", "26.12Z": "Fabrication de cartes électroniques", "26.20Z": "Fabrication d'ordinateurs", "26.30Z": "Fabrication d'équipements de communication", "26.40Z": "Électronique grand public", "26.51A": "Instruments de navigation", "26.51B": "Instruments de mesure et de contrôle",
  "27.11Z": "Moteurs et transformateurs électriques", "27.12Z": "Matériel de distribution électrique", "27.90Z": "Autres matériels électriques", "33.13Z": "Réparation de matériels électroniques", "33.14Z": "Réparation d'équipements électriques", "95.21Z": "Réparation d'électronique grand public",
  "59.11A": "Production de films pour la télévision", "59.11B": "Production de films institutionnels", "59.11C": "Production de films pour le cinéma", "59.12Z": "Post-production vidéo", "60.10Z": "Radio", "60.20A": "Télévision", "90.02Z": "Soutien au spectacle (son, lumière)",
  "43.21A": "Installation électrique", "43.21B": "Installation électrique sur la voie publique", "71.12B": "Ingénierie, études techniques",
};
const BIG_ONLY = new Set(["43.21A", "43.21B", "71.12B", "47.41Z", "47.42Z"]); // secteurs très nombreux : seulement les entreprises de 10 salariés et plus
const SCHOOL = { lat: 46.958, lng: -0.893 };
const STAFF = { "03": "6 à 9 salariés", "11": "10 à 19 salariés", "12": "20 à 49 salariés", "21": "50 à 99 salariés", "22": "100 à 199 salariés", "31": "200 à 249 salariés", "32": "250 à 499 salariés", "41": "500 à 999 salariés", "42": "1 000 à 1 999 salariés", "51": "2 000 à 4 999 salariés", "52": "5 000 à 9 999 salariés", "53": "10 000 salariés et plus" };
async function scanSirene(btn, dry = false) {
  const depts = ["85", "49", "79", "44", "17", "86"]; const out = new Map(); let done = 0; const naf = Object.keys(SIRENE_NAF); const total = naf.length * depts.length;
  const get = async (u) => { for (let k = 0; k < 4; k++) { const r = await fetch(u); if (r.status === 429) { await new Promise((x) => setTimeout(x, 1500 * (k + 1))); continue; } return r.ok ? r.json() : null; } return null; };
  for (const code of naf) for (const dep of depts) {
    const eff = BIG_ONLY.has(code) ? "11,12,21,22,31,32,41,42,51,52,53" : "03,11,12,21,22,31,32,41,42,51,52,53"; // 6 salariés et plus
    for (let page = 1; page <= 20; page++) {
      const j = await get(`https://recherche-entreprises.api.gouv.fr/search?activite_principale=${code}&departement=${dep}&etat_administratif=A&tranche_effectif_salarie=${eff}&per_page=25&page=${page}`);
      await new Promise((x) => setTimeout(x, 170));
      if (!j || !j.results) break;
      for (const r of j.results) for (const e of r.matching_etablissements || []) {
        if (e.etat_administratif !== "A" || !e.latitude || !String(e.code_postal || "").startsWith(dep) || e.activite_principale !== code) continue;
        const pos = { lat: +e.latitude, lng: +e.longitude }; const dist = km(SCHOOL, pos);
        if (dep !== "85" && dist > 55) continue;
        const raw = (e.liste_enseignes && e.liste_enseignes[0]) || e.nom_commercial || r.nom_raison_sociale || r.nom_complet || "";
        const name = title(raw.replace(/\s*\(.*\)\s*$/, "").trim()); if (!name) continue;
        out.set(e.siret, { name, siret: e.siret, address: String(e.adresse || "").replace(/\s\d{5}\s.*$/, ""), cp: e.code_postal, city: title(e.libelle_commune || ""), lat: pos.lat, lng: pos.lng, naf: code, nafLabel: SIRENE_NAF[code], sector: SIRENE_NAF[code], domains: domainsFromNaf(code), source: "sirene", staff: STAFF[r.tranche_effectif_salarie] || "", tutors: [], history: [] });
      }
      if (page >= (j.total_pages || 1)) break;
    }
    done++; if (btn) btn.textContent = `Recherche : ${done}/${total} · ${out.size} trouvées`;
  }
  if (dry) return [...out.values()];
  // on ne remplace jamais une fiche existante : on complète seulement
  const n = await importDirectory([...out.values()]);
  if (btn) btn.textContent = `${n} entreprises ajoutées ou complétées`;
  toast(`${n} entreprises potentielles ajoutées ou complétées.`, 5000);
}
let dirUnsub = null;
function listenDirectory() {
  if (dirUnsub) return;
  dirUnsub = FB.onSnapshot(FB.collection(FB.db, "directory"), (q) => {
    S.dir = q.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (S.view === "search") drawDir();
  }, () => {});
}
function domainsFromNaf(naf = "", text = "") {
  const n = String(naf).replace(/\s/g, ""); const t = norm(text); const d = new Set();
  if (/^62|^63\.1|^58\.2|^95\.11|^47\.41|^46\.51/.test(n) || /informat|logiciel|numeri|web|developpe/.test(t)) d.add("Informatique");
  if (/^61|^95\.12|^47\.42|^80\.2/.test(n) || /reseau|telecom|fibre|telephon|securite|alarme|video ?surveil/.test(t)) d.add("Réseaux");
  if (/^26|^27\.1|^33\.1[34]|^95\.2/.test(n) || /electroni|carte|embarque|automatis/.test(t)) d.add("Électronique");
  if (/^59|^60|^90\.0/.test(n) || /audiovis|son |video|spectacle|image|cinema|theatre/.test(t)) d.add("Audiovisuel");
  if (/^43\.21|^27\.[1-9]|^35/.test(n) || /electricit|electrotech|energie/.test(t)) d.add("Électrotechnique");
  if (/^2[0-9]|^3[0-3]|^28/.test(n) || /industri|usine|mecani|fabrica/.test(t)) d.add("Industrie");
  return d.size ? [...d] : ["Autre"];
}
function dirKey(x) { return x.siret ? "s" + String(x.siret).replace(/\D/g, "") : "n" + norm(x.name).replace(/[^a-z0-9]/g, "").slice(0, 40) + (x.cp || ""); }
function phoneOf(s) { const m = String(s || "").match(/(?:\+33\s?|0)[1-9](?:[\s.-]?\d{2}){4}/); return m ? m[0].replace(/[\s.-]/g, "").replace(/^\+33/, "0").replace(/(\d{2})(?=\d)/g, "$1 ").trim() : ""; }
function mailOf(s) { const m = String(s || "").match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/); return m ? m[0].toLowerCase() : ""; }

function parseEcoleDirecte(items) {
  return items.map((e) => ({
    source: "ed", name: e.libelle && e.libelle === e.libelle.toUpperCase() ? title(e.libelle) : e.libelle || "", siret: String(e.siret || "").replace(/\D/g, ""), address: title([e.adresse1, e.adresse2, e.adresse3].filter(Boolean).join(" ")),
    cp: String(e.cp || ""), city: title(e.ville || ""), phone: phoneOf(e.telephone) || (e.telephone || ""), email: mailOf(e.email), naf: e.nafCode || "", nafLabel: e.nafLibelle || "", sector: e.secteurActivite || "",
    domains: domainsFromNaf(e.nafCode, [e.nafLibelle, e.secteurActivite, e.libelle].join(" ")),
    tutors: (e.intervenantEntreprise || []).map((t) => ({ name: title([t.prenom, t.nom].filter(Boolean).join(" ")), role: t["fonction,"] || t.fonction || "", phone: phoneOf(t.tel) || (t.tel || ""), email: mailOf(t.mail) })).filter((t) => t.name || t.email || t.phone),
    history: (e.historiqueStage || []).map((h) => ({ who: "", classe: h.classe || "", label: h.intitule || "", from: (h.debutStage || "").slice(0, 10), to: (h.finStage || "").slice(0, 10), source: "ed" })),
  }));
}
function parseSkills(items) {
  const cat = { "Informatique": "Informatique", "Réseaux & télécoms": "Réseaux", "Électronique": "Électronique", "Audiovisuel": "Audiovisuel", "Électrotechnique": "Électrotechnique", "Énergie": "Électrotechnique", "Industrie": "Industrie", "Tertiaire": "Autre" };
  return items.map((c) => ({
    source: "skills", name: c.name && c.name === c.name.toUpperCase() ? title(c.name) : c.name || "", siret: "", address: c.address || "", cp: c.zip_code || "", city: title(c.city || ""), phone: phoneOf(c.phone) || c.phone || "", email: "",
    lat: c.lat ?? null, lng: c.lng ?? null, sector: (c.specialty_labels || []).join(", "), domains: [cat[c.specialty_category] || (c.is_audiovisuel ? "Audiovisuel" : "Autre")],
    tutors: (c.tutors || []).map((t) => ({ name: t.name || [t.first_name, t.last_name].filter(Boolean).join(" "), role: t.function || "", phone: phoneOf(t.phone) || t.phone || "", email: mailOf(t.email) })),
    history: c.history_count ? [{ who: "", classe: "", label: `${c.history_count} stage(s) enregistré(s) sur SkillsCIEL`, source: "skills" }] : [],
    rating: c.rating_summary || null,
  }));
}
function parseExcelRows(rows, sheetName = "") {
  const hi = rows.findIndex((r) => r.some((c) => /nom de l.?entreprise/i.test(String(c))));
  if (hi < 0) return [];
  const top = rows.slice(0, hi).flat().map(String).find((c) => /pfmp/i.test(c)) || sheetName;
  const pm = top.match(/PFMP\s*[A-Z0-9]+/i); const dm = top.match(/du\s+\d.*?\d{4}/i);
  const period = [pm ? pm[0].toUpperCase().replace(/\s+/, " ") : sheetName, dm ? dm[0].replace(/\s*-\s*CIEL.*$/i, "").replace(/\s+/g, " ").trim() : ""].filter(Boolean).join(" · ");
  const H = rows[hi].map((c) => norm(c));
  const col = (re, not) => H.findIndex((h) => re.test(h) && (!not || !not.test(h)));
  const iNom = H.findIndex((h) => h === "nom"), iPre = col(/prenom/), iEnt = col(/nom de l.?entreprise/);
  const after = (re) => { const i = H.findIndex((h, k) => k > iEnt && re.test(h)); return i; };
  const iAdr = after(/adresse|lieu|ville/), iTut = after(/nom (du )?contact|tuteur|responsable|maitre|referent entreprise/), iCon = after(/tel|mail|coordonnee/);
  const out = [];
  rows.slice(hi + 1).forEach((r) => {
    const name = String(r[iEnt] || "").replace(/\s+/g, " ").trim(); if (!name || name.length < 2 || /^(x|-|\/|aucun|néant|neant)$/i.test(name)) return;
    const rest = r.slice(iEnt + 1).map(String); const adr = String(iAdr >= 0 ? r[iAdr] : rest[0] || "").replace(/\s+/g, " ").trim();
    const cpm = adr.match(/\b(\d{5})\b\s*[—–-]?\s*([A-Za-zÀ-ÿ' -]{2,})?/);
    const who = [r[iPre], iNom >= 0 ? r[iNom] : ""].map((x) => String(x || "").trim()).filter(Boolean).join(" ");
    const tutName = String(iTut >= 0 ? r[iTut] : "").replace(/\s+/g, " ").trim();
    const conTxt = iCon >= 0 ? String(r[iCon]) : rest.join(" ");
    out.push({ source: "excel", name, siret: "", address: adr.replace(/\s*[—–-]?\s*\d{5}.*$/, "").trim() || adr, cp: cpm ? cpm[1] : "", city: cpm && cpm[2] ? title(cpm[2].trim()) : "", phone: "", email: "",
      domains: domainsFromNaf("", name), tutors: tutName || mailOf(conTxt) || phoneOf(conTxt) ? [{ name: tutName, role: "Tuteur", phone: phoneOf(conTxt), email: mailOf(conTxt) }] : [],
      history: who ? [{ who: title(who), classe: "CIEL promo 2028", label: period, source: "excel" }] : [] });
  });
  return out;
}
function parseExcel(text) {
  if (/^UEsDB/.test(text)) {
    const wb = XLSX.read(text.replace(/\s/g, ""), { type: "base64", cellStyles: false, cellFormula: false, sheetStubs: false });
    return wb.SheetNames.flatMap((n) => { const ws = wb.Sheets[n]; if (!ws["!ref"]) return []; const r = XLSX.utils.decode_range(ws["!ref"]); r.e.r = Math.min(r.e.r, 400); r.e.c = Math.min(r.e.c, 40); return parseExcelRows(XLSX.utils.sheet_to_json(ws, { header: 1, defval: "", raw: false, range: r }), n); });
  }
  const wb = XLSX.read(text, { type: "string", raw: true, FS: "\t" });
  const out = parseExcelRows(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "", raw: false }));
  if (!out.length) throw new Error("Colonne « Nom de l'entreprise » introuvable.");
  return out;
}
window.__sfParse = { parseExcel, parseEcoleDirecte, parseSkills, scanSirene: (...a) => scanSirene(...a), importDirectory: (x) => importDirectory(x) };
function mergeInto(base, x) {
  const m = { ...base };
  ["name", "siret", "address", "cp", "city", "phone", "email", "website", "naf", "nafLabel", "sector", "staff"].forEach((k) => { if (!m[k] && x[k]) m[k] = x[k]; });
  if ((m.lat == null || m.lat === "") && x.lat != null) { m.lat = x.lat; m.lng = x.lng; }
  m.domains = [...new Set([...(m.domains || []).filter((d) => d !== "Autre"), ...(x.domains || []).filter((d) => d !== "Autre")])]; if (!m.domains.length) m.domains = ["Autre"];
  const tk = (t) => mailOf(t.email) || norm(t.name);
  const tut = [...(m.tutors || [])]; (x.tutors || []).forEach((t) => { const k = tk(t); const i = tut.findIndex((u) => k && tk(u) === k); if (i < 0) tut.push(t); else tut[i] = { ...t, ...Object.fromEntries(Object.entries(tut[i]).filter(([, v]) => v)) }; });
  m.tutors = tut;
  const hk = (h) => norm(h.who + h.classe + h.label + (h.from || ""));
  const hist = [...(m.history || [])]; (x.history || []).forEach((h) => { if (!hist.some((g) => hk(g) === hk(h))) hist.push(h); }); m.history = hist;
  m.sources = [...new Set([...(m.sources || []), x.source].filter(Boolean))];
  if (x.rating && !m.rating) m.rating = x.rating;
  return m;
}
async function importDirectory(items) {
  const cur = new Map(S.dir.map((d) => [d.id, { ...d }]));
  const byName = new Map(); S.dir.forEach((d) => { const n = norm(d.name).replace(/[^a-z0-9]/g, ""); if (!byName.has(n)) byName.set(n, []); byName.get(n).push(d.id); });
  const touched = new Set();
  for (const x of items) {
    if (!x.name) continue;
    let id = x.siret && cur.has(dirKey(x)) ? dirKey(x) : null;
    if (!id) { const n = norm(x.name).replace(/[^a-z0-9]/g, ""); const c = (byName.get(n) || []).map((k) => cur.get(k)); const best = c.find((d) => (x.cp && d.cp === x.cp) || (x.city && norm(d.city) === norm(x.city))) || (c.length === 1 ? c[0] : null); if (best) id = best.id; }
    if (!id) { id = dirKey(x); const n = norm(x.name).replace(/[^a-z0-9]/g, ""); if (!byName.has(n)) byName.set(n, []); byName.get(n).push(id); }
    const merged = mergeInto(cur.get(id) || { id, createdAt: nowISO() }, x); merged.updatedAt = nowISO(); cur.set(id, merged); touched.add(id);
  }
  const ids = [...touched];
  for (let i = 0; i < ids.length; i += 400) {
    const b = FB.writeBatch(FB.db);
    ids.slice(i, i + 400).forEach((id) => { const d = { ...cur.get(id) }; delete d.id; b.set(FB.doc(FB.db, "directory", id), d); });
    await b.commit();
  }
  logAdmin("Répertoire", `${ids.length} fiches importées ou complétées`);
  geocodeDirectory(ids.map((id) => cur.get(id)).filter((d) => d.lat == null && (d.address || d.city)));
  return ids.length;
}
async function geocodeDirectory(list) {
  for (const d of list) {
    try {
      const q = [d.address, d.cp, d.city].filter(Boolean).join(" ");
      const j = await fetch(`https://api-adresse.data.gouv.fr/search/?limit=1&q=${encodeURIComponent(q)}`).then((r) => r.json());
      const f = j.features && j.features[0];
      if (f && f.properties.score > 0.4) await FB.updateDoc(FB.doc(FB.db, "directory", d.id), { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], city: d.city || title(f.properties.city || ""), cp: d.cp || f.properties.postcode || "" });
    } catch {}
    await new Promise((r) => setTimeout(r, 120));
  }
}

function confirmSoft(btn) { if (btn.dataset.ok) return true; btn.dataset.ok = 1; btn.textContent = "Cliquer encore pour lancer (2 à 5 min)"; return false; }
function rSearch() {
  const el = $("#view"); const f = S.df;
  el.innerHTML = `<div class="page">
    <div class="hero"><div><p class="kicker">Entreprises sûres</p><h1 class="title">Répertoire</h1><p class="soft">Les entreprises qui ont déjà accueilli des élèves, et celles qui pourraient en prendre dans les domaines de CIEL. Sources : École Directe, SkillsCIEL, l'Excel de la classe et l'annuaire officiel des entreprises.</p></div>
      ${isAdmin() ? `<div class="row-btns"><button class="btn" id="d-sirene">${ic("search")}Ajouter des entreprises potentielles</button><button class="btn" id="d-web">${ic("globe")}Compléter les sites web</button><button class="btn" id="d-import">${ic("upload")}Importer des données</button></div>` : ""}</div>
    <div class="card search-form dir-form">
      <label>Rechercher<input id="d-q" placeholder="Nom, ville, activité, tuteur…" value="${esc(f.q)}"></label>
      <label>Domaine<select id="d-dom"><option value="all">Tous les domaines</option>${DIR_DOMAINS.map((d) => `<option ${f.dom === d ? "selected" : ""}>${d}</option>`).join("")}</select></label>
      <label>Autour de<div class="inline"><input id="d-place" placeholder="Ville" value="${esc(f.place)}"><button class="icon-btn" id="d-go" title="Trier par distance">${ic("locate")}</button></div></label>
      <label>Rayon<select id="d-rad">${[10, 20, 30, 50, 80, 0].map((k) => `<option value="${k}" ${f.radius === k ? "selected" : ""}>${k ? k + " km" : "Partout"}</option>`).join("")}</select></label>
      <label>Type<select id="d-kind"><option value="all">Toutes</option>${Object.entries(KIND).map(([k, [l]]) => `<option value="${k}" ${f.kind === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="check-line"><input type="checkbox" id="d-contact" ${f.contact ? "checked" : ""}> Seulement celles avec un e-mail ou un téléphone</label>
    </div>
    <div id="d-res"></div></div>`;
  const upd = () => { f.q = $("#d-q").value; f.dom = $("#d-dom").value; f.radius = +$("#d-rad").value; f.kind = $("#d-kind").value; f.contact = $("#d-contact").checked; drawDir(); };
  $("#d-q").oninput = upd; $("#d-dom").onchange = upd; $("#d-rad").onchange = upd; $("#d-kind").onchange = upd; $("#d-contact").onchange = upd;
  const near = async () => { const t = $("#d-place").value.trim(); f.place = t; if (!t) { f.center = null; return drawDir(); } const g = await geocode(t).catch(() => null); if (!g) return toast("Lieu introuvable."); f.center = g; drawDir(); };
  $("#d-go").onclick = near; $("#d-place").onkeydown = (e) => { if (e.key === "Enter") near(); };
  $("#d-import") && ($("#d-import").onclick = importModal);
  $("#d-sirene") && ($("#d-sirene").onclick = (e) => { if (!confirmSoft(e.currentTarget)) return; e.currentTarget.disabled = true; scanSirene(e.currentTarget).catch(() => toast("Recherche interrompue.")).finally(() => { const b = $("#d-sirene"); if (b) b.disabled = false; }); });
  $("#d-web") && ($("#d-web").onclick = (e) => { e.currentTarget.disabled = true; enrichWebsites(e.currentTarget).finally(() => { const b = $("#d-web"); if (b) b.disabled = false; }); });
  drawDir();
}
function cielHist(d) { return (d.history || []).filter((h) => h.source === "excel" || h.source === "skills" || /ciel|sn/i.test(h.classe || "")); }
function drawDir() {
  const box = $("#d-res"); if (!box) return; const f = S.df; const q = norm(f.q);
  if (!S.dir.length) { box.innerHTML = `<p class="empty">Le répertoire est vide pour le moment.${isAdmin() ? " Utilise « Importer des données »." : ""}</p>`; return; }
  let list = S.dir.map((d) => ({ d, dist: f.center && d.lat != null ? km(f.center, { lat: +d.lat, lng: +d.lng }) : null }))
    .filter(({ d, dist }) => (!q || norm([d.name, d.city, d.sector, d.nafLabel, (d.tutors || []).map((t) => t.name).join(" ")].join(" ")).includes(q)) &&
      (f.dom === "all" || (d.domains || []).includes(f.dom)) && (!f.kind || f.kind === "all" || dirKind(d) === f.kind) && (!f.contact || d.email || d.phone || (d.tutors || []).some((t) => t.email || t.phone)) &&
      (!f.center || !f.radius || (dist != null && dist <= f.radius)));
  list.sort((a, b) => (a.dist ?? 1e9) - (b.dist ?? 1e9) || cielHist(b.d).length - cielHist(a.d).length || a.d.name.localeCompare(b.d.name, "fr"));
  const have = new Set(comps(true).map((c) => c.dirId).filter(Boolean));
  const shown = list.slice(0, f.limit);
  box.innerHTML = `<div class="list-h" style="padding:16px 4px 8px"><span><b>${list.length}</b> entreprises</span><span>${S.dir.length} dans le répertoire</span></div>
    <div class="results">${shown.map(({ d, dist }) => { const h = cielHist(d); const t = (d.tutors || [])[0]; return `<div class="card result dir-card" data-dir="${d.id}">
      <div class="row-main"><h4>${esc(d.name)}${h.length ? ` <span class="chip accent">${ic("users")} ${h.length} stage${h.length > 1 ? "s" : ""} CIEL</span>` : dirKind(d) === "potential" ? ` <span class="chip pot">Aucun stagiaire connu</span>` : ""}</h4>
        <div class="small soft">${esc([d.nafLabel || d.sector, d.staff].filter(Boolean).join(" · "))}</div>
        <div class="small">${ic("pin")} ${esc([d.address, d.cp, d.city].filter(Boolean).join(" ") || "Adresse à compléter")}${dist != null ? ` · <b>${dist.toFixed(1)} km</b>` : ""}</div>
        <div class="small contacts">${d.website ? `<a href="${esc(d.website)}" target="_blank" rel="noopener" class="weblink">${ic("globe")} ${esc(d.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""))}</a> ` : ""}${d.phone ? `${ic("phone")} ${esc(d.phone)} ` : ""}${d.email ? `${ic("mail")} ${esc(d.email)} ` : ""}${t ? `${ic("user")} ${esc(t.name)}${(d.tutors || []).length > 1 ? " +" + ((d.tutors || []).length - 1) : ""}` : ""}</div>
        <div class="chips">${(d.domains || []).map((x) => `<span class="chip">${esc(x)}</span>`).join("")}${(d.sources || []).map((s) => `<span class="chip src">${SRC_LABEL[s] || s}</span>`).join("")}</div></div>
      <div class="row-btns">${have.has(d.id) ? `<span class="chip accent">${ic("check")} Dans ton tableau</span>` : canEdit() && board() ? `<button class="btn small primary" data-dadd="${d.id}">${ic("plus")}Ajouter</button>` : ""}</div></div>`; }).join("")}</div>
    ${list.length > f.limit ? `<div class="row-btns center" style="margin:16px 0"><button class="btn small" id="d-more">Voir plus (${list.length - f.limit} restantes)</button></div>` : ""}`;
  $$(".dir-card", box).forEach((c) => (c.onclick = (e) => { if (e.target.closest("button")) return; dirModal(S.dir.find((d) => d.id === c.dataset.dir)); }));
  $$("[data-dadd]", box).forEach((b) => (b.onclick = () => addFromDir(S.dir.find((d) => d.id === b.dataset.dadd), b)));
  $("#d-more") && ($("#d-more").onclick = () => { f.limit += 60; drawDir(); });
  paintIcons(box);
}
const WEBMAIL = /^(gmail|googlemail|hotmail|outlook|live|yahoo|orange|wanadoo|free|sfr|laposte|icloud|me|aol|neuf|bbox|msn|gmx|protonmail|proton|club-internet|numericable|cegetel|ac-[a-z]+|education|lilo|tutanota|yopmail)\./i;
const POLES = [
  ["Audiovisuel", /audio|vid[eé]o|son\b|sonor|lumi[eè]re|[eé]clairag|r[eé]gi(e|sseur)|spectacle|sc[eè]ne|plateau|image|cam[eé]ra|montage|broadcast|multim[eé]dia|stream/i],
  ["Informatique", /informati|\bit\b|\bdsi\b|syst[eè]me|d[eé]velopp|logiciel|support|helpdesk|hotline|digital|num[eé]rique|data|web/i],
  ["Réseaux", /r[eé]seau|t[eé]l[eé]com|infra|fibre|c[aâ]blage|s[eé]curit[eé]|cyber|vid[eé]osurveil|wifi/i],
  ["Électronique", /[eé]lectroni|[eé]lectri|automat|maintenance|bureau d.?[eé]tude|test|essai|production|m[eé]thode|industriali/i],
  ["RH / stages", /\brh\b|ressources humaines|recrut|stage|alternan|formation|carri[eè]re|emploi|personnel/i],
  ["Direction", /direct|g[eé]rant|pdg|\bceo\b|pr[eé]sident|fondat|associ[eé]|chef d.?entreprise|patron/i],
];
function poleOf(t) {
  const txt = [t.role, t.pole, (t.email || "").split("@")[0].replace(/[._-]/g, " ")].join(" ");
  if (t.pole) return t.pole;
  for (const [p, re] of POLES) if (re.test(txt)) return p;
  return "Autre";
}
function dirModal(d) {
  const h = d.history || []; const tutors = d.tutors || [];
  const groups = {}; tutors.forEach((t, i) => { const p = poleOf(t); (groups[p] = groups[p] || []).push({ t, i }); });
  const poleNames = [...POLES.map((x) => x[0]), "Autre"].filter((p) => groups[p]);
  const tutorHtml = (t) => `<div class="tutor"><div><b>${esc(t.name || "Contact")}</b>${t.role && t.role !== "Tuteur" ? ` <span class="role">${esc(t.role)}</span>` : ""}${t.roleSource ? ` <span class="faint small">· ${esc(t.roleSource)}</span>` : ""}</div><div class="small">${t.phone ? `<a href="tel:${esc(t.phone.replace(/\s/g, ""))}">${ic("phone")} ${esc(t.phone)}</a>` : ""}${t.phone && t.email ? " · " : ""}${t.email ? `<a href="mailto:${esc(t.email)}">${ic("mail")} ${esc(t.email)}</a>` : ""}</div></div>`;
  const web = d.website ? `<a class="btn small primary" href="${esc(d.website)}" target="_blank" rel="noopener">${ic("globe")}Site web</a>` : "";
  const off = d.siret ? `<a class="btn small" href="https://annuaire-entreprises.data.gouv.fr/etablissement/${esc(d.siret)}" target="_blank" rel="noopener">${ic("building")}Fiche officielle</a>` : `<a class="btn small" href="https://annuaire-entreprises.data.gouv.fr/rechercher?terme=${encodeURIComponent(d.name + " " + (d.cp || d.city || ""))}" target="_blank" rel="noopener">${ic("building")}Fiche officielle</a>`;
  openModal(d.name, null, `
    <div class="full">${(d.domains || []).map((x) => `<span class="chip accent">${esc(x)}</span> `).join("")}${(d.sources || []).map((s) => `<span class="chip src">${SRC_LABEL[s] || s}</span> `).join("")}</div>
    <div class="full row-btns">${web}${off}${d.phone ? `<a class="btn small" href="tel:${esc(d.phone.replace(/\s/g, ""))}">${ic("phone")}${esc(d.phone)}</a>` : ""}${d.email ? `<a class="btn small" href="mailto:${esc(d.email)}">${ic("mail")}${esc(d.email)}</a>` : ""}</div>
    ${d.website ? `<p class="full small faint" style="margin-top:-6px">${d.websiteSure ? ic("check") + " Site vérifié" : "Site trouvé"} ${d.websiteSource === "email" ? "à partir de l'adresse e-mail de l'entreprise" : d.websiteSource === "web" ? "par recherche sur Internet" : ""}${d.websiteSure ? "" : " · à confirmer"}</p>` : `<p class="full small faint" style="margin-top:-6px">Site web pas encore trouvé.</p>`}
    <div class="full info">${ic("pin")}<div><div class="k">Adresse</div><div class="v">${esc([d.address, d.cp, d.city].filter(Boolean).join(" ") || "À compléter")}</div><div class="small faint">${esc([d.nafLabel, d.sector].filter(Boolean).join(" · "))}${d.siret ? " · SIRET " + esc(d.siret) : ""}</div></div></div>
    ${d.about ? `<div class="full info">${ic("brief")}<div><div class="k">Ce qu'elle fait</div><div class="v">${esc(d.about)}</div></div></div>` : ""}
    <div class="full"><p class="section-t">Qui contacter ? (${tutors.length} contact${tutors.length > 1 ? "s" : ""})</p>
      ${poleNames.length > 1 ? `<div class="pole-tabs">${poleNames.map((p, k) => `<button type="button" data-pole="${esc(p)}" class="${k === 0 ? "on" : ""}">${esc(p)} <em>${groups[p].length}</em></button>`).join("")}<button type="button" data-pole="*">Tous</button></div>` : ""}
      <div id="dm-tutors">${tutors.length ? "" : `<p class="soft small">Aucun contact connu.</p>`}</div>
      <p class="small faint">Le pôle (audiovisuel, informatique…) est déduit de la fonction ou de l'adresse e-mail quand elle l'indique. « Autre » = fonction inconnue : demande à l'accueil de l'entreprise.</p></div>
    <div class="full"><p class="section-t">Élèves déjà passés (${h.length})</p>${h.map((x) => `<div class="small hist">${ic("users")} ${x.who ? `<b>${esc(x.who)}</b> · ` : ""}${esc(x.classe ? x.classe + " · " : "")}${esc(x.label || "")}${x.from ? ` (${fmtDate(x.from)} → ${fmtDate(x.to)})` : ""} <span class="faint">· ${SRC_LABEL[x.source] || ""}</span></div>`).join("") || `<p class="soft small">Aucun élève connu dans cette entreprise pour l'instant. C'est une entreprise potentielle : son activité correspond à CIEL, mais il faut la contacter pour savoir si elle prend des stagiaires.</p>`}</div>
    ${canEdit() && board() ? `<div class="full row-btns"><button type="button" class="btn primary" id="dm-add">${ic("plus")}Ajouter à mon tableau</button>${isAdmin() ? `<button type="button" class="btn" id="dm-edit">${ic("edit")}Modifier</button>` : ""}</div>` : ""}`, null, (close) => {
    const show = (p) => { $("#dm-tutors").innerHTML = (p === "*" ? tutors : (groups[p] || []).map((x) => x.t)).map(tutorHtml).join(""); paintIcons($("#dm-tutors")); $$("[data-pole]").forEach((b) => b.classList.toggle("on", b.dataset.pole === p)); };
    if (tutors.length) show(poleNames[0] || "*");
    $$("[data-pole]").forEach((b) => (b.onclick = () => show(b.dataset.pole)));
    $("#dm-add") && ($("#dm-add").onclick = async () => { await addFromDir(d); close(); });
    $("#dm-edit") && ($("#dm-edit").onclick = () => { close(); dirEdit(d); });
  });
}
function dirEdit(d) {
  const tutors = (d.tutors || []).map((t) => ({ ...t }));
  openModal("Modifier la fiche du répertoire", "Enregistrer", `
    <label class="full">Nom<input id="de-name" value="${esc(d.name)}"></label>
    <label>Téléphone<input id="de-phone" value="${esc(d.phone || "")}"></label><label>E-mail<input id="de-email" value="${esc(d.email || "")}"></label>
    <label class="full">Site web<input id="de-web" value="${esc(d.website || "")}" placeholder="https://"></label>
    <label class="full">Ce qu'elle fait<textarea id="de-about">${esc(d.about || "")}</textarea></label>
    <label class="full">Adresse<input id="de-addr" value="${esc(d.address || "")}"></label>
    <label>Code postal<input id="de-cp" value="${esc(d.cp || "")}"></label><label>Ville<input id="de-city" value="${esc(d.city || "")}"></label>
    <div class="full"><span class="lbl">Domaines</span><div class="checks">${DIR_DOMAINS.map((x) => `<label><input type="checkbox" class="de-dom" value="${x}" ${(d.domains || []).includes(x) ? "checked" : ""}>${x}</label>`).join("")}</div></div>
    <div class="full"><span class="lbl">Contacts : fonction et pôle</span>${tutors.map((t, i) => `<div class="de-tut"><b>${esc(t.name || t.email || "Contact")}</b><input data-trole="${i}" value="${esc(t.role && t.role !== "Tuteur" ? t.role : "")}" placeholder="Fonction (ex. régisseur son)"><select data-tpole="${i}"><option value="">Pôle auto (${esc(poleOf({ ...t, pole: "" }))})</option>${[...POLES.map((x) => x[0]), "Autre"].map((p) => `<option ${t.pole === p ? "selected" : ""}>${p}</option>`).join("")}</select></div>`).join("") || `<p class="soft small">Aucun contact.</p>`}</div>
    <div class="full"><button type="button" class="btn small danger" id="de-del">${ic("trash")}Retirer du répertoire</button></div>`, async () => {
    let web = $("#de-web").value.trim(); if (web && !/^https?:\/\//i.test(web)) web = "https://" + web;
    $$("[data-trole]").forEach((i) => { const t = tutors[+i.dataset.trole]; const v = i.value.trim(); if (v !== (t.role && t.role !== "Tuteur" ? t.role : "")) { t.role = v; t.roleSource = v ? "ajouté par l'admin" : ""; } });
    $$("[data-tpole]").forEach((s) => { tutors[+s.dataset.tpole].pole = s.value; });
    await FB.updateDoc(FB.doc(FB.db, "directory", d.id), { name: $("#de-name").value.trim(), phone: $("#de-phone").value.trim(), email: $("#de-email").value.trim(), website: web, websiteSource: web !== (d.website || "") ? "manuel" : d.websiteSource || "", websiteSure: web ? (web === d.website ? !!d.websiteSure : true) : false, about: $("#de-about").value.trim(), address: $("#de-addr").value.trim(), cp: $("#de-cp").value.trim(), city: $("#de-city").value.trim(), domains: $$(".de-dom:checked").map((i) => i.value), tutors, updatedAt: nowISO() });
    toast("Fiche du répertoire modifiée.");
  }, () => { $("#de-del").onclick = async () => { if (!confirm(`Retirer « ${d.name} » du répertoire ?`)) return; await FB.deleteDoc(FB.doc(FB.db, "directory", d.id)); $("#modal").classList.add("hidden"); toast("Fiche retirée."); }; });
}
// Recherche automatique des sites web à partir des adresses e-mail des entreprises (admin).
function webDomains(d) {
  const toks = norm(d.name).split(/[^a-z0-9]+/).filter((x) => x.length >= 4 && !["societe", "groupe", "france", "ouest", "entreprise", "services"].includes(x));
  const doms = [...new Set([d.email, ...(d.tutors || []).map((t) => t.email)].filter(Boolean).map((e) => e.split("@")[1]).filter((x) => x && !WEBMAIL.test(x)))];
  return doms.map((dom) => ({ dom, match: toks.some((t) => dom.replace(/[^a-z0-9]/g, "").includes(t)) })).sort((a, b) => b.match - a.match);
}
function probe(url) {
  return Promise.race([fetch(url, { mode: "no-cors", cache: "no-store", redirect: "follow" }).then(() => true).catch(() => false), new Promise((r) => setTimeout(() => r(false), 8000))]);
}
async function enrichWebsites(btn) {
  const todo = S.dir.filter((d) => !d.website && webDomains(d).length);
  let done = 0, found = 0;
  const work = async (d) => {
    for (const { dom, match } of webDomains(d)) {
      let url = null;
      for (const u of [`https://www.${dom}`, `https://${dom}`]) if (await probe(u)) { url = u; break; }
      if (url) { found++; await FB.updateDoc(FB.doc(FB.db, "directory", d.id), { website: url, websiteSource: "email", websiteSure: match, websiteCheckedAt: nowISO() }).catch(() => {}); break; }
    }
    done++; if (btn) btn.textContent = `Sites web : ${done}/${todo.length} (${found} trouvés)`;
  };
  const queue = [...todo];
  await Promise.all(Array.from({ length: 6 }, async () => { while (queue.length) await work(queue.shift()); }));
  logAdmin("Répertoire", `${found} sites web trouvés à partir des e-mails`);
  toast(`${found} sites web ajoutés sur ${todo.length} entreprises testées.`, 5000);
  if (btn) btn.textContent = "Compléter les sites web";
  return { tested: todo.length, found };
}
window.__sfEnrich = enrichWebsites;
async function addFromDir(d, btn) {
  if (!board()) return toast("Crée d'abord un tableau.");
  if (btn) btn.disabled = true;
  const t = (d.tutors || []).find((x) => x.email || x.phone) || (d.tutors || [])[0] || {};
  const c = { id: uid(), ownerId: S.owner, workspaceId: S.board, dirId: d.id, name: d.name, siret: d.siret || "", domains: (d.domains || []).filter((x) => DOMAINS.includes(x)).length ? d.domains.filter((x) => DOMAINS.includes(x)) : ["Informatique"],
    subdomain: d.nafLabel || d.sector || "", detailedActivity: (d.tutors || []).length > 1 ? "Autres contacts : " + d.tutors.slice(1).map((x) => [x.name, x.email, x.phone].filter(Boolean).join(" ")).join(" ; ") : "",
    contact: t.name || "", email: t.email || d.email || "", phone: t.phone || d.phone || "", website: d.website || "", address: d.address || "", city: d.city || "", latitude: d.lat ?? null, longitude: d.lng ?? null,
    priority: "normal", favorite: false, contactStatus: "not_contacted", followUpCount: 0, notes: "", sourceNote: "Répertoire (" + (d.sources || []).map((s) => SRC_LABEL[s]).join(", ") + ")", createdAt: nowISO(), deletedAt: "", deletedBy: "" };
  await saveCompany(c, "create", "Ajoutée depuis le répertoire"); toast(`${d.name} ajoutée à ton tableau.`); drawDir();
}
function importModal() {
  openModal("Importer dans le répertoire", "Importer", `
    <label class="full">Source<select id="im-src"><option value="auto">Détection automatique</option><option value="ed">École Directe (JSON)</option><option value="skills">SkillsCIEL (JSON)</option><option value="excel">Excel (fichier encodé ou cellules copiées)</option></select></label>
    <label class="full">Colle les données ici<textarea id="im-txt" style="min-height:220px" placeholder="Colle ici (Ctrl+V)"></textarea></label>
    <p class="full small faint" id="im-info">Les fiches sont fusionnées : une même entreprise n'est jamais en double. Les contacts et l'historique s'ajoutent.</p>`, async () => {
    const txt = $("#im-txt").value.trim(); if (!txt) { toast("Rien à importer."); return false; }
    let src = $("#im-src").value, items = [];
    try {
      if (src === "auto") src = txt.startsWith("{") || txt.startsWith("[") ? (JSON.parse(txt).source || "ed") : "excel";
      if (/^UEsDB/.test(txt)) src = "excel";
      if (src === "excel") items = parseExcel(txt);
      else { const j = JSON.parse(txt); const arr = Array.isArray(j) ? j : j.items || j.data || j.companies || []; items = src === "skills" || j.source === "skills" ? parseSkills(arr) : parseEcoleDirecte(arr); }
    } catch (e) { toast("Lecture impossible : " + e.message, 4500); return false; }
    $("#im-info").textContent = `Import de ${items.length} lignes…`;
    const n = await importDirectory(items);
    toast(`${n} fiches ajoutées ou complétées dans le répertoire.`, 4500);
  });
}

/* ================= Carte ================= */
function pinIcon(color, glyph = "building", small = false, selected = false) {
  const s = small ? 30 : 40;
  const html = `<div class="pin ${small ? "pin-s" : ""} ${selected ? "pin-sel" : ""}" style="--pc:${color}"><svg viewBox="0 0 40 52" width="${s}" height="${s * 1.3}"><defs><linearGradient id="g${color.replace(/\W/g, "")}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#000" stop-opacity=".15"/></linearGradient></defs>
    <path d="M20 51c-1.2 0-1.9-.7-2.6-1.8C12 40.7 2 30.4 2 19.5 2 9.3 10.1 1.5 20 1.5S38 9.3 38 19.5C38 30.4 28 40.7 22.6 49.2c-.7 1.1-1.4 1.8-2.6 1.8z" fill="${color}" stroke="#fff" stroke-width="2.5"/>
    <path d="M20 51c-1.2 0-1.9-.7-2.6-1.8C12 40.7 2 30.4 2 19.5 2 9.3 10.1 1.5 20 1.5S38 9.3 38 19.5C38 30.4 28 40.7 22.6 49.2c-.7 1.1-1.4 1.8-2.6 1.8z" fill="url(#g${color.replace(/\W/g, "")})"/>
    <circle cx="20" cy="19" r="11.5" fill="#fff" fill-opacity=".95"/></svg><i class="pin-glyph" style="color:${color}"><svg viewBox="0 0 24 24">${ICONS[glyph] || ""}</svg></i></div>`;
  return L.divIcon({ html, className: "pin-wrap", iconSize: [s, s * 1.3], iconAnchor: [s / 2, s * 1.3], tooltipAnchor: [0, -s * 1.1], popupAnchor: [0, -s * 1.1] });
}
const ST_GLYPH = { not_contacted: "building", waiting: "cal", follow_up: "bell", positive: "check", rejected: "close", found: "trophy", paused: "dots" };
function clusterIcon(cluster) {
  const n = cluster.getChildCount(); const sz = n < 10 ? 38 : n < 50 ? 46 : 56;
  return L.divIcon({ html: `<div class="cl" style="width:${sz}px;height:${sz}px"><span>${n}</span></div>`, className: "cl-wrap", iconSize: [sz, sz] });
}
function tileLayer() {
  const dark = (THEMES[+(localStorage.getItem("sf-theme") || 0)] || THEMES[0]).dark;
  setTimeout(() => $("#mapBox") && $("#mapBox").classList.toggle("dark-tiles", !!dark), 0);
  return L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>', maxZoom: 19 });
}
function rMap() {
  const el = $("#view"); const b = board(); if (!b) return noBoard(el);
  const list = comps().filter((c) => c.latitude && c.longitude);
  S.mapKinds = S.mapKinds || new Set(["ciel"]); S.mapDom = S.mapDom || "all";
  if (!S.map) {
    el.innerHTML = `<div class="map-page"><div class="map-wrap"><div id="mapBox"></div>
      <div class="map-panel card"><div class="w-h">${ic("map")}<span>${esc(b.name)}</span></div>
        <div class="legend">${STATUS.map(([k, l, c]) => `<span><i class="ldot" style="background:${c}"></i>${l}</span>`).join("")}</div>
        <p class="section-t" style="margin:10px 0 4px">Répertoire</p>
        ${Object.entries(KIND).map(([k, [l, c]]) => `<label class="check-line small"><input type="checkbox" class="mp-kind" value="${k}" ${S.mapKinds.has(k) ? "checked" : ""}><i class="ldot" style="background:${c}"></i>${l} (<span data-kc="${k}">0</span>)</label>`).join("")}
        <label class="small">Domaine<select id="mp-dom"><option value="all">Tous</option>${DIR_DOMAINS.map((d) => `<option ${S.mapDom === d ? "selected" : ""}>${d}</option>`).join("")}</select></label>
        <p class="small faint" id="mp-count"></p></div>
      <div id="mapCard" class="card map-card hidden"></div></div></div>`;
    S.map = L.map("mapBox", { zoomControl: false }).setView([46.87, -0.95], 10);
    L.control.zoom({ position: "bottomright" }).addTo(S.map);
    tileLayer().addTo(S.map);
    S.layer = L.markerClusterGroup ? L.markerClusterGroup({ iconCreateFunction: clusterIcon, showCoverageOnHover: false, maxClusterRadius: 45 }) : L.layerGroup();
    S.dirLayer = L.markerClusterGroup ? L.markerClusterGroup({ iconCreateFunction: (c) => { const n = c.getChildCount(); return L.divIcon({ html: `<div class="cl cl-dir"><span>${n}</span></div>`, className: "cl-wrap", iconSize: [36, 36] }); }, showCoverageOnHover: false, maxClusterRadius: 50 }) : L.layerGroup();
    S.map.addLayer(S.layer);
    S.map.addLayer(S.dirLayer);
    $$(".mp-kind").forEach((c) => (c.onchange = () => { c.checked ? S.mapKinds.add(c.value) : S.mapKinds.delete(c.value); rMap(); }));
    $("#mp-dom").onchange = (e) => { S.mapDom = e.target.value; rMap(); };
    S.map.on("click", () => $("#mapCard").classList.add("hidden"));
    if (list.length) S.map.fitBounds(L.latLngBounds(list.map((c) => [+c.latitude, +c.longitude])).pad(0.3), { maxZoom: 13 });
  }
  S.layer.clearLayers(); S.dirLayer.clearLayers();
  list.forEach((c) => {
    const k = stKey(c);
    L.marker([+c.latitude, +c.longitude], { icon: pinIcon(ST[k].color, ST_GLYPH[k]), riseOnHover: true }).addTo(S.layer)
      .bindTooltip(`<b>${esc(c.name)}</b><br>${ST[k].label}`, { direction: "top", className: "pin-tip" })
      .on("click", () => { const box = $("#mapCard"); box.classList.remove("hidden"); box.innerHTML = companyCard(c, true); bindCard(box, c, () => box.classList.add("hidden")); });
  });
  const have = new Set(list.map((c) => c.dirId).filter(Boolean));
  const kc = { ciel: 0, known: 0, potential: 0 };
  (S.dir || []).filter((d) => d.lat != null && !have.has(d.id) && (S.mapDom === "all" || (d.domains || []).includes(S.mapDom))).forEach((d) => {
    const k = dirKind(d); kc[k]++; if (!S.mapKinds.has(k)) return;
    L.marker([+d.lat, +d.lng], { icon: pinIcon(KIND[k][1], k === "potential" ? "search" : "book", true) }).addTo(S.dirLayer)
      .bindTooltip(`<b>${esc(d.name)}</b><br>${esc(d.nafLabel || d.sector || "")}<br>${k === "ciel" ? cielHist(d).length + " stage(s) CIEL" : KIND[k][0]}`, { direction: "top", className: "pin-tip" })
      .on("click", () => dirModal(d));
  });
  Object.entries(kc).forEach(([k, n]) => { const x = $(`[data-kc="${k}"]`); if (x) x.textContent = n; });
  $("#mp-count").textContent = `${list.length} entreprise(s) de ton tableau sur la carte${comps().length - list.length ? ` · ${comps().length - list.length} sans adresse` : ""}.`;
  setTimeout(() => S.map && S.map.invalidateSize(), 60);
}

/* ================= Relances ================= */
function rFollow() {
  const el = $("#view"); const b = board(); if (!b) return noBoard(el);
  const list = comps().filter((c) => ["waiting", "follow_up"].includes(stKey(c))).sort((a, c) => (a.followUpAt || "").localeCompare(c.followUpAt || ""));
  const late = list.filter((c) => stKey(c) === "follow_up"), soon = list.filter((c) => stKey(c) === "waiting");
  const row = (c) => { const d = c.followUpAt ? daysBetween(todayISO(), c.followUpAt) : null; return `<div class="task ${stKey(c) === "follow_up" ? "warn" : ""}"><div><b>${esc(c.name)}</b><div class="small soft">Contactée le ${fmtDate(c.lastActionAt)}${d === null ? "" : d <= 0 ? ` · relance en retard de ${-d} j` : ` · relance dans ${d} j (${fmtDate(c.followUpAt)})`}${c.followUpCount ? " · déjà " + c.followUpCount + " relance(s)" : ""}</div></div>
    <div class="row-btns">${canEdit() ? `<button class="btn small" data-tpl="relance|${c.id}">${ic("mail")}Relancer</button>` : ""}<button class="btn small ghost" data-open="${c.id}">Ouvrir</button></div></div>`; };
  el.innerHTML = `<div class="page narrow"><p class="kicker">Relances</p><h1 class="title">Qui attend une réponse ?</h1><p class="soft">Une relance est prévue ${b.reminderDays || 7} jours après chaque contact. Change ce délai dans les options du tableau (⋯).</p>
    <div class="card" style="margin-top:16px"><h3 class="h3i">${ic("bell")} À relancer maintenant <span class="chip">${late.length}</span></h3>${late.map(row).join("") || `<p class="soft">Aucune relance en retard.</p>`}</div>
    <div class="card" style="margin-top:16px"><h3 class="h3i">${ic("cal")} En attente de réponse <span class="chip">${soon.length}</span></h3>${soon.map(row).join("") || `<p class="soft">Personne en attente.</p>`}</div></div>`;
  bindCommon(el);
}

/* ================= Élèves (admin + profs) ================= */
async function loadPeople() {
  if (S.role === "prof") {
    const ids = S.me.students || [];
    const ds = await Promise.all(ids.map((id) => FB.getDoc(FB.doc(FB.db, "roles", id)).catch(() => null)));
    S.people = ds.filter((d) => d && d.exists()).map((d) => ({ uid: d.id, ...d.data() }));
  } else { const s = await FB.getDocs(FB.collection(FB.db, "roles")); S.people = s.docs.map((d) => ({ uid: d.id, ...d.data() })); }
  S.people.sort((a, b) => a.name.localeCompare(b.name, "fr"));
}
async function rStudents() {
  const el = $("#view");
  el.innerHTML = `<div class="page"><p class="kicker">Suivi de classe</p><h1 class="title">Élèves</h1><p class="soft">Où en est chaque élève dans sa recherche de stage. Clique sur « Voir » pour ouvrir son suivi.</p><div class="card tbl" id="st-tbl" style="margin-top:16px"><p class="soft" style="padding:16px">Chargement…</p></div></div>`;
  await loadPeople();
  const studs = S.role === "prof" ? S.people.filter((p) => (S.me.students || []).includes(p.uid)) : S.people.filter((p) => p.role === "eleve" || p.role === "admin");
  const rows = await Promise.all(studs.map(async (p) => {
    try {
      const [bs, cs] = await Promise.all([FB.getDocs(col("workspaces", p.uid)), FB.getDocs(col("companies", p.uid))]);
      const live = bs.docs.map((d) => ({ id: d.id, ...d.data() })).filter((b) => !b.deletedAt).sort((a, b) => (a.createdAt || "").localeCompare(b.createdAt || ""));
      const cur = live[live.length - 1]; const all = cs.docs.map((d) => d.data()); const list = all.filter((c) => !c.deletedAt && cur && c.workspaceId === cur.id);
      const last = all.map((c) => c.updatedAt || "").sort().pop();
      return { p, board: cur?.name || "—", n: list.length, contacted: list.filter((c) => stKey(c) !== "not_contacted").length, pos: list.filter((c) => stKey(c) === "positive").length, found: list.find((c) => stKey(c) === "found"), late: list.filter((c) => stKey(c) === "follow_up").length, last };
    } catch { return { p, board: "—", n: 0, contacted: 0, pos: 0, late: 0 }; }
  }));
  $("#st-tbl").innerHTML = `<table><thead><tr><th>Élève</th><th>Classe</th><th>Tableau</th><th>Entreprises</th><th>Contactées</th><th>À relancer</th><th>Résultat</th><th>Activité</th><th></th></tr></thead><tbody>
    ${rows.map((r) => `<tr class="${r.p.active ? "" : "off"}"><td><b>${esc(r.p.name)}</b>${r.p.active ? "" : ` <span class="chip">désactivé</span>`}</td><td>${esc(r.p.classe || "—")}</td><td>${esc(r.board)}</td><td>${r.n}</td><td>${r.contacted}</td><td>${r.late ? `<span class="chip warn">${r.late}</span>` : "0"}</td>
      <td>${r.found ? `<span class="pill" style="--sc:var(--green)">Stage : ${esc(r.found.name)}</span>` : r.pos ? `<span class="pill" style="--sc:var(--green)">${r.pos} réponse(s) positive(s)</span>` : `<span class="soft">En recherche</span>`}</td>
      <td class="small soft">${r.last ? fmtDT(r.last) : "—"}</td><td><button class="btn small" data-see="${r.p.uid}">${ic("eye")}Voir</button></td></tr>`).join("") || `<tr><td colspan="9" class="empty">${isAdmin() ? "Aucun élève pour le moment. Crée des comptes dans « Comptes »." : "Aucun élève ne t'est attribué pour le moment."}</td></tr>`}</tbody></table>`;
  labelTables(el);
  $$("[data-see]", el).forEach((b) => (b.onclick = () => { const p = S.people.find((x) => x.uid === b.dataset.see); setOwner(p.uid, p.name); go("home"); }));
  paintIcons(el);
}

/* ================= Comptes (admin) ================= */
async function rAccounts() {
  if (!isAdmin()) return go("home");
  const el = $("#view");
  el.innerHTML = `<div class="page"><p class="kicker">Administration</p><h1 class="title">Comptes</h1><p class="soft">Crée les comptes de ta classe et de tes profs. Chaque personne reçoit un e-mail pour choisir son mot de passe.</p>
    <div class="card" style="margin-top:16px"><h3 class="h3i">${ic("plus")} Nouveau compte</h3>
      <div class="form4"><label>Nom et prénom<input id="a-name" placeholder="Ex. Lucas Martin"></label><label>E-mail<input id="a-mail" type="email" placeholder="lucas@exemple.fr"></label>
      <label>Rôle<select id="a-role"><option value="eleve">Élève</option><option value="prof">Professeur</option></select></label><label>Classe<input id="a-cls" value="1re CIEL"></label></div>
      <div style="text-align:right;margin-top:12px"><button class="btn primary" id="a-ok">${ic("send")}Créer et envoyer l'invitation</button></div></div>
    <div class="card tbl" style="margin-top:16px" id="acc-tbl"><p class="soft" style="padding:16px">Chargement…</p></div></div>`;
  $("#a-ok").onclick = createAccount;
  paintIcons(el); await drawAccounts();
}
async function drawAccounts() {
  await loadPeople();
  $("#acc-tbl").innerHTML = `<table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Classe</th><th>État</th><th>Actions</th></tr></thead><tbody>
    ${S.people.map((p) => `<tr class="${p.active ? "" : "off"}"><td><b>${esc(p.name)}</b></td><td class="small">${esc(p.email)}</td>
      <td>${p.role === "admin" ? "Admin" : `<select data-role="${p.uid}"><option value="eleve" ${p.role === "eleve" ? "selected" : ""}>Élève</option><option value="prof" ${p.role === "prof" ? "selected" : ""}>Professeur</option></select>`}</td>
      <td>${esc(p.classe || "—")}</td><td>${p.active ? `<span class="pill" style="--sc:var(--green)">Actif</span>` : `<span class="pill" style="--sc:var(--red)">Désactivé</span>`}</td>
      <td>${p.role === "admin" ? "" : `<div class="row-btns">${p.role === "prof" ? `<button class="btn small" data-studs="${p.uid}" title="Choisir les élèves que ce prof peut voir">${ic("users")}Élèves suivis (${(p.students || []).length})</button>` : ""}<button class="btn small" data-pw="${esc(p.email)}" title="Renvoyer l'e-mail de mot de passe">${ic("key")}Mot de passe</button><button class="btn small ${p.active ? "danger" : ""}" data-tog="${p.uid}">${p.active ? "Désactiver" : "Réactiver"}</button></div>`}</td></tr>`).join("")}</tbody></table>`;
  labelTables($("#acc-tbl"));
  $$("[data-role]").forEach((s) => (s.onchange = async () => { await FB.updateDoc(FB.doc(FB.db, "roles", s.dataset.role), { role: s.value }); logAdmin(S.people.find((p) => p.uid === s.dataset.role).name, "Rôle : " + ROLES[s.value]); toast("Rôle modifié."); }));
  $$("[data-tog]").forEach((b) => (b.onclick = async () => { const p = S.people.find((x) => x.uid === b.dataset.tog); await FB.updateDoc(FB.doc(FB.db, "roles", p.uid), { active: !p.active }); logAdmin(p.name, p.active ? "Compte désactivé" : "Compte réactivé"); drawAccounts(); }));
  $$("[data-pw]").forEach((b) => (b.onclick = async () => { await FB.sendPasswordResetEmail(FB.auth, b.dataset.pw); toast("E-mail de mot de passe renvoyé."); }));
  $$("[data-studs]").forEach((b) => (b.onclick = () => profStudentsModal(S.people.find((x) => x.uid === b.dataset.studs))));
  paintIcons($("#acc-tbl"));
}
function profStudentsModal(p) {
  const cur = new Set(p.students || []);
  const list = S.people.filter((x) => x.role !== "prof");
  openModal("Élèves suivis par " + p.name, "Enregistrer", `<p class="soft full">Ce prof voit seulement les comptes cochés (lecture + commentaires).</p>
    <div class="full" style="display:grid;gap:8px">${list.map((x) => `<label style="display:flex;gap:10px;align-items:center;flex-direction:row"><input type="checkbox" data-st="${x.uid}" ${cur.has(x.uid) ? "checked" : ""} style="width:auto">${esc(x.name)} <span class="soft small">${x.role === "admin" ? "(toi)" : esc(x.classe || "")}</span></label>`).join("")}</div>`, async () => {
    const students = $$("[data-st]").filter((c) => c.checked).map((c) => c.dataset.st);
    await FB.updateDoc(FB.doc(FB.db, "roles", p.uid), { students });
    logAdmin(p.name, `Élèves suivis : ${students.length}`); toast("Accès du prof mis à jour."); drawAccounts();
  });
}
async function createAccount() {
  const name = $("#a-name").value.trim(), email = $("#a-mail").value.trim().toLowerCase(), role = $("#a-role").value, classe = $("#a-cls").value.trim();
  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return toast("Nom et e-mail valides obligatoires.");
  $("#a-ok").disabled = true;
  const sec = FB.initializeApp(firebaseConfig, "sec-" + Date.now());
  try {
    const sa = FB.getAuth(sec);
    const chars = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const pw = Array.from(crypto.getRandomValues(new Uint8Array(20)), (x) => chars[x % chars.length]).join("") + "!7";
    const cred = await FB.createUserWithEmailAndPassword(sa, email, pw);
    await FB.setDoc(FB.doc(FB.db, "roles", cred.user.uid), { email, name, role, classe, active: true, createdAt: nowISO(), createdBy: S.me.name, ...(role === "prof" ? { students: [S.me.uid] } : {}) });
    await FB.signOut(sa);
    await FB.sendPasswordResetEmail(FB.auth, email);
    logAdmin(name, `Compte ${ROLES[role].toLowerCase()} créé`);
    toast(`Compte créé. ${name} reçoit un e-mail pour choisir son mot de passe.`, 4500);
    $("#a-name").value = ""; $("#a-mail").value = ""; drawAccounts();
  } catch (e) {
    toast(e.code === "auth/email-already-in-use" ? "Cet e-mail a déjà un compte." : "Erreur : " + (e.code || e.message), 4500);
  } finally { FB.deleteApp(sec).catch(() => {}); $("#a-ok").disabled = false; }
}
async function logAdmin(target, detail) {
  try { await FB.addDoc(col("history", S.me.uid), { at: nowISO(), action: "account", target, detail, boardId: "", actorUid: S.me.uid, actorName: S.me.name, actorRole: S.role }); } catch {}
}

/* ================= Historique (admin) ================= */
const ACT = { create: "Ajout", update: "Modification", status: "Changement d’état", contact: "Contact", delete: "Suppression", restore: "Restauration", comment: "Commentaire", import: "Import Excel", board: "Tableau", account: "Compte" };
async function rHistory() {
  if (!isAdmin()) return go("home");
  const el = $("#view");
  el.innerHTML = `<div class="page narrow"><p class="kicker">Administration</p><h1 class="title">Historique</h1><p class="soft">Toutes les actions de tous les comptes.</p>
    <div class="filters3"><label>Personne<select id="h-who"><option value="all">Tout le monde</option></select></label><label>Action<select id="h-act"><option value="all">Toutes</option>${Object.entries(ACT).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></label><label>Recherche<input id="h-q" placeholder="Entreprise, détail…"></label></div>
    <div class="card" id="h-list"><p class="soft">Chargement…</p></div></div>`;
  await loadPeople();
  const all = (await Promise.all(S.people.map(async (p) => {
    try { const s = await FB.getDocs(FB.query(col("history", p.uid), FB.orderBy("at", "desc"), FB.limit(200))); return s.docs.map((d) => ({ ...d.data(), suivi: p.name })); } catch { return []; }
  }))).flat().sort((a, b) => b.at.localeCompare(a.at));
  $("#h-who").innerHTML += [...new Set(all.map((h) => h.actorName))].map((w) => `<option>${esc(w)}</option>`).join("");
  const draw = () => {
    const w = $("#h-who").value, a = $("#h-act").value, q = norm($("#h-q").value);
    const rows = all.filter((h) => (w === "all" || h.actorName === w) && (a === "all" || h.action === a) && (!q || norm(h.target + " " + h.detail + " " + h.suivi).includes(q))).slice(0, 400);
    $("#h-list").innerHTML = rows.map((h) => `<div class="comment"><div class="meta">${fmtDT(h.at)} · <b>${esc(h.actorName)}</b>${h.actorRole ? " (" + ROLES[h.actorRole] + ")" : ""}${h.suivi !== h.actorName ? " · suivi de " + esc(h.suivi) : ""} · ${ACT[h.action] || esc(h.action)}</div><b>${esc(h.target)}</b>${h.detail ? ` — <span class="soft">${esc(h.detail)}</span>` : ""}</div>`).join("") || `<p class="empty">Aucune action.</p>`;
  };
  $("#h-who").onchange = $("#h-act").onchange = draw; $("#h-q").oninput = draw; draw();
}

/* ================= Excel ================= */
$("#fileInput").onchange = async (e) => {
  const file = e.target.files[0]; e.target.value = ""; if (!file) return;
  const wb = XLSX.read(await file.arrayBuffer()); const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: "" });
  if (!rows.length) return toast("Fichier vide.");
  let wid = S.board;
  if (!wid) { const b = { id: uid(), ownerId: S.owner, name: file.name.replace(/\.[^.]+$/, ""), stageDate: "", stageEnd: "", reminderDays: 7, createdAt: nowISO(), deletedAt: "", deletedBy: "" }; await saveBoard(b, "Tableau importé"); wid = b.id; S.board = wid; }
  const list = rows.map((r) => rowToCompany(r, wid)).filter((c) => c.name);
  for (let i = 0; i < list.length; i += 400) { const batch = FB.writeBatch(FB.db); list.slice(i, i + 400).forEach((c) => { const d = { ...c }; delete d.id; batch.set(dref("companies", c.id), d); }); await batch.commit(); }
  log("import", file.name, `${list.length} entreprises importées`); toast(`${list.length} entreprises importées.`);
};
function rowToCompany(r, wid) {
  const pick = (...keys) => { for (const k of Object.keys(r)) { const n = norm(k); if (keys.some((x) => n === x || n.includes(x))) { const v = r[k]; if (v !== "" && v != null) return String(v).trim(); } } return ""; };
  const domTxt = norm(pick("domaine")); const domains = DOMAINS.filter((d) => domTxt.includes(norm(d).slice(0, 5)));
  const stTxt = norm(pick("etat", "statut")); const st = (STATUS.find(([k, l]) => norm(l) === stTxt || k === stTxt) || ["not_contacted"])[0];
  const lat = parseFloat(pick("latitude", "lat").replace(",", ".")), lng = parseFloat(pick("longitude", "lng", "lon").replace(",", "."));
  return { id: uid(), ownerId: S.owner, workspaceId: wid, name: pick("nom", "entreprise", "societe", "raison sociale"), domains: domains.length ? domains : ["Informatique"],
    subdomain: pick("sous-domaine", "activite"), detailedActivity: pick("detail", "description"), contact: pick("contact", "interlocuteur"), email: pick("e-mail", "email", "mail", "courriel"),
    phone: pick("telephone", "tel", "phone"), city: pick("ville", "commune"), address: pick("adresse"), latitude: isNaN(lat) ? null : lat, longitude: isNaN(lng) ? null : lng, website: pick("site", "web", "url"),
    siret: pick("siret"), priority: "normal", favorite: false, contactStatus: st, firstContactAt: "", lastActionAt: "", followUpAt: "", followUpCount: 0, notes: pick("notes", "note", "commentaire"),
    sourceNote: "Import Excel", createdAt: nowISO(), deletedAt: "", deletedBy: "" };
}
function exportExcel() {
  const b = board(); if (!b) return;
  const data = comps().map((c) => ({ Nom: c.name, Domaines: (c.domains || []).join(", "), Activité: c.subdomain, Contact: c.contact, "E-mail": c.email, Téléphone: c.phone, Adresse: c.address, Ville: c.city, "Site internet": c.website, SIRET: c.siret || "", État: ST[stKey(c)].label, "Premier contact": c.firstContactAt, "Prochaine relance": c.followUpAt, Relances: c.followUpCount, Notes: c.notes }));
  const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), "Entreprises"); XLSX.writeFile(wb, `${b.name}.xlsx`);
}
