(() => {
  "use strict";

  const STORAGE_KEY = "falconkeys.scriptstudio.current.v1";
  const PROJECT_PREFIX = "falconkeys.scriptstudio.project.v1.";
  const RECENT_KEY = "falconkeys.scriptstudio.recent.v1";
  const BACKUP_PREFIX = "falconkeys.scriptstudio.backup.v1.";
  const SUGGESTIONS = [
    { tag: "THRILLER INTIME · COURT-MÉTRAGE", title: "Le message d’après", premise: "Une monteuse reçoit chaque soir un message vocal daté du lendemain. Le dernier contient un détail qu’elle seule peut connaître.", theme: "Le choix et la responsabilité", ambiance: "Feutrée, nocturne, tendue", character: "Lina, monteuse son", goal: "Comprendre l’origine des messages", conflict: "Chaque réponse semble rapprocher un événement qu’elle veut éviter", location: "Une salle de montage", era: "Aujourd’hui", structure: "Trois actes, un huis clos", duration: "12 minutes", kind: "Court-métrage" },
    { tag: "COMÉDIE DOUCE-AMÈRE · WEB-SÉRIE", title: "La dernière table", premise: "Dans un café qui ferme, trois habitués s’inventent chaque jour une nouvelle vie pour repousser le moment de se dire au revoir.", theme: "L’amitié et le changement", ambiance: "Chaleureuse, drôle, mélancolique", character: "Mina, serveuse et confidente", goal: "Sauver le café ou aider chacun à partir", conflict: "Les habitués cachent tous une décision déjà prise", location: "Un café de quartier", era: "Aujourd’hui", structure: "Épisodes choraux", duration: "6 épisodes de 12 minutes", kind: "Web-série" },
    { tag: "DRAME FAMILIAL · LONG-MÉTRAGE", title: "La maison des dimanches", premise: "Après des années de silence, deux sœurs doivent vider la maison familiale avant sa vente et tombent sur un film jamais développé.", theme: "La mémoire familiale", ambiance: "Intime, solaire, pudique", character: "Nora, l’aînée revenue pour vendre", goal: "Terminer le tri sans rouvrir les conflits", conflict: "Le film révèle une histoire dont chacune a gardé une version différente", location: "La maison de famille", era: "Deux temporalités", structure: "Récit alternant présent et souvenirs", duration: "95 minutes", kind: "Long-métrage" },
    { tag: "FILM EXPÉRIMENTAL · PROJET LIBRE", title: "Les heures bleues", premise: "Pendant une nuit de panne générale, une ville entière s’organise à la lumière des fenêtres et redécouvre les voix de ses voisins.", theme: "La solidarité", ambiance: "Contemplative, sensorielle", character: "Un veilleur de nuit", goal: "Retrouver sa sœur dans le quartier", conflict: "La panne coupe aussi les moyens de communiquer", location: "Un immeuble et ses rues", era: "Une nuit contemporaine", structure: "Récit choral non linéaire", duration: "Variable", kind: "Film expérimental" },
    { tag: "DOCUMENTAIRE · COURT-MÉTRAGE", title: "Ceux qui veillent", premise: "Le temps d’une nuit, un gardien de musée raconte les histoires qu’il imagine pour les œuvres qu’il protège.", theme: "Le travail invisible et la transmission", ambiance: "Poétique, calme, nocturne", character: "Un gardien de musée", goal: "Faire entendre les histoires qu’il associe aux œuvres", conflict: "Le musée ferme ses portes et le gardien approche de la retraite", location: "Un musée après la fermeture", era: "Aujourd’hui", structure: "Une nuit, plusieurs rencontres", duration: "18 minutes", kind: "Documentaire" },
    { tag: "CLIP MUSICAL · PROJET LIBRE", title: "À contre-jour", premise: "Une danseuse traverse les lieux d’un quartier avant l’aube, tandis que les lumières s’allument une à une sur son passage.", theme: "La rencontre avec son quartier", ambiance: "Rythmée, urbaine, lumineuse", character: "Une danseuse", goal: "Traverser la ville jusqu’au lieu du concert", conflict: "La ville se réveille et change constamment son trajet", location: "Les rues du quartier", era: "À l’aube", structure: "Mouvement continu au rythme du morceau", duration: "3 minutes", kind: "Clip musical" }
  ];

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const safeText = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
  const makeId = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `fk-${Date.now()}-${Math.random().toString(16).slice(2)}`);

  let project = null;
  let currentPage = "accueil";
  let activeSceneId = null;
  let studioView = "dashboard";
  let writingView = "scenario";
  let narrativeView = "structure";
  let realisationView = "decoupage";
  let robotView = "analyse";
  let shotSort = "sceneId";
  let sceneFilter = "";
  let suggestion = SUGGESTIONS[0];
  let toastTimer;
  const undoStack = [];
  const redoStack = [];
  let lastHistoryAt = 0;
  const SAVE_DELAY = 450;
  let saveTimer;

  function blankProject(values = {}) {
    const now = new Date().toISOString();
    return {
      format: "falconkeys-scriptstudio-project",
      schemaVersion: "1.0.0",
      id: makeId(),
      createdAt: now,
      updatedAt: now,
      title: values.title?.trim() || "Projet sans titre",
      kind: values.kind || "Court-métrage",
      genre: values.genre?.trim() || "",
      subgenre: values.subgenre?.trim() || "",
      author: values.author?.trim() || "",
      screenwriter: values.screenwriter?.trim() || "",
      director: values.director?.trim() || "",
      duration: values.duration?.trim() || "",
      language: values.language?.trim() || "Français",
      logline: values.logline?.trim() || "",
      description: values.description?.trim() || "",
      subtitle: values.subtitle?.trim() || "",
      productionCompany: "",
      producer: "",
      assistantDirector: "",
      productionManager: "",
      cinematographer: "",
      locationManager: "",
      scriptSupervisor: "",
      targetAudience: "",
      themes: [],
      themesText: "",
      generalNotes: "",
      startingPoint: { theme: values.theme?.trim() || "", ambiance: values.ambiance?.trim() || "", protagonist: values.protagonist?.trim() || "", objective: values.objective?.trim() || "", conflict: values.conflict?.trim() || "", location: values.startLocation?.trim() || "", era: values.era?.trim() || "", structure: values.structure?.trim() || "" },
      expectedShootStart: "",
      expectedShootEnd: "",
      expectedShootDays: "",
      productionLogo: "",
      pitch: "",
      synopsisShort: "",
      synopsis: "",
      treatment: "",
      authorIntent: "",
      directorIntent: "",
      references: { films: "", image: "", music: "", visual: "" },
      scenes: [],
      characters: [],
      acts: [
        { id: makeId(), title: "Acte I · Exposition", summary: "Présenter le personnage, son monde et l’élément déclencheur." },
        { id: makeId(), title: "Acte II · Confrontation", summary: "Faire grandir les obstacles et pousser le personnage à agir." },
        { id: makeId(), title: "Acte III · Résolution", summary: "Conduire le récit à son choix décisif et à sa conséquence." }
      ],
      plots: [],
      relations: [],
      timeline: [],
      shots: [],
      storyboard: [],
      cast: [],
      crew: [],
      props: [],
      costumes: [],
      artisticDirection: { palette: "", moodboard: "", sets: "", costumes: "", props: "", makeup: "", hair: "", notes: "" },
      lighting: { mood: "", direction: "", sources: "", temperature: "", contrast: "", equipment: "", references: "", notes: "" },
      sound: { dialogues: "", ambiences: "", effects: "", music: "", voiceover: "", specific: "", equipment: "", notes: "" },
      locations: [],
      equipment: [],
      assets: [],
      preferences: { sceneNumbers: true, pageLength: 55, autosave: true },
      versions: [],
      notes: []
    };
  }

  function normalizeProject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Le fichier ne contient pas un projet valide.");
    if (!["falconkeys-scriptstudio-project", "falconkeys-production-exchange"].includes(value.format)) throw new Error("Format de fichier non reconnu.");
    if (value.format === "falconkeys-production-exchange") {
      const imported = blankProject({ title: value.project?.title, kind: value.project?.kind, genre: value.project?.genre, author: value.project?.author, duration: value.project?.duration, logline: value.project?.logline });
      if (value.project) Object.assign(imported, value.project);
      for (const key of ["characters","cast","crew","scenes","shots","locations","equipment","props","costumes","storyboard","notes","assets"]) if (Array.isArray(value[key])) imported[key] = value[key];
      for (const key of ["artisticDirection","lighting","sound"]) if (value[key] && typeof value[key] === "object") imported[key] = { ...imported[key], ...value[key] };
      if (value.documents) for (const key of ["pitch","synopsisShort","synopsis","treatment","authorIntent","directorIntent","references"]) if (value.documents[key] !== undefined) imported[key] = value.documents[key];
      return normalizeProject(imported);
    }
    if (!value.title || !Array.isArray(value.scenes) || !Array.isArray(value.characters)) throw new Error("Le fichier projet est incomplet ou illisible.");
    const characters = value.characters.map(character => ({ ...character, id: character.id || makeId() }));
    const scenes = value.scenes.map((scene, index) => ({
      ...scene,
      id: scene.id || makeId(),
      number: scene.number ?? index + 1,
      characters: (scene.characters || []).map(reference => characters.find(character => character.id === reference || character.name === reference)?.id || reference),
      paragraphs: (scene.paragraphs || []).map(paragraph => ({ ...paragraph, id: paragraph.id || makeId() }))
    }));
    return {
      ...blankProject(),
      ...value,
      id: value.id || makeId(),
      scenes,
      characters,
      cast: Array.isArray(value.cast) ? value.cast : [],
      crew: Array.isArray(value.crew) ? value.crew : [],
      props: Array.isArray(value.props) ? value.props : [],
      costumes: Array.isArray(value.costumes) ? value.costumes : [],
      acts: Array.isArray(value.acts) && value.acts.length ? value.acts : blankProject().acts,
      plots: Array.isArray(value.plots) ? value.plots : [],
      relations: Array.isArray(value.relations) ? value.relations : [],
      timeline: Array.isArray(value.timeline) ? value.timeline : [],
      shots: Array.isArray(value.shots) ? value.shots : [],
      storyboard: Array.isArray(value.storyboard) ? value.storyboard : [],
      artisticDirection: { ...blankProject().artisticDirection, ...(value.artisticDirection || {}) },
      lighting: { ...blankProject().lighting, ...(value.lighting || {}) },
      sound: { ...blankProject().sound, ...(value.sound || {}) },
      locations: Array.isArray(value.locations) ? value.locations : [],
      equipment: Array.isArray(value.equipment) ? value.equipment : [],
      assets: Array.isArray(value.assets) ? value.assets : [],
      themes: Array.isArray(value.themes) ? value.themes : [],
      versions: Array.isArray(value.versions) ? value.versions : [],
      notes: Array.isArray(value.notes) ? value.notes : []
    };
  }

  function loadSavedProject() {
    try {
      const currentId = localStorage.getItem(STORAGE_KEY);
      const saved = currentId ? localStorage.getItem(`${PROJECT_PREFIX}${currentId}`) : localStorage.getItem("falconkeys.scriptstudio.project.v1");
      if (saved) project = normalizeProject(JSON.parse(saved));
    } catch (error) {
      console.warn("Projet local non chargé :", error);
      notify("Le projet local n’a pas pu être lu. Tu peux en importer une sauvegarde JSON.");
    }
  }

  function saveProject({ quiet = false } = {}) {
    if (!project) return;
    project.updatedAt = new Date().toISOString();
    try {
      const projectKey = `${PROJECT_PREFIX}${project.id}`;
      const previous = localStorage.getItem(projectKey);
      const backupTime = Number(localStorage.getItem(`${BACKUP_PREFIX}${project.id}.time`) || 0);
      if (previous && Date.now() - backupTime > 60_000) {
        localStorage.setItem(`${BACKUP_PREFIX}${project.id}`, previous);
        localStorage.setItem(`${BACKUP_PREFIX}${project.id}.time`, String(Date.now()));
      }
      localStorage.setItem(projectKey, JSON.stringify(project));
      localStorage.setItem(STORAGE_KEY, project.id);
      addRecent(project);
      setSaveStatus("Enregistré");
      renderRecent();
      if (!quiet) notify("Projet enregistré sur cet appareil.");
    } catch (error) {
      setSaveStatus("Erreur de sauvegarde");
      notify("Le navigateur ne peut pas enregistrer ce projet localement.");
      console.error(error);
    }
  }

  function addRecent(item) {
    try {
      const previous = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
      const list = [{ id: item.id, title: item.title, kind: item.kind, updatedAt: item.updatedAt }, ...previous.filter((entry) => entry.id !== item.id)].slice(0, 6);
      localStorage.setItem(RECENT_KEY, JSON.stringify(list));
    } catch { /* Le projet reste sauvegardé même si les récents sont indisponibles. */ }
  }

  function getRecent() {
    try { return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); }
    catch { return []; }
  }

  function setSaveStatus(label) {
    const node = $("#save-status");
    if (node) node.textContent = label;
  }

  function recordUndo() {
    if (!project || Date.now() - lastHistoryAt < 450) return;
    undoStack.push(JSON.stringify(project));
    if (undoStack.length > 40) undoStack.shift();
    redoStack.length = 0;
    lastHistoryAt = Date.now();
  }

  function applyHistory(from, to, emptyMessage) {
    if (!from.length || !project) { notify(emptyMessage); return; }
    to.push(JSON.stringify(project));
    project = normalizeProject(JSON.parse(from.pop()));
    activeSceneId = project.scenes[0]?.id || null;
    saveProject({ quiet: true });
    renderAll();
    notify("Modification restaurée.");
  }

  function notify(message) {
    const toast = $("#toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  function showPage(page) {
    if (!$(`#page-${page}`)) return;
    currentPage = page;
    $$(".workspace").forEach((section) => section.classList.toggle("active", section.dataset.page === page));
    $$(".nav-item").forEach((button) => {
      const selected = button.dataset.page === page;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-current", selected ? "page" : "false");
    });
    history.replaceState(null, "", `#${page}`);
    renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderHeader() {
    $("#active-project-title").textContent = project ? project.title : "Aucun projet ouvert";
  }

  function renderRecent() {
    const container = $("#recent-projects");
    const recent = getRecent();
    if (!recent.length) {
      container.innerHTML = '<div class="empty-state">Tes projets récents apparaîtront ici.</div>';
      return;
    }
    container.innerHTML = recent.map((item) => `<button class="recent-card" data-open-recent="${safeText(item.id)}"><span class="recent-poster">FK<br>FILM</span><span class="recent-meta"><strong>${safeText(item.title)}</strong><small>${safeText(item.kind || "Projet")} · ${formatDate(item.updatedAt)}</small></span><span class="recent-open">↗</span></button>`).join("");
  }

  function formatDate(date) {
    if (!date) return "Sauvegardé localement";
    const value = new Date(date);
    return Number.isNaN(value.valueOf()) ? "Sauvegardé localement" : `Modifié le ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(value)}`;
  }

  function renderStudio() {
    const scenes = project?.scenes.length || 0;
    const characters = project?.characters.length || 0;
    const shots = project?.shots.length || 0;
    const cast = project?.cast.length || 0;
    const locations = project?.locations.length || 0;
    const words = (project?.scenes || []).flatMap((scene) => [scene.summary || "", ...(scene.paragraphs || []).map((p) => p.text || "")]).join(" ").trim().split(/\s+/).filter(Boolean).length;
    const estimatedPages = Math.max(0, Math.ceil(words / 180));
    const estimatedMinutes = Math.max(0, Math.ceil(words / 150));
    const duration = project?.duration || "À définir";
    $("#studio-overview").innerHTML = [
      ["SÉQUENCES", String(scenes).padStart(2, "0"), "Scènes écrites"],
      ["PERSONNAGES", String(characters).padStart(2, "0"), "Fiches en cours"],
      ["COMÉDIENS", String(cast).padStart(2, "0"), "Associés au projet"],
      ["LIEUX", String(locations).padStart(2, "0"), "Lieux recensés"],
      ["PLANS", String(shots).padStart(2, "0"), "Découpage technique"],
      ["MOTS", String(words), "Texte de séquences"],
      ["PAGES ESTIMÉES", String(estimatedPages), "Estimation · 180 mots/page"],
      ["DURÉE ESTIMÉE", `${estimatedMinutes} min`, `Estimation · ${safeText(duration)} envisagés`]
    ].map(([label, value, caption]) => `<div class="stat-card"><small>${label}</small><strong>${value}</strong><span>${caption}</span></div>`).join("");
    const tabs = [["dashboard", "Tableau de bord"], ["infos", "Informations"], ["production", "Production"], ["pitch", "Pitch"], ["synopsis", "Synopsis"], ["treatment", "Traitement"], ["intention", "Notes d’intention"], ["references", "Références"], ["documents", "Documents & notes"], ["versions", "Versions"], ["exports", "Exports"]];
    $("#studio-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${studioView === id ? "active" : ""}" data-studio-view="${id}">${label}</button>`).join("");
    if (!project) {
      $("#studio-view-content").innerHTML = '<div class="panel empty-module"><h2>Ouvre ou crée un projet pour commencer.</h2><p class="muted">Le Studio rassemble les informations, documents et exports de ton film.</p><button class="button button-gold" data-action="new">Créer un projet</button></div>';
      return;
    }
    const p = project || blankProject();
    const field = (label, key, placeholder = "") => `<label class="field">${label}<input data-project-field="${key}" value="${safeText(p[key] || "")}" placeholder="${placeholder}"></label>`;
    const area = (label, key, rows = 4, placeholder = "") => `<label class="field field-wide">${label}<textarea data-project-field="${key}" rows="${rows}" placeholder="${placeholder}">${safeText(p[key] || "")}</textarea></label>`;
    const content = $("#studio-view-content");
    if (studioView === "dashboard") {
      const rows = [["Pitch / logline", p.logline], ["Scénario", scenes], ["Personnages", characters], ["Préparation", shots]];
      content.innerHTML = `<div class="studio-grid"><article class="panel panel-feature"><div class="panel-kicker">DOSSIER ARTISTIQUE</div><h2>${safeText(p.title || "Ton prochain film")}</h2><p class="muted">${safeText(p.logline || "Ouvre ou crée un projet pour commencer à construire son univers.")}</p><div class="rule"></div><div class="studio-shortcuts"><button data-page-link="ecriture"><span class="shortcut-icon">✎</span><span><b>Écrire le scénario</b><small>${scenes} séquence${scenes === 1 ? "" : "s"} · ouvrir l’éditeur</small></span><span>↗</span></button><button data-page-link="narration"><span class="shortcut-icon">◇</span><span><b>Construire le récit</b><small>${characters} personnage${characters === 1 ? "" : "s"} · actes et intrigues</small></span><span>↗</span></button><button data-page-link="realisation"><span class="shortcut-icon">▣</span><span><b>Préparer le tournage</b><small>${shots} plan${shots === 1 ? "" : "s"} · ${locations} lieu(x)</small></span><span>↗</span></button><button data-page-link="robot"><span class="shortcut-icon">◎</span><span><b>Relire avec le Robot</b><small>Contrôles locaux du projet</small></span><span>↗</span></button></div></article><article class="panel"><div class="panel-kicker">ÉTAT DES DOCUMENTS</div><div class="progress-list">${[["Pitch",p.pitch],["Synopsis",p.synopsis],["Traitement",p.treatment],["Scénario",scenes],["Découpage",shots], ["Lieux",locations]].map(([label,value]) => `<div class="progress-row"><span>${label}</span><small>${value ? "Renseigné" : "À commencer"}</small></div>`).join("")}</div><div class="rule"></div><p class="muted small-copy">Les pages et durées estimées sont des repères indicatifs, calculés à partir du texte saisi.</p></article></div>`;
    } else if (studioView === "infos") {
      content.innerHTML = `<div class="panel"><div class="panel-kicker">FICHE DU PROJET</div><h2>Informations générales</h2><p class="muted small-copy">Les champs restent facultatifs. Les informations sont partagées avec les autres espaces.</p><div class="form-grid studio-form">${field("Titre", "title")}${field("Sous-titre", "subtitle")}${field("Type de production", "kind")}${field("Genre", "genre")}${field("Sous-genre", "subgenre")}${field("Durée estimée", "duration")}${field("Langue", "language")}${field("Public cible", "targetAudience")}${field("Auteur", "author")}${field("Scénariste", "screenwriter")}${field("Société de production", "productionCompany")}${field("Producteur", "producer")}${field("Réalisateur", "director")}${field("Assistant réalisateur", "assistantDirector")}${field("Directeur de production", "productionManager")}${field("Directeur de la photographie", "cinematographer")}${field("Régisseur général", "locationManager")}${field("Scripte", "scriptSupervisor")}${field("Dates de tournage prévues", "expectedShootStart", "Début (AAAA-MM-JJ)")}${field("Fin prévue", "expectedShootEnd", "AAAA-MM-JJ")}${field("Nombre de jours", "expectedShootDays")}${area("Thématiques", "themesText", 3)}${area("Idée de départ / logline", "logline", 3)}${area("Description", "description", 4)}</div></div>`;
    } else if (studioView === "production") {
      content.innerHTML = `<div class="panel"><div class="panel-kicker">ORGANISATION DE PRODUCTION</div><h2>Équipe de référence</h2><p class="muted small-copy">Les personnes et fonctions peuvent être complétées dans Réalisation → Équipe technique.</p><div class="form-grid studio-form">${field("Société", "productionCompany")}${field("Producteur", "producer")}${field("Réalisateur", "director")}${field("Assistant réalisateur", "assistantDirector")}${field("Directeur de production", "productionManager")}${field("Directeur photo", "cinematographer")}${field("Régisseur général", "locationManager")}${field("Scripte", "scriptSupervisor")}${field("Début prévisionnel", "expectedShootStart")}${field("Fin prévisionnelle", "expectedShootEnd")}${field("Nombre de jours", "expectedShootDays")}</div><div class="export-actions"><button class="button button-outline" data-page-link="realisation">Ouvrir l’équipe technique <span>↗</span></button></div></div>`;
    } else if (["pitch", "synopsis", "treatment", "intention"].includes(studioView)) {
      const docConfig = {
        pitch: ["PITCH", "Pitch", [["Pitch", "pitch", 7]]],
        synopsis: ["RÉSUMÉ DU FILM", "Synopsis", [["Synopsis court", "synopsisShort", 4], ["Synopsis développé", "synopsis", 10]]],
        treatment: ["DÉROULÉ NARRATIF", "Traitement", [["Traitement", "treatment", 14]]],
        intention: ["DÉMARCHE ARTISTIQUE", "Notes d’intention", [["Note de l’auteur", "authorIntent", 8], ["Note du réalisateur", "directorIntent", 8]]]
      }[studioView];
      content.innerHTML = `<div class="panel"><div class="panel-kicker">${docConfig[0]}</div><h2>${docConfig[1]}</h2><p class="muted small-copy">Rédige ici. Les changements sont enregistrés automatiquement sur cet appareil.</p><div class="form-grid studio-form">${docConfig[2].map(([label,key,rows]) => area(label,key,rows)).join("")}</div><button class="button button-outline" data-action="print-project">Imprimer ce document / PDF <span>↗</span></button></div>`;
    } else if (studioView === "references") {
      const refs = p.references || {};
      content.innerHTML = `<div class="panel"><div class="panel-kicker">UNIVERS DU FILM</div><h2>Références</h2><p class="muted small-copy">Note les références qui nourrissent le projet ; elles restent privées dans le fichier local.</p><div class="form-grid studio-form"><label class="field field-wide">Cinéma<textarea data-reference-field="films" rows="5">${safeText(refs.films || "")}</textarea></label><label class="field field-wide">Photographie et références visuelles<textarea data-reference-field="image" rows="5">${safeText(refs.image || "")}</textarea></label><label class="field field-wide">Musique<textarea data-reference-field="music" rows="5">${safeText(refs.music || "")}</textarea></label><label class="field field-wide">Autres références<textarea data-reference-field="visual" rows="4">${safeText(refs.visual || "")}</textarea></label></div></div>`;
    } else if (studioView === "documents") {
      content.innerHTML = `<div class="panel"><div class="panel-kicker">DOCUMENTS ET NOTES</div><h2>Dossier artistique</h2><p class="muted small-copy">Notes générales liées au film. Les fiches de préparation détaillées sont accessibles dans Réalisation.</p><div class="form-grid studio-form">${area("Thématiques", "themesText", 4)}${area("Description du projet", "description", 5)}${area("Notes générales", "generalNotes", 7)}</div></div>`;
    } else if (studioView === "versions") {
      const versions = p.versions || [];
      content.innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">HISTORIQUE</div><h2>Versions du projet</h2></div><button class="button button-outline" data-action="save-version">＋ Créer un point de reprise</button></div><p class="muted small-copy">Une version contient un instantané complet du projet. Elle peut être restaurée ici.</p><div class="version-list">${versions.length ? versions.map((v,i)=>`<div class="version-row"><span class="version-number">${String(i+1).padStart(2,"0")}</span><div><b>${safeText(v.name)}</b><small>${safeText(formatDate(v.createdAt))} · ${safeText(v.note || "Point de reprise")}</small></div><button class="row-action" data-restore-version="${safeText(v.id)}">Restaurer cette version</button></div>`).join("") : '<div class="empty-state">Aucune version enregistrée.</div>'}</div></div>`;
    } else {
      content.innerHTML = `<div class="two-column"><article class="panel"><div class="panel-kicker">SAUVEGARDE NATIVALE</div><h2>Copie Script Studio</h2><p class="muted small-copy">Le fichier comprend le scénario, les fiches, les liens et les médias sélectionnés.</p><div class="export-actions"><button class="button button-gold" data-action="export">Exporter le projet JSON <span>↓</span></button><button class="button button-outline" data-action="open">Importer / ouvrir un fichier JSON <span>↗</span></button><button class="button button-outline" data-action="restore-backup">Restaurer la sauvegarde locale</button><small id="project-file-size" class="muted">Taille du projet : calcul en cours…</small></div></article><article class="panel"><div class="panel-kicker">FALCON KEYS PRODUCTION TOOLS</div><h2>Préparer le transfert</h2><p class="muted small-copy">Un format d’échange distinct de la sauvegarde native. Les catégories et données privées sont sélectionnées séparément.</p><button class="button button-gold" data-action="export-production">Exporter vers Production Tools (.json) <span>↗</span></button></article></div>`;
      requestAnimationFrame(() => { const size = new Blob([JSON.stringify(p)]).size; const node = $("#project-file-size"); if (node) node.textContent = `Taille estimée du fichier : ${(size / 1024).toFixed(1)} Ko`; });
    }
  }

  function renderParagraphPreview(paragraph) {
    const text = safeText(paragraph.text || "");
    const character = safeText(paragraph.character || "PERSONNAGE").toLocaleUpperCase("fr-FR");
    if (paragraph.type === "dialogue") return `<p class="character-cue">${character}</p><p class="dialogue-line">${text}</p>`;
    if (paragraph.type === "character") return `<p class="character-cue">${character || text}</p>`;
    if (paragraph.type === "parenthetical") return `<p class="parenthetical-line">(${text})</p>`;
    if (paragraph.type === "transition") return `<p class="transition-line">${text}</p>`;
    if (paragraph.type === "voiceover") return `<p class="character-cue">${character} (V.O.)</p><p class="dialogue-line">${text}</p>`;
    if (paragraph.type === "slugline") return `<p class="slugline">${text}</p>`;
    if (paragraph.type === "note") return `<p class="script-note">[NOTE : ${text}]</p>`;
    return `<p class="action-line">${text}</p>`;
  }

  function renderSceneInspector(scene, characters, selectedCharacters) {
    const options = (values, selected) => values.map(value => `<option value="${safeText(value)}" ${selected===value?"selected":""}>${safeText(value)}</option>`).join("");
    return `<label class="field compact-field">En-tête de scène<input data-scene-field="heading" value="${safeText(scene.heading||"")}" placeholder="INT. LIEU — JOUR"></label><label class="field compact-field">INT. / EXT.<select data-scene-field="intExt">${options(["INT.","EXT.","INT./EXT."],scene.intExt||"INT.")}</select></label><label class="field compact-field">Décor<input data-scene-field="location" value="${safeText(scene.location||"")}" placeholder="Ex. Chambre"></label><label class="field compact-field">Lieu de production<select data-scene-field="locationId"><option value="">À associer</option>${(project.locations||[]).map(location=>`<option value="${safeText(location.id)}" ${scene.locationId===location.id?"selected":""}>${safeText(location.name)}</option>`).join("")}</select></label><label class="field compact-field">Moment<select data-scene-field="timeOfDay">${options(["JOUR","NUIT","AUBE","CRÉPUSCULE","CONTINU"],scene.timeOfDay||"JOUR")}</select></label><label class="field compact-field">Acte associé<select data-scene-field="actId"><option value="">À classer</option>${project.acts.map(act=>`<option value="${safeText(act.id)}" ${scene.actId===act.id?"selected":""}>${safeText(act.title)}</option>`).join("")}</select></label><label class="field compact-field">Durée estimée<input data-scene-field="duration" value="${safeText(scene.duration||"")}" placeholder="En secondes"></label><label class="field compact-field">Résumé<textarea data-scene-field="summary" rows="3">${safeText(scene.summary||"")}</textarea></label><label class="field compact-field">Figuration<textarea data-scene-field="extras" rows="2">${safeText(scene.extras||"")}</textarea></label><label class="field compact-field">Accessoires<textarea data-scene-field="props" rows="2">${safeText(scene.props||"")}</textarea></label><label class="field compact-field">Costumes<textarea data-scene-field="costumes" rows="2">${safeText(scene.costumes||"")}</textarea></label><label class="field compact-field">Maquillage / coiffure<textarea data-scene-field="makeup" rows="2">${safeText(scene.makeup||"")}</textarea></label><label class="field compact-field">Besoins techniques<textarea data-scene-field="technicalNeeds" rows="2">${safeText(scene.technicalNeeds||"")}</textarea></label><label class="field compact-field">Notes de réalisation<textarea data-scene-field="directionNotes" rows="2">${safeText(scene.directionNotes||"")}</textarea></label><label class="field compact-field">Observations<textarea data-scene-field="notes" rows="2">${safeText(scene.notes||"")}</textarea></label><fieldset class="character-picks"><legend>Personnages présents</legend>${characters.length ? characters.map(character => `<label><input type="checkbox" data-scene-character="${safeText(character.id)}" ${selectedCharacters.includes(character.id)||(selectedCharacters.includes(character.id)||selectedCharacters.includes(character.name))?"checked":""}> ${safeText(character.name)}</label>`).join("") : '<small>Crée d’abord une fiche personnage.</small>'}</fieldset><div class="inspector-actions"><button class="row-action" data-action="duplicate-scene">Dupliquer</button><button class="row-action danger" data-action="delete-scene">Supprimer</button></div>`;
  }

  function renderWriting() {
    const tabs = [["scenario", "Scénario"], ["sequences", "Séquences"], ["dialogues", "Dialogues"], ["personnages", "Personnages"], ["notes", "Notes"], ["versions", "Versions"]];
    $("#writing-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${writingView === id ? "active" : ""}" data-writing-view="${id}">${label}</button>`).join("");
    const writingAction = $("#page-ecriture .page-heading [data-action=\"new-scene\"]");
    if (writingAction) {
      const actions = { scenario: ["new-scene", "＋ Ajouter une séquence"], sequences: ["new-scene", "＋ Ajouter une séquence"], dialogues: ["add-paragraph", "＋ Ajouter un dialogue"], personnages: ["add-character", "＋ Ajouter un personnage"], notes: ["add-note", "＋ Ajouter une note"], versions: ["save-version", "＋ Enregistrer une version"] };
      [writingAction.dataset.action, writingAction.textContent] = actions[writingView];
    }
    const workbench = $(".workbench");
    if (writingAction) {
      if (writingView === "dialogues") writingAction.dataset.paragraphType = "dialogue";
      else delete writingAction.dataset.paragraphType;
    }
    if (writingView !== "scenario") {
      workbench.hidden = true;
      const container = $("#writing-extra");
      if (!project) {
        container.innerHTML = '<div class="panel empty-module"><h2>Ouvre ou crée un projet pour commencer.</h2><button class="button button-gold" data-action="new">Créer un projet</button></div>';
      } else if (writingView === "personnages") {
        container.innerHTML = renderEntityPanel("characters","Personnages","add-character",[["Nom","name"],["Prénom","firstName"],["Objectif","goal","textarea"],["Description","description","textarea"],["Évolution dramatique","arc","textarea"],["Observations","notes","textarea"]]);
      } else if (writingView === "sequences") {
        container.innerHTML = renderEntityPanel("scenes","Séquences","new-scene",[["En-tête","heading"],["INT. / EXT.","intExt"],["Décor","location"],["Moment","timeOfDay"],["Résumé","summary","textarea"],["Durée estimée","duration"],["Figuration","extras","textarea"],["Accessoires","props","textarea"],["Costumes","costumes","textarea"],["Maquillage","makeup"],["Coiffure","hair"],["Besoins techniques","technicalNeeds","textarea"],["Notes de réalisation","directionNotes","textarea"],["Observations","notes","textarea"]]);
      } else if (writingView === "dialogues") {
        const lines = project.scenes.flatMap((scene, sceneIndex) => (scene.paragraphs || []).map((paragraph, paragraphIndex) => ({scene,sceneIndex,paragraph,paragraphIndex})).filter(item => item.paragraph.type === "dialogue" || item.paragraph.type === "voiceover"));
        container.innerHTML = `<section class="panel"><div class="panel-kicker">RÉPLIQUES DU PROJET</div><h2>Dialogues et voix</h2><p class="muted small-copy">Les répliques restent éditables ici et dans leur séquence d’origine.</p><div class="dialogue-list">${lines.length ? lines.map(({scene,sceneIndex,paragraph,paragraphIndex})=>`<article class="dialogue-row"><small>SÉQUENCE ${String(sceneIndex+1).padStart(2,"0")} · ${safeText(scene.location||scene.heading)}</small><input data-dialogue-field="character" data-scene-id="${safeText(scene.id)}" data-index="${paragraphIndex}" value="${safeText(paragraph.character||"")}" aria-label="Personnage"><textarea data-dialogue-field="text" data-scene-id="${safeText(scene.id)}" data-index="${paragraphIndex}" rows="3" aria-label="Réplique">${safeText(paragraph.text||"")}</textarea></article>`).join("") : '<div class="empty-state">Aucun dialogue pour le moment.</div>'}</div></section>`;
      } else if (writingView === "notes") {
        const notes = project.notes || [];
        container.innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">CARNET DE TRAVAIL</div><h2>Notes du projet</h2></div><button class="button button-outline" data-action="add-note">＋ Ajouter une note</button></div><div class="entity-grid">${notes.length ? notes.map((n) => `<article class="entity-card"><input class="note-title" data-note-title="${safeText(n.id)}" value="${safeText(n.title || "Note")}" aria-label="Titre de la note"><textarea data-note-text="${safeText(n.id)}" rows="5" aria-label="Contenu de la note">${safeText(n.text || "")}</textarea><button class="text-action" data-delete-note="${safeText(n.id)}">Supprimer la note</button></article>`).join("") : '<div class="empty-state">Aucune note pour le moment.</div>'}</div></div>`;
      } else {
        container.innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">HISTORIQUE DU SCÉNARIO</div><h2>Versions de travail</h2></div><button class="button button-outline" data-action="save-version">＋ Enregistrer une version</button></div><div class="version-list">${project.versions.length ? project.versions.map(v=>`<div class="version-row"><div><b>${safeText(v.name)}</b><small>${safeText(formatDate(v.createdAt))}</small></div><button class="row-action" data-restore-version="${safeText(v.id)}">Restaurer</button></div>`).join("") : '<div class="empty-state">Aucune version enregistrée.</div>'}</div></div>`;
      }
      return;
    }
    workbench.hidden = false;
    $("#writing-extra").innerHTML = "";
    const list = $("#scene-list");
    const scenes = project?.scenes || [];
    if (!scenes.length) {
      list.innerHTML = '<div class="empty-state">Pas encore de séquence.</div>';
      $("#scene-number").textContent = "Aucune séquence";
      $("#script-paper").innerHTML = '<div class="empty-state">Crée un projet et ajoute ta première séquence.</div>';
      $("#scene-inspector").textContent = "Ajoute une séquence pour commencer.";
      $("#scene-editor").innerHTML = "";
      return;
    }
    if (!scenes.some((scene) => scene.id === activeSceneId)) activeSceneId = scenes[0].id;
    const numberToggle = $("#scene-number-toggle");
    if (numberToggle) numberToggle.checked = project?.preferences?.sceneNumbers !== false;
    list.innerHTML = scenes.map((scene, index) => ({scene,index})).filter(({scene}) => `${scene.heading||""} ${scene.location||""} ${scene.paragraphs?.map(p=>p.text).join(" ")||""} ${scene.characters?.join(" ")||""}`.toLocaleLowerCase("fr-FR").includes(sceneFilter.toLocaleLowerCase("fr-FR"))).map(({scene,index}) => `<div class="scene-list-row"><button class="scene-row ${scene.id === activeSceneId ? "active" : ""}" data-scene-id="${safeText(scene.id)}"><small>${project?.preferences?.sceneNumbers === false ? "" : String(scene.number || index + 1).padStart(2, "0")}</small><span>${safeText(scene.location || scene.heading || "Séquence sans titre")}</span></button><button class="row-icon" title="Monter" data-move-scene="${safeText(scene.id)}" data-direction="-1">↑</button><button class="row-icon" title="Descendre" data-move-scene="${safeText(scene.id)}" data-direction="1">↓</button></div>`).join("") || '<div class="empty-state">Aucune séquence ne correspond à la recherche.</div>';
    const index = scenes.findIndex((scene) => scene.id === activeSceneId);
    const scene = scenes[index];
    $("#scene-number").textContent = `SÉQUENCE ${String(index + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
    const heading = scene.heading || [scene.intExt, scene.location, scene.timeOfDay].filter(Boolean).join(" — ") || "INT. DÉCOR À DÉFINIR — JOUR";
    const number = project?.preferences?.sceneNumbers === false ? "" : `<span class="scene-number">${String(scene.number || index + 1).padStart(2,"0")}</span> `;
    const paragraphs = Array.isArray(scene.paragraphs) ? scene.paragraphs : (scene.action ? [{ type: "action", text: scene.action }, ...(scene.dialogue ? [{ type: "dialogue", character: scene.character || "PERSONNAGE", text: scene.dialogue }] : [])] : []);
    const body = paragraphs.length ? paragraphs.map(renderParagraphPreview).join("") : '<p class="action-line">La scène est prête à être écrite.</p>';
    $("#script-paper").innerHTML = `<p class="slugline">${number}${safeText(heading)}</p>${body}`;
    const characters = project?.characters || [];
    const selectedCharacters = scene.characters || [];
    $("#scene-inspector").innerHTML = renderSceneInspector(scene, characters, selectedCharacters);
    $("#scene-editor").innerHTML = `<div class="editor-heading"><div><span class="panel-kicker">ÉDITION DE LA SÉQUENCE</span><strong>Paragraphes</strong></div><div class="paragraph-tools">${[["action","＋ Action"],["character","Personnage"],["dialogue","Dialogue"],["parenthetical","Parenthèse"],["transition","Transition"],["voiceover","Voix off"],["free","Texte libre"],["note","Note"]].map(([type,label])=>`<button class="row-action" data-add-paragraph="${type}">${label}</button>`).join("")}</div></div>${paragraphs.length ? paragraphs.map((paragraph, i) => `<div class="paragraph-edit"><select data-paragraph-type="${i}" aria-label="Type de paragraphe">${[["slugline","En-tête"],["action","Action"],["character","Personnage"],["dialogue","Dialogue"],["parenthetical","Parenthèse"],["transition","Transition"],["voiceover","Voix off"],["free","Texte libre"],["note","Note"]].map(([type,label])=>`<option value="${type}" ${paragraph.type===type?"selected":""}>${label}</option>`).join("")}</select>${["character","dialogue","voiceover"].includes(paragraph.type) ? `<input data-paragraph-character="${i}" value="${safeText(paragraph.character || "PERSONNAGE")}" aria-label="Nom du personnage">` : ""}<textarea data-paragraph-text="${i}" rows="${["dialogue","parenthetical"].includes(paragraph.type) ? 2 : 3}" aria-label="Texte du paragraphe">${safeText(paragraph.text || "")}</textarea><button class="row-icon danger" data-delete-paragraph="${i}" aria-label="Supprimer le paragraphe">×</button></div>`).join("") : '<div class="empty-state">Choisis un type de paragraphe pour commencer à écrire.</div>'}`;
  }

  function entityField(entity, collection, [label, key, type = "text", extra = ""]) {
    const value = entity[key] ?? "";
    const attrs = `data-entity-collection="${safeText(collection)}" data-entity-field="${safeText(key)}" data-id="${safeText(entity.id)}"`;
    if (type === "textarea") return `<label class="field ${extra === "wide" ? "field-wide" : ""}">${safeText(label)}<textarea ${attrs} rows="3">${safeText(value)}</textarea></label>`;
    if (type === "scene") return `<label class="field">${safeText(label)}<select ${attrs}><option value="">À associer</option>${(project?.scenes || []).map((scene, i) => `<option value="${safeText(scene.id)}" ${value === scene.id ? "selected" : ""}>${String(i+1).padStart(2,"0")} · ${safeText(scene.location || scene.heading || "Séquence")}</option>`).join("")}</select></label>`;
    if (type === "scenes") return `<label class="field field-wide">${safeText(label)}<select ${attrs} multiple size="4">${(project?.scenes || []).map((scene, i) => `<option value="${safeText(scene.id)}" ${(value || []).includes(scene.id) ? "selected" : ""}>${String(i+1).padStart(2,"0")} · ${safeText(scene.location || scene.heading || "Séquence")}</option>`).join("")}</select><small class="muted">Maintiens Ctrl (Windows) ou ⌘ (Mac) pour sélectionner plusieurs séquences.</small></label>`;
    if (type === "character") return `<label class="field">${safeText(label)}<select ${attrs}><option value="">À associer</option>${(project?.characters || []).map((character) => `<option value="${safeText(character.id)}" ${value === character.id ? "selected" : ""}>${safeText(character.name)}</option>`).join("")}</select></label>`;
    if (type === "cast") return `<label class="field">${safeText(label)}<select ${attrs}><option value="">À associer</option>${(project?.cast || []).map((person) => `<option value="${safeText(person.id)}" ${value === person.id ? "selected" : ""}>${safeText([person.firstName,person.lastName].filter(Boolean).join(" ") || "Artiste à nommer")}</option>`).join("")}</select></label>`;
    if (type === "cast") return `<label class="field">${safeText(label)}<select ${attrs}><option value="">À associer</option>${(project?.cast || []).map((person) => `<option value="${safeText(person.id)}" ${value === person.id ? "selected" : ""}>${safeText([person.firstName,person.lastName].filter(Boolean).join(" ") || "Artiste à nommer")}</option>`).join("")}</select></label>`;
    if (type === "location") return `<label class="field">${safeText(label)}<select ${attrs}><option value="">À associer</option>${(project?.locations || []).map((location) => `<option value="${safeText(location.id)}" ${value === location.id ? "selected" : ""}>${safeText(location.name)}</option>`).join("")}</select></label>`;
    return `<label class="field">${safeText(label)}<input ${type === "number" ? 'type="number" min="0"' : ""} ${attrs} value="${safeText(value)}" placeholder="${safeText(extra)}"></label>`;
  }

  function renderEntityPanel(collection, title, action, fields, intro = "") {
    const list = project?.[collection] || [];
    return `<section class="panel entity-panel"><div class="section-heading"><div><div class="panel-kicker">${safeText(title.toLocaleUpperCase("fr-FR"))}</div><h2>${safeText(title)}</h2></div><button class="button button-outline" data-action="${safeText(action)}">＋ Ajouter</button></div>${intro ? `<p class="muted small-copy">${safeText(intro)}</p>` : ""}<div class="entity-grid">${list.length ? list.map((entity, index) => `<article class="entity-card"><div class="editor-heading"><span class="act-index">${String(index+1).padStart(2,"0")}</span><button class="row-icon danger" data-delete-entity="${safeText(collection)}" data-id="${safeText(entity.id)}" aria-label="Supprimer">×</button></div><div class="form-grid">${fields.map((field) => entityField(entity, collection, field)).join("")}</div></article>`).join("") : '<div class="empty-state">Aucune fiche pour le moment.</div>'}</div></section>`;
  }

  const SHOT_COLUMNS = [["Séquence","sceneId","scene"],["Vignette","storyboardId","storyboard"],["Ordre de tournage","shootOrder"],["Description","description"],["Valeur","shotSize"],["Angle","angle"],["Axe","axis"],["Mouvement","movement"],["Caméra","camera"],["Optique","lens"],["Focale","focalLength"],["Cadence","frameRate"],["Diaphragme","aperture"],["ISO","iso"],["Shutter","shutter"],["Filtre ND","ndFilter"],["Balance des blancs","whiteBalance"],["Durée (s)","duration","number"],["Décor","location"],["Personnages","characters"],["Dialogue / action","dialogue","textarea"],["Lumière","lighting"],["Son","sound"],["Matériel spécifique","equipmentNotes"],["Notes de réalisation","directionNotes","textarea"],["Observations","notes","textarea"]];

  function shotCell(shot, [label, key, type = "text"]) {
    const attrs = `data-shot-field="${key}" data-id="${safeText(shot.id)}" aria-label="${safeText(label)}"`;
    if (key === "sceneId") return `<td><select ${attrs}><option value="">À relier</option>${(project?.scenes || []).map((scene, i) => `<option value="${safeText(scene.id)}" ${shot.sceneId === scene.id ? "selected" : ""}>${String(i+1).padStart(2,"0")} · ${safeText(scene.location || scene.heading)}</option>`).join("")}</select></td>`;
    if (key === "storyboardId") return `<td><select ${attrs}><option value="">Sans vignette</option>${(project?.storyboard || []).map((frame, i) => `<option value="${safeText(frame.id)}" ${shot.storyboardId === frame.id ? "selected" : ""}>V${String(i+1).padStart(2,"0")}${frame.description ? ` · ${safeText(frame.description.slice(0,40))}` : ""}</option>`).join("")}</select></td>`;
    if (type === "textarea") return `<td><textarea ${attrs} rows="2">${safeText(shot[key] || "")}</textarea></td>`;
    return `<td><input ${type === "number" ? 'type="number" min="0" step="0.1"' : ""} ${attrs} value="${safeText(shot[key] || "")}"></td>`;
  }

  function renderNarrative() {
    const tabs = [["structure", "Structure"], ["intrigues", "Intrigues"], ["personnages", "Personnages"], ["relations", "Relations"], ["chronologie", "Chronologie"], ["lieux", "Lieux"], ["thematiques", "Thématiques"]];
    $("#narrative-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${narrativeView === id ? "active" : ""}" data-narrative-view="${id}">${label}</button>`).join("");
    const narrativeAction = $("#page-narration .page-heading [data-action]");
    if (narrativeAction) {
      const actions = { structure: ["add-act", "＋ Ajouter un acte"], personnages: ["add-character", "＋ Ajouter un personnage"], intrigues: ["add-plot", "＋ Ajouter une intrigue"], relations: ["add-relation", "＋ Ajouter une relation"], chronologie: ["add-timeline", "＋ Ajouter un repère"], lieux: ["add-location", "＋ Ajouter un lieu"], thematiques: ["add-theme", "＋ Ajouter une thématique"] };
      [narrativeAction.dataset.action, narrativeAction.textContent] = actions[narrativeView];
    }
    if (!project) { $("#narrative-content").innerHTML = '<div class="panel empty-module"><h2>Le récit attend son projet.</h2><p class="muted">Crée un projet avant de structurer les actes, intrigues et personnages.</p><button class="button button-gold" data-action="new">Créer un projet</button></div>'; return; }
    const p = project || blankProject();
    if (narrativeView === "structure") {
      $("#narrative-content").innerHTML = `<div class="panel"><div class="panel-kicker">MODÈLES FACULTATIFS</div><h2>Structure de départ</h2><p class="muted small-copy">Un modèle remplace les actes présents sans supprimer les séquences.</p><div class="template-actions"><button class="button button-outline" data-action="template-3">Trois actes</button><button class="button button-outline" data-action="template-5">Cinq actes</button><button class="button button-outline" data-action="template-hero">Voyage du héros</button><button class="button button-outline" data-action="template-nonlinear">Structure non linéaire</button><button class="button button-outline" data-action="template-free">Structure libre</button></div></div><div class="section-heading"><div><div class="panel-kicker">ARC NARRATIF</div><h2>Cartes narratives</h2></div><button class="button button-outline" data-action="add-act">＋ Ajouter un acte</button></div><div class="entity-grid">${p.acts.map((act, i) => `<article class="entity-card act-edit-card"><div class="editor-heading"><span class="act-index">ACTE ${String(i + 1).padStart(2, "0")}</span><div><button class="row-icon" title="Monter" data-move-entity="act" data-id="${safeText(act.id)}" data-direction="-1">↑</button><button class="row-icon" title="Descendre" data-move-entity="act" data-id="${safeText(act.id)}" data-direction="1">↓</button><button class="row-icon danger" title="Supprimer" data-delete-entity="acts" data-id="${safeText(act.id)}">×</button></div></div><div class="form-grid">${entityField(act,"acts",["Titre","title"])}${entityField(act,"acts",["Résumé","summary","textarea"])}${entityField(act,"acts",["Objectif dramatique","objective","textarea"])}${entityField(act,"acts",["Conflit","conflict","textarea"])}${entityField(act,"acts",["Personnage","characterId","character"])}${entityField(act,"acts",["Lieu","location","text"])}${entityField(act,"acts",["Époque","era","text"])}${entityField(act,"acts",["Séquences associées","sceneIds","scenes"])}${entityField(act,"acts",["Durée estimée","duration","text","Ex. 10 min"])}</div><small class="muted">${p.scenes.filter((s) => s.actId === act.id).length} séquence(s) associée(s)</small></article>`).join("") || '<div class="empty-state">Choisis un modèle ou ajoute ton premier acte.</div>'}</div>`;
    } else if (narrativeView === "personnages") {
      $("#narrative-content").innerHTML = renderEntityPanel("characters","Personnages de fiction","add-character",[["Nom","name"],["Prénom","firstName"],["Âge","age"],["Importance du rôle","importance"],["Description physique","physicalDescription","textarea"],["Description psychologique","psychologicalDescription","textarea"],["Personnalité","personality","textarea"],["Passé","backstory","textarea"],["Objectif","goal","textarea"],["Motivation","motivation","textarea"],["Peurs","fears","textarea"],["Forces","strengths","textarea"],["Faiblesses","weaknesses","textarea"],["Conflit intérieur","internalConflict","textarea"],["Conflit extérieur","externalConflict","textarea"],["Évolution dramatique","arc","textarea"],["Costumes","costumes","textarea"],["Accessoires","props","textarea"],["Maquillage","makeup"],["Coiffure","hair"],["Comédien associé","castId","cast"],["Observations","notes","textarea"]],"Personnages de fiction. Les comédiens réels se gèrent séparément dans Réalisation → Casting.");
    } else if (narrativeView === "intrigues") {
      $("#narrative-content").innerHTML = renderEntityPanel("plots","Lignes narratives","add-plot",[["Titre","title"],["Type d’intrigue","type"],["Enjeu","stakes","textarea"],["Résumé","summary","textarea"],["Obstacle","obstacle","textarea"],["Révélation","revelation","textarea"],["Retournement","reversal","textarea"],["Résolution","resolution","textarea"],["Séquence repère","sceneId","scene"]]);
    } else if (narrativeView === "relations") {
      $("#narrative-content").innerHTML = renderEntityPanel("relations","Relations entre personnages","add-relation",[["Personnage A","characterA","character"],["Type de relation","label"],["Personnage B","characterB","character"],["Évolution / observations","notes","textarea"]]);
    } else if (narrativeView === "chronologie") {
      $("#narrative-content").innerHTML = renderEntityPanel("timeline","Chronologie","add-timeline",[["Événement","label"],["Type de repère","type"],["Ordre chronologique","chronologicalOrder","number"],["Ordre narratif","narrativeOrder","number"],["Date ou moment","when"],["Séquence associée","sceneId","scene"],["Description","description","textarea"]],"Distingue l’ordre des événements de l’ordre dans lequel le récit les révèle.");
    } else if (narrativeView === "lieux") {
      $("#narrative-content").innerHTML = renderEntityPanel("locations","Lieux et décors","add-location",[["Nom du lieu","name"],["Nom du décor","setName"],["Intérieur / extérieur","intExt"],["Adresse","address"],["Code postal","postalCode"],["Ville","city"],["Contact","contact"],["Accès","access","textarea"],["Stationnement","parking","textarea"],["Contraintes horaires","hours","textarea"],["Contraintes techniques","constraints","textarea"],["Autorisations nécessaires","permissions","textarea"],["Séquence repère","sceneId","scene"],["Observations","notes","textarea"]]);
    } else if (narrativeView === "thematiques") {
      $("#narrative-content").innerHTML = renderEntityPanel("themes","Thématiques","add-theme",[["Thème","title"],["Note","notes","textarea"]],"Les thématiques sont partagées avec le dossier artistique du Studio.");
    } else {
      $("#narrative-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">TEMPS DU RÉCIT</div><h2>Chronologie</h2></div><button class="button button-outline" data-action="add-timeline">＋ Ajouter un repère</button></div><div class="timeline-list">${p.timeline.length ? p.timeline.map((item, i) => `<article class="timeline-row"><span class="timeline-index">${String(i + 1).padStart(2, "0")}</span><label class="field">Repère<input data-timeline-field="label" data-id="${safeText(item.id)}" value="${safeText(item.label || "")}"></label><label class="field">Moment<input data-timeline-field="when" data-id="${safeText(item.id)}" value="${safeText(item.when || "")}" placeholder="Ex. Avant la séquence 3"></label><label class="field">Événement<textarea data-timeline-field="description" data-id="${safeText(item.id)}" rows="2">${safeText(item.description || "")}</textarea></label><button class="row-icon danger" data-delete-timeline="${safeText(item.id)}" aria-label="Supprimer">×</button></article>`).join("") : '<div class="empty-state">Ajoute les événements dans leur ordre narratif.</div>'}</div>`;
    }
  }

  function renderRealisation() {
    const tabs = [["storyboard", "Storyboard"], ["decoupage", "Découpage technique"], ["plans", "Liste des plans"], ["casting", "Casting"], ["equipe", "Équipe"], ["direction", "Direction artistique"], ["lumiere", "Lumière"], ["son", "Son"], ["lieux", "Lieux"], ["materiel", "Matériel"], ["references", "Références visuelles"]];
    $("#realisation-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${realisationView === id ? "active" : ""}" data-realisation-view="${id}">${label}</button>`).join("");
    const realisationAction = $("#page-realisation .page-heading [data-action]");
    if (realisationAction) {
      const actions = { decoupage: ["add-shot", "＋ Ajouter un plan"], plans: ["add-shot", "＋ Ajouter un plan"], storyboard: ["add-board-frame", "＋ Ajouter une vignette"], casting: ["add-cast", "＋ Ajouter un comédien"], equipe: ["add-crew", "＋ Ajouter un technicien"], direction: ["add-prop", "＋ Ajouter un accessoire"], lumiere: ["edit-lighting", "Modifier les réglages"], son: ["edit-sound", "Modifier les réglages"], lieux: ["add-location", "＋ Ajouter un lieu"], materiel: ["add-equipment", "＋ Ajouter du matériel"], references: ["add-board-frame", "＋ Ajouter une référence"] };
      [realisationAction.dataset.action, realisationAction.textContent] = actions[realisationView];
      realisationAction.hidden = ["lumiere", "son", "references"].includes(realisationView);
    }
    if (!project) { $("#realisation-content").innerHTML = '<div class="panel empty-module"><h2>Prépare un projet pour le tournage.</h2><p class="muted">Les plans, lieux, vignettes et éléments de matériel seront reliés à ses séquences.</p><button class="button button-gold" data-action="new">Créer un projet</button></div>'; return; }
    const p = project || blankProject();
    if (realisationView === "decoupage") {
      const columns = Array.isArray(p.preferences?.visibleShotColumns) ? SHOT_COLUMNS.filter(([,key]) => p.preferences.visibleShotColumns.includes(key)) : SHOT_COLUMNS;
      const headers = columns.map(([label]) => `<th>${safeText(label)}</th>`).join("");
      const rows = p.shots.length ? p.shots.map((shot, i) => `<tr><td>${String(i+1).padStart(2,"0")}</td>${columns.map((column) => shotCell(shot,column)).join("")}<td><button class="row-icon" data-move-entity="shots" data-id="${safeText(shot.id)}" data-direction="-1" aria-label="Monter">↑</button><button class="row-icon" data-move-entity="shots" data-id="${safeText(shot.id)}" data-direction="1" aria-label="Descendre">↓</button><button class="row-icon" data-duplicate-shot="${safeText(shot.id)}" aria-label="Dupliquer le plan">＋</button><button class="row-icon danger" data-delete-shot="${safeText(shot.id)}" aria-label="Supprimer le plan">×</button></td></tr>`).join("") : `<tr><td colspan="${columns.length+2}" class="empty-cell">Aucun plan. Ajoute le premier pour l’associer à une séquence.</td></tr>`;
      $("#realisation-content").innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">TABLEAU DE PRÉPARATION</div><h2>Découpage technique</h2></div><div class="heading-actions"><button class="button button-outline" data-action="export-shots-csv">Exporter CSV</button><button class="button button-outline" data-action="print-shots">Imprimer / PDF</button><button class="button button-gold" data-action="add-shot">＋ Ajouter un plan</button></div></div><p class="muted small-copy">Chaque ligne est un plan. Les séquences, personnages, lieux et besoins techniques restent rattachés au même projet.</p><details class="column-picker"><summary>Choisir les colonnes affichées</summary><div>${SHOT_COLUMNS.map(([label,key]) => `<label><input type="checkbox" data-shot-column="${safeText(key)}" ${(columns.some(([,visibleKey])=>visibleKey===key))?"checked":""}> ${safeText(label)}</label>`).join("")}</div></details><div class="table-wrap"><table class="data-table wide-data-table"><thead><tr><th>#</th>${headers}<th>Actions</th></tr></thead><tbody>${rows}</tbody></table></div></div>`;
    } else if (realisationView === "storyboard") {
      $("#realisation-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">IMAGES DE RÉFÉRENCE</div><h2>Storyboard</h2></div><div class="heading-actions"><button class="button button-outline" data-action="print-storyboard">Imprimer / PDF</button><button class="button button-gold" data-action="add-board-frame">＋ Ajouter une vignette</button></div></div><p class="muted small-copy">Les images sont conservées dans le JSON du projet. Limite par image : 2,5 Mo.</p><div class="storyboard-grid">${p.storyboard.length ? p.storyboard.map((frame, i) => `<article class="board-card"><div class="editor-heading"><span class="act-index">VIGNETTE ${String(i+1).padStart(2,"0")}</span><div><button class="row-icon" data-move-entity="storyboard" data-id="${safeText(frame.id)}" data-direction="-1" aria-label="Monter">↑</button><button class="row-icon" data-move-entity="storyboard" data-id="${safeText(frame.id)}" data-direction="1" aria-label="Descendre">↓</button><button class="row-icon danger" data-delete-entity="storyboard" data-id="${safeText(frame.id)}" aria-label="Supprimer">×</button></div></div>${frame.image ? `<img src="${frame.image}" alt="Vignette ${i + 1}">` : '<div class="board-placeholder">＋</div>'}<label class="file-pick">Importer une image<input type="file" accept="image/*" data-board-image="${safeText(frame.id)}" hidden></label>${entityField(frame,"storyboard",["Séquence","sceneId","scene"])}${entityField(frame,"storyboard",["Plan lié","shotId"])}${entityField(frame,"storyboard",["Description","description","textarea"])}${entityField(frame,"storyboard",["Valeur de plan","shotSize"])}${entityField(frame,"storyboard",["Angle","angle"])}${entityField(frame,"storyboard",["Mouvement caméra","movement"])}${entityField(frame,"storyboard",["Durée estimée","duration","text","Ex. 4 s"])}${entityField(frame,"storyboard",["Dialogue / action","dialogue","textarea"])}${entityField(frame,"storyboard",["Observations","notes","textarea"])}</article>`).join("") : '<div class="empty-state">Aucune vignette de storyboard.</div>'}</div>`;
    } else if (realisationView === "plans") {
      const sorted = [...p.shots].sort((a,b) => shotSort === "sceneId" ? p.scenes.findIndex(scene => scene.id === a.sceneId) - p.scenes.findIndex(scene => scene.id === b.sceneId) : String(a[shotSort] || "").localeCompare(String(b[shotSort] || ""),"fr",{numeric:true}));
      $("#realisation-content").innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">GÉNÉRÉE DEPUIS LE DÉCOUPAGE</div><h2>Liste des plans</h2></div><label class="field">Classer par<select id="shot-sort"><option value="sceneId" ${shotSort === "sceneId" ? "selected" : ""}>Séquence</option><option value="location" ${shotSort === "location" ? "selected" : ""}>Décor</option><option value="shotSize" ${shotSort === "shotSize" ? "selected" : ""}>Valeur de plan</option><option value="equipmentNotes" ${shotSort === "equipmentNotes" ? "selected" : ""}>Matériel</option><option value="characters" ${shotSort === "characters" ? "selected" : ""}>Personnage</option><option value="shootOrder" ${shotSort === "shootOrder" ? "selected" : ""}>Ordre de tournage</option></select></label></div><div class="export-actions"><button class="button button-outline" data-action="export-shots-csv">Exporter CSV</button><button class="button button-outline" data-action="print-shots">Imprimer / PDF</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Plan</th><th>Séquence</th><th>Décor</th><th>Valeur</th><th>Personnages</th><th>Matériel</th></tr></thead><tbody>${sorted.length ? sorted.map((shot,i)=>`<tr><td>${String(i+1).padStart(2,"0")} · ${safeText(shot.title||"Plan à préciser")}</td><td>${safeText(p.scenes.find(s=>s.id===shot.sceneId)?.location||"À relier")}</td><td>${safeText(shot.location||"")}</td><td>${safeText(shot.shotSize||"")}</td><td>${safeText(shot.characters||"")}</td><td>${safeText(shot.equipmentNotes||"")}</td></tr>`).join("") : '<tr><td colspan="6" class="empty-cell">Le découpage est vide. Ajoute des plans pour générer la liste.</td></tr>'}</tbody></table></div></div>`;
    } else if (realisationView === "casting") {
      $("#realisation-content").innerHTML = renderEntityPanel("cast","Casting · artistes réels","add-cast",[["Nom","lastName"],["Prénom","firstName"],["Personnage joué","characterId","character"],["Photographie (lien local/URL)","photo"],["Téléphone / courriel","contact"],["Disponibilités","availability","textarea"],["Observations","notes","textarea"]],"Coordonnées facultatives conservées localement. Elles ne seront exportées que si tu coches cette catégorie.");
    } else if (realisationView === "equipe") {
      $("#realisation-content").innerHTML = renderEntityPanel("crew","Équipe technique","add-crew",[["Nom","lastName"],["Prénom","firstName"],["Département","department"],["Fonction","role"],["Responsabilités","responsibilities","textarea"],["Contact facultatif","contact"],["Disponibilités","availability","textarea"],["Observations","notes","textarea"]],"Les coordonnées de l’équipe restent privées dans le projet natif.");
    } else if (["direction","lumiere","son"].includes(realisationView)) {
      const group = realisationView === "direction" ? "artisticDirection" : realisationView === "lumiere" ? "lighting" : "sound";
      const title = realisationView === "direction" ? "Direction artistique" : realisationView === "lumiere" ? "Lumière" : "Son";
      const specs = realisationView === "direction" ? [["Moodboard / ambiance","moodboard"],["Palette de couleurs","palette"],["Décors","sets"],["Costumes","costumes"],["Accessoires","props"],["Maquillage","makeup"],["Coiffure","hair"],["Notes artistiques","notes"]] : realisationView === "lumiere" ? [["Ambiance","mood"],["Direction","direction"],["Sources","sources"],["Température de couleur","temperature"],["Contraste","contrast"],["Matériel","equipment"],["Références","references"],["Notes","notes"]] : [["Dialogues","dialogues"],["Ambiances","ambiences"],["Bruitages","effects"],["Musiques","music"],["Voix off","voiceover"],["Sons spécifiques","specific"],["Matériel","equipment"],["Notes","notes"]];
      $("#realisation-content").innerHTML = `<div class="panel"><div class="panel-kicker">PRÉPARATION ARTISTIQUE</div><h2>${title}</h2><p class="muted small-copy">Ces choix sont enregistrés avec le projet et exportables vers Production Tools.</p><div class="form-grid">${specs.map(([label,key])=>`<label class="field field-wide">${label}<textarea rows="4" data-setting-group="${group}" data-setting-key="${key}">${safeText(p[group]?.[key]||"")}</textarea></label>`).join("")}</div></div>${realisationView === "direction" ? renderEntityPanel("props","Accessoires","add-prop",[["Désignation","name"],["Marque / modèle","model"],["Quantité","quantity","number"],["Séquence associée","sceneId","scene"],["Observations","notes","textarea"]]) + renderEntityPanel("costumes","Costumes","add-costume",[["Désignation","name"],["Personnage","characterId","character"],["Séquence associée","sceneId","scene"],["Observations","notes","textarea"]]) : ""}`;
    } else if (realisationView === "references") {
      $("#realisation-content").innerHTML = `<div class="panel"><div class="panel-kicker">BIBLIOTHÈQUE VISUELLE</div><h2>Références de mise en scène</h2><p class="muted small-copy">Garde ici des descriptions, liens ou sources de références visuelles. Les fichiers images sont ajoutés au storyboard.</p><div class="form-grid">${[["Cinéma","films"],["Photographie","image"],["Musique","music"],["Moodboards","visual"]].map(([label,key])=>`<label class="field field-wide">${label}<textarea rows="5" data-reference-field="${key}">${safeText(p.references?.[key]||"")}</textarea></label>`).join("")}</div></div>`;
    } else if (realisationView === "lieux") {
      $("#realisation-content").innerHTML = renderEntityPanel("locations","Lieux de tournage","add-location",[["Nom du lieu","name"],["Nom du décor","setName"],["Intérieur / extérieur","intExt"],["Adresse","address"],["Code postal","postalCode"],["Ville","city"],["Lien cartographique","mapLink"],["Contact","contact"],["Accès","access","textarea"],["Stationnement","parking","textarea"],["Contraintes horaires","hours","textarea"],["Contraintes techniques","constraints","textarea"],["Autorisations nécessaires","permissions","textarea"],["Séquence associée","sceneId","scene"],["Observations","notes","textarea"]]);
    } else {
      $("#realisation-content").innerHTML = renderEntityPanel("equipment","Matériel","add-equipment",[["Catégorie","category"],["Désignation","name"],["Marque","brand"],["Modèle","model"],["Quantité","quantity","number"],["Responsable","owner"],["Séquence associée","sceneId","scene"],["Plan associé","shotId"],["Observations","notes","textarea"]]);
    }
  }

  function renderRobot() {
    const tabs = [["analyse", "Analyse"], ["continuite", "Continuité"], ["personnages", "Personnages"], ["dialogues", "Dialogues"], ["rapports", "Rapports"], ["suggestions", "Pistes de travail"]];
    $("#robot-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${robotView === id ? "active" : ""}" data-robot-view="${id}">${label}</button>`).join("");
    if (!project) { $("#robot-content").innerHTML = '<div class="panel empty-module"><h2>Aucun projet à relire.</h2><p class="muted">Le Robot appliquera des contrôles déterministes aux informations saisies.</p><button class="button button-gold" data-action="new">Créer un projet</button></div>'; return; }
    const audit = project.lastAudit;
    const scenes = project.scenes;
    const paragraphs = scenes.flatMap((scene, sceneIndex) => (scene.paragraphs || []).map((paragraph) => ({ scene, sceneIndex, paragraph })));
    const dialogueRows = paragraphs.filter(({ paragraph }) => ["dialogue", "voiceover"].includes(paragraph.type));
    const wordCount = paragraphs.map(({ paragraph }) => paragraph.text || "").join(" ").trim().split(/\s+/).filter(Boolean).length;
    const dialogueByCharacter = Object.entries(dialogueRows.reduce((counts, row) => { const name = row.paragraph.character || "Personnage non nommé"; counts[name] = (counts[name] || 0) + 1; return counts; }, {})).sort((a,b) => b[1]-a[1]);
    if (robotView === "analyse") {
      const interior = scenes.filter(scene => String(scene.intExt || "").includes("INT")).length;
      const exterior = scenes.filter(scene => String(scene.intExt || "").includes("EXT")).length;
      const day = scenes.filter(scene => scene.timeOfDay === "JOUR").length;
      const night = scenes.filter(scene => scene.timeOfDay === "NUIT").length;
      const repetitions = new Map();
      const words = paragraphs.map(({paragraph}) => paragraph.text || "").join(" ").toLocaleLowerCase("fr-FR").match(/[\p{L}]{5,}/gu) || [];
      for (const word of words) repetitions.set(word, (repetitions.get(word)||0)+1);
      const repeated = [...repetitions].filter(([,count])=>count>=5).sort((a,b)=>b[1]-a[1]).slice(0,8);
      const cards = [[scenes.length,"Séquences"],[project.characters.length,"Personnages"],[dialogueRows.length,"Répliques / voix"],[wordCount,"Mots de scénario"],[project.shots.length,"Plans"],[project.locations.length,"Lieux"]];
      $("#robot-content").innerHTML = `<div class="robot-grid">${cards.map(([value,title])=>`<article class="panel robot-card"><span class="act-index">ANALYSE LOCALE</span><strong>${String(value).padStart(2,"0")}</strong><p>${title}</p></article>`).join("")}</div><div class="two-column"><section class="panel"><div class="panel-kicker">RÉPARTITION DES SÉQUENCES</div><h2>Repères de tournage</h2><div class="progress-list"><div class="progress-row"><span>INT. / INT.-EXT.</span><small>${interior}</small></div><div class="progress-row"><span>EXT. / INT.-EXT.</span><small>${exterior}</small></div><div class="progress-row"><span>JOUR</span><small>${day}</small></div><div class="progress-row"><span>NUIT</span><small>${night}</small></div></div></section><section class="panel"><div class="panel-kicker">RÉPÉTITIONS POSSIBLES</div><h2>Mots fréquents</h2><p class="muted small-copy">Mots de cinq lettres ou plus présents au moins cinq fois; vérifie le contexte avant toute modification.</p>${repeated.length ? repeated.map(([word,count])=>`<div class="progress-row audit-row"><span>${safeText(word)}</span><small>${count} occurrences</small></div>`).join("") : '<div class="empty-state">Aucune répétition fréquente détectée.</div>'}</section></div><div class="panel audit-callout"><h2>Contrôles des champs et associations</h2><p class="muted small-copy">Décors, moments, contenu des scènes, personnages liés, plans associés et lieux renseignés.</p><button class="button button-gold" data-action="run-audit">Lancer les contrôles</button></div>`;
    } else if (robotView === "continuite") {
      $("#robot-content").innerHTML = `<div class="panel"><div class="panel-kicker">RACCORDS DÉCLARÉS</div><h2>Points à vérifier</h2><p class="muted small-copy">Les liens manquants sont signalés automatiquement. Les raccords de costumes, accessoires, décor et chronologie demandent une vérification humaine.</p>${audit?.checks?.length ? audit.checks.map((item) => `<div class="audit-row ${item.level}"><span>${item.level === "ok" ? "✓" : "△"}</span><div><b>${safeText(item.title)}</b><small>${safeText(item.detail)}</small></div></div>`).join("") : '<div class="empty-state">Lance les contrôles locaux pour afficher les points à vérifier.</div>'}<button class="button button-outline" data-action="run-audit">Actualiser les contrôles</button></div>`;
    } else if (robotView === "personnages") {
      const rows = project.characters.map(character => { const linkedScenes = scenes.filter(scene => (scene.characters||[]).includes(character.id)|| (scene.characters||[]).includes(character.name)); const lines = dialogueRows.filter(({paragraph})=>paragraph.character===character.name).length; return {character,linkedScenes,lines}; });
      $("#robot-content").innerHTML = `<div class="panel"><div class="panel-kicker">SUIVI DES PERSONNAGES</div><h2>Présence et répliques</h2><div class="table-wrap"><table class="data-table"><thead><tr><th>Personnage</th><th>Séquences associées</th><th>Répliques / voix</th><th>Objectif</th><th>Arc dramatique</th></tr></thead><tbody>${rows.length?rows.map(({character,linkedScenes,lines})=>`<tr><td>${safeText(character.name||"Sans nom")}</td><td>${linkedScenes.map(scene=>safeText(scene.location||scene.heading)).join(" · ")||"Aucune séquence liée"}</td><td>${lines}</td><td>${safeText(character.goal||"")}</td><td>${safeText(character.arc||"")}</td></tr>`).join(""):'<tr><td colspan="5" class="empty-cell">Aucune fiche personnage.</td></tr>'}</tbody></table></div></div>`;
    } else if (robotView === "dialogues") {
      $("#robot-content").innerHTML = `<div class="two-column"><section class="panel"><div class="panel-kicker">RÉPARTITION DES RÉPLIQUES</div><h2>Voix du scénario</h2>${dialogueByCharacter.length?dialogueByCharacter.map(([name,count])=>`<div class="progress-row"><span>${safeText(name)}</span><small>${count} réplique(s)</small></div>`).join(""):'<div class="empty-state">Aucun dialogue ou voix off saisi.</div>'}</section><section class="panel"><div class="panel-kicker">SÉQUENCES SANS PAROLE</div><h2>Scènes silencieuses</h2>${scenes.filter(scene=>!(scene.paragraphs||[]).some(paragraph=>["dialogue","voiceover"].includes(paragraph.type))).map((scene,index)=>`<div class="audit-row"><span>${String(index+1).padStart(2,"0")}</span><div><b>${safeText(scene.heading||scene.location||"Séquence")}</b><small>${safeText(scene.summary||"Aucun résumé")}</small></div></div>`).join("")||'<div class="empty-state">Toutes les séquences contiennent une parole.</div>'}</section></div><div class="panel"><div class="section-heading"><div><div class="panel-kicker">TEXTE ÉDITABLE À LA SOURCE</div><h2>Dialogues du projet</h2></div><button class="button button-outline" data-page-link="ecriture">Ouvrir l’écriture</button></div>${dialogueRows.map(({scene,sceneIndex,paragraph})=>`<div class="audit-row"><span>${String(sceneIndex+1).padStart(2,"0")}</span><div><b>${safeText(paragraph.character||"Personnage")}</b><small>${safeText(paragraph.text||"")}</small></div></div>`).join("")||'<div class="empty-state">Aucune réplique à afficher.</div>'}</div>`;
    } else if (robotView === "rapports") {
      $("#robot-content").innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">RAPPORT DE PROJET</div><h2>${audit ? `Rapport du ${safeText(formatDate(audit.createdAt))}` : "Rapport à créer"}</h2></div><button class="button button-outline" data-action="print-report">Imprimer le rapport / PDF</button></div><div class="report-summary"><span>${scenes.length} séquences</span><span>${project.characters.length} personnages</span><span>${dialogueRows.length} répliques</span><span>${project.shots.length} plans</span><span>${project.locations.length} lieux</span></div>${audit?.checks?.length ? audit.checks.map((item) => `<div class="audit-row ${item.level}"><span>${item.level === "ok" ? "✓" : "△"}</span><div><b>${safeText(item.title)}</b><small>${safeText(item.detail)}</small></div></div>`).join("") : '<div class="empty-state">Lance les contrôles pour compléter ce rapport.</div>'}</div>`;
    } else {
      const ideas = [];
      if (!project.logline.trim()) ideas.push(["Pitch", "En une phrase, qui est le personnage principal, que veut-il, et quel obstacle s’y oppose ?"]);
      if (!project.acts.length) ideas.push(["Structure", "Choisis quelques étapes qui font évoluer la situation; aucun modèle n’est obligatoire."]);
      if (scenes.some(scene=>!scene.actId)) ideas.push(["Rattacher les séquences", "Relie chaque séquence à un acte si ce classement t’aide à lire le rythme."]);
      if (project.characters.some(character=>!(scenes||[]).some(scene=>(scene.characters||[]).includes(character.id)))) ideas.push(["Personnages", "Vérifie quelles fiches doivent apparaître dans au moins une séquence."]);
      if (project.shots.some(shot=>!shot.sceneId)) ideas.push(["Découpage", "Associe les plans à une séquence pour générer une liste de tournage exploitable."]);
      if (!project.locations.length) ideas.push(["Lieux", "Recense les lieux de tournage et les contraintes pratiques connues."]);
      $("#robot-content").innerHTML = `<div class="panel"><div class="panel-kicker">PISTES DE TRAVAIL LOCALES</div><h2>À explorer quand tu le souhaites</h2><p class="muted small-copy">Ces questions reposent seulement sur les champs présents. Elles ne réécrivent jamais ton scénario.</p>${ideas.length?ideas.map(([title,text])=>`<div class="audit-row"><span>→</span><div><b>${safeText(title)}</b><small>${safeText(text)}</small></div></div>`).join(""):'<div class="empty-state">Aucune piste administrative immédiate. Tu peux reprendre l’écriture ou approfondir la mise en scène.</div>'}</div>`;
    }
  }

  function renderAll() {
    renderHeader();
    renderRecent();
    renderStudio();
    renderWriting();
    renderNarrative();
    renderRealisation();
    renderRobot();
  }

  function openProjectDialog(values = {}) {
    const dialog = $("#project-dialog");
    const form = $("#project-form");
    form.reset();
    for (const [key, value] of Object.entries(values)) {
      if (form.elements[key]) form.elements[key].value = value;
    }
    if (project && values.id === project.id) dialog.dataset.editing = "true";
    else delete dialog.dataset.editing;
    dialog.showModal();
    setTimeout(() => form.elements.title.focus(), 0);
  }

  function createScene() {
    if (!project) { notify("Crée d’abord un projet pour ajouter une séquence."); openProjectDialog(); return; }
    const scene = { id: makeId(), number: project.scenes.length + 1, heading: "INT. DÉCOR À DÉFINIR — JOUR", intExt: "INT.", location: "Décor à définir", timeOfDay: "JOUR", action: "", summary: "", paragraphs: [], characters: [], duration: "", actId: project.acts[0]?.id || null, notes: "" };
    project.scenes.push(scene);
    activeSceneId = scene.id;
    saveProject({ quiet: true });
    renderAll();
    showPage("ecriture");
    notify("Séquence ajoutée au projet.");
  }

  function createCharacter() {
    if (!project) { notify("Crée d’abord un projet pour ajouter un personnage."); openProjectDialog(); return; }
    const name = window.prompt("Nom du personnage :");
    if (!name?.trim()) return;
    project.characters.push({ id: makeId(), name: name.trim(), firstName: "", age: "", importance: "Secondaire", description: "", physicalDescription: "", psychologicalDescription: "", personality: "", backstory: "", goal: "", motivation: "", fears: "", strengths: "", weaknesses: "", internalConflict: "", externalConflict: "", arc: "", costumes: "", props: "", makeup: "", hair: "", notes: "" });
    saveProject({ quiet: true });
    renderAll();
    notify(`${name.trim()} ajouté aux personnages.`);
  }

  function createShot() {
    if (!project) { notify("Crée d’abord un projet pour ajouter un plan."); openProjectDialog(); return; }
    project.shots.push({ id: makeId(), title: "", shootOrder: project.shots.length + 1, storyboardId: "", description: "", shotSize: "", angle: "", axis: "", movement: "", camera: "", lens: "", focalLength: "", frameRate: "", aperture: "", iso: "", shutter: "", ndFilter: "", whiteBalance: "", duration: "", location: "", characters: "", dialogue: "", lighting: "", sound: "", equipmentNotes: "", directionNotes: "", notes: "", sceneId: "" });
    saveProject({ quiet: true });
    renderAll();
    realisationView = "decoupage";
    renderRealisation();
    notify("Ligne de plan ajoutée au découpage.");
  }

  function addParagraph(type) {
    const scene = project?.scenes.find((item) => item.id === activeSceneId);
    if (!scene) { notify("Sélectionne une séquence avant d’ajouter un paragraphe."); return; }
    scene.paragraphs ||= [];
    scene.paragraphs.push({ id: makeId(), type, character: ["character", "dialogue", "voiceover"].includes(type) ? project.characters[0]?.name || "PERSONNAGE" : "", text: "" });
    saveProject({ quiet: true });
    renderWriting();
  }

  function addAct() {
    if (!project) { openProjectDialog(); return; }
    project.acts.push({ id: makeId(), title: `Acte ${project.acts.length + 1}`, summary: "", objective: "", conflict: "", characterId: "", location: "", era: "", duration: "", sceneIds: [] });
    saveProject({ quiet: true }); renderAll();
  }

  function addPlot() {
    if (!project) { openProjectDialog(); return; }
    project.plots.push({ id: makeId(), title: "Nouvelle intrigue", type: "Intrigue secondaire", summary: "", stakes: "", obstacle: "", revelation: "", reversal: "", resolution: "", sceneId: "" });
    narrativeView = "intrigues"; saveProject({ quiet: true }); renderAll();
  }

  function addTimeline() {
    if (!project) { openProjectDialog(); return; }
    project.timeline.push({ id: makeId(), label: "Nouvel événement", type: "Événement", chronologicalOrder: project.timeline.length+1, narrativeOrder: project.timeline.length+1, when: "", description: "", sceneId: "" });
    narrativeView = "chronologie"; saveProject({ quiet: true }); renderAll();
  }

  function addLocation() {
    if (!project) { openProjectDialog(); return; }
    project.locations.push({ id: makeId(), name: "Nouveau lieu", setName: "", intExt: "INT.", address: "", postalCode: "", city: "", mapLink: "", contact: "", access: "", parking: "", hours: "", constraints: "", permissions: "", sceneId: "", notes: "" });
    realisationView = "lieux"; saveProject({ quiet: true }); renderAll();
  }

  function addEquipment() {
    if (!project) { openProjectDialog(); return; }
    project.equipment.push({ id: makeId(), category: "", name: "", brand: "", model: "", quantity: 1, owner: "", sceneId: "", shotId: "", notes: "" });
    realisationView = "materiel"; saveProject({ quiet: true }); renderAll();
  }

  function addEntity(collection, defaults, view) {
    if (!project) { openProjectDialog(); return; }
    project[collection].push({ id: makeId(), ...defaults });
    if (view?.startsWith("narrative:")) narrativeView = view.slice(10);
    if (view?.startsWith("realisation:")) realisationView = view.slice(11);
    if (view?.startsWith("writing:")) writingView = view.slice(8);
    saveProject({ quiet: true }); renderAll();
  }

  function applyStructureTemplate(template) {
    if (!project) { openProjectDialog(); return; }
    const names = {
      three: ["Mise en place", "Confrontation", "Résolution"],
      five: ["Exposition", "Élément déclencheur", "Confrontation", "Crise", "Résolution"],
      hero: ["Monde ordinaire", "Appel et refus", "Seuil", "Épreuves et alliés", "Épreuve centrale", "Récompense", "Retour"],
      nonlinear: ["Présent", "Premier souvenir", "Rupture", "Retour au présent", "Révélation", "Convergence"],
      free: []
    }[template] || [];
    if (!confirm("Remplacer les cartes d’actes actuelles ? Les séquences et leurs textes resteront en place.")) return;
    project.acts = names.map(title => ({ id: makeId(), title, summary: "", objective: "", conflict: "", characterId: "", location: "", era: "", duration: "", sceneIds: [] }));
    narrativeView = "structure"; saveProject({ quiet: true }); renderAll();
  }

  function restoreLocalBackup() {
    if (!project) { notify("Aucun projet actif à restaurer."); return; }
    const raw = localStorage.getItem(`${BACKUP_PREFIX}${project.id}`);
    if (!raw) { notify("Aucune sauvegarde de sécurité locale disponible pour ce projet."); return; }
    if (!confirm("Restaurer la sauvegarde automatique ? L’état actuel deviendra la version de travail.")) return;
    try { project = normalizeProject(JSON.parse(raw)); activeSceneId = project.scenes[0]?.id || null; saveProject({ quiet: true }); renderAll(); notify("Sauvegarde locale restaurée."); }
    catch { notify("La sauvegarde locale est illisible."); }
  }

  function restoreVersion(id) {
    const version = project?.versions.find(item => item.id === id);
    if (!version?.snapshot) { notify("Cette version ne contient pas d’instantané restaurable."); return; }
    if (!confirm(`Restaurer « ${version.name} » ? L’état actuel sera remplacé.`)) return;
    try { const restored = normalizeProject(JSON.parse(version.snapshot)); restored.versions = project.versions; project = restored; activeSceneId = project.scenes[0]?.id || null; saveProject({ quiet: true }); renderAll(); notify("Version restaurée."); }
    catch { notify("Cette version est illisible."); }
  }

  function addBoardFrame() {
    if (!project) { openProjectDialog(); return; }
    project.storyboard.push({ id: makeId(), sceneId: "", shotId: "", caption: "", description: "", shotSize: "", angle: "", movement: "", duration: "", dialogue: "", notes: "", image: "" });
    realisationView = "storyboard"; saveProject({ quiet: true }); renderAll();
  }

  function addNote() {
    if (!project) { openProjectDialog(); return; }
    project.notes.push({ id: makeId(), title: "Nouvelle note", text: "" });
    writingView = "notes"; saveProject({ quiet: true }); renderWriting();
  }

  function saveVersion() {
    if (!project) { openProjectDialog(); return; }
    const name = window.prompt("Nom de cette version :", `Version ${project.versions.length + 1}`);
    if (!name?.trim()) return;
    project.versions.push({ id: makeId(), name: name.trim(), createdAt: new Date().toISOString(), snapshot: JSON.stringify(project) });
    saveProject({ quiet: true }); renderStudio(); notify("Point de reprise enregistré.");
  }

  function runAudit() {
    if (!project) { notify("Crée ou ouvre un projet avant de lancer les contrôles."); return; }
    const checks = [];
    const warn = (title, detail) => checks.push({ level: "warning", title, detail });
    const ok = (title, detail) => checks.push({ level: "ok", title, detail });
    if (project.title && project.kind) ok("Identification du projet", `${project.title} · ${project.kind}`); else warn("Informations projet incomplètes", "Renseigne le titre et le type dans Studio → Projet.");
    if (!project.logline.trim()) warn("Logline manquante", "Ajoute une phrase de présentation dans Studio → Documents artistiques.");
    if (!project.scenes.length) warn("Aucune séquence", "Ajoute au moins une scène dans Écriture.");
    project.scenes.forEach((scene, i) => {
      const label = `Séquence ${String(i + 1).padStart(2, "0")}`;
      if (!scene.location?.trim()) warn(`${label} : décor absent`, "Renseigne le lieu dans l’inspecteur de la séquence.");
      if (!scene.timeOfDay) warn(`${label} : moment absent`, "Précise jour, nuit ou un autre repère temporel.");
      if (!scene.paragraphs?.length) warn(`${label} : contenu vide`, "Ajoute une action ou un dialogue.");
      const unknown = (scene.characters || []).filter((reference) => !project.characters.some((c) => c.id === reference || c.name === reference));
      if (unknown.length) warn(`${label} : personnage non relié`, `Fiche introuvable pour ${unknown.join(", ")}.`);
    });
    project.shots.forEach((shot, i) => { if (!shot.sceneId) warn(`Plan ${String(i + 1).padStart(2, "0")} non associé`, "Relie le plan à une séquence dans Réalisation → Découpage technique."); });
    if (!project.locations.length) warn("Aucun lieu de tournage recensé", "Ajoute les décors utiles dans Réalisation → Lieux.");
    if (!checks.some((c) => c.level === "warning")) ok("Cohérence des champs contrôlés", "Aucun champ manquant repéré par les règles locales.");
    project.lastAudit = { createdAt: new Date().toISOString(), checks };
    saveProject({ quiet: true });
    robotView = "continuite"; renderRobot();
    notify(`Contrôle terminé : ${checks.filter((c) => c.level === "warning").length} point(s) à vérifier.`);
  }

  function showSuggestion() {
    renderSuggestionCard();
    $("#suggest-dialog").showModal();
  }

  function renderSuggestionCard() {
    const fields = [["Thème",suggestion.theme],["Ambiance",suggestion.ambiance],["Personnage",suggestion.character],["Objectif",suggestion.goal],["Conflit",suggestion.conflict],["Lieu",suggestion.location],["Époque",suggestion.era],["Structure",suggestion.structure],["Durée",suggestion.duration]];
    $("#suggestion-card").innerHTML = `<span class="suggest-tag">${safeText(suggestion.tag)}</span><h3>${safeText(suggestion.title)}</h3><p>${safeText(suggestion.premise)}</p><dl class="suggestion-details">${fields.map(([label,value])=>`<div><dt>${label}</dt><dd>${safeText(value)}</dd></div>`).join("")}</dl><p class="suggest-premise">Fiche de départ locale · chaque champ reste modifiable</p>`;
  }

  function pickSuggestion() {
    const choices = SUGGESTIONS.filter((item) => item.title !== suggestion.title);
    suggestion = choices[Math.floor(Math.random() * choices.length)];
    renderSuggestionCard();
  }

  function downloadProject() {
    if (!project) { notify("Aucun projet à exporter pour le moment."); return; }
    downloadBlob(`${slugify(project.title)}.fkproject.json`, new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }));
    notify("Copie JSON exportée.");
  }

  function duplicateProject() {
    if (!project) { notify("Aucun projet actif à dupliquer."); return; }
    const title = prompt("Nom de la nouvelle copie :", `${project.title} — copie`);
    if (!title?.trim()) return;
    const copy = JSON.parse(JSON.stringify(project));
    copy.id = makeId(); copy.title = title.trim(); copy.createdAt = new Date().toISOString(); copy.updatedAt = copy.createdAt; copy.versions = [];
    project = normalizeProject(copy); activeSceneId = project.scenes[0]?.id || null;
    saveProject({quiet:true}); renderAll(); showPage("studio"); notify("Copie créée et enregistrée comme nouveau projet.");
  }

  function downloadBlob(filename, blob) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportScenario(format) {
    if (!project) { notify("Aucun scénario à exporter."); return; }
    const lines = [];
    for (const [index, scene] of project.scenes.entries()) {
      lines.push(scene.heading || `${scene.intExt||"INT."} ${scene.location||"DÉCOR À DÉFINIR"} — ${scene.timeOfDay||"JOUR"}`);
      for (const paragraph of scene.paragraphs || []) {
        const text = paragraph.text || "";
        if (paragraph.type === "dialogue") lines.push("", (paragraph.character||"PERSONNAGE").toUpperCase(), text, "");
        else if (paragraph.type === "voiceover") lines.push("", `${(paragraph.character||"PERSONNAGE").toUpperCase()} (V.O.)`, text, "");
        else if (paragraph.type === "character") lines.push("", (paragraph.character||text).toUpperCase());
        else if (paragraph.type === "parenthetical") lines.push(`(${text})`);
        else if (paragraph.type === "transition") lines.push("", `${text.toUpperCase()} :`);
        else if (paragraph.type === "note") lines.push(format === "fountain" ? `[[${text}]]` : `[NOTE : ${text}]`);
        else lines.push(text);
      }
      if (index < project.scenes.length - 1) lines.push("");
    }
    const ext = format === "fountain" ? "fountain" : "txt";
    downloadBlob(`${slugify(project.title)}.${ext}`, new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    notify(`Scénario exporté en ${ext.toUpperCase()}.`);
  }

  const PRODUCTION_EXPORT_CATEGORIES = [
    ["project","Informations générales"],["documents","Documents artistiques"],["characters","Personnages"],["cast","Casting"],["crew","Équipe technique"],["scenes","Séquences"],["shots","Découpage technique"],["storyboard","Storyboard"],["locations","Lieux"],["equipment","Matériel"],["props","Accessoires"],["costumes","Costumes"],["artisticDirection","Direction artistique"],["lighting","Lumière"],["sound","Son"],["notes","Notes"],["images","Images intégrées"],["personalContacts","Coordonnées personnelles"]
  ];

  function openProductionExport() {
    if (!project) { notify("Crée un projet avant de préparer l’export."); return; }
    $("#production-export-options").innerHTML = PRODUCTION_EXPORT_CATEGORIES.map(([key,label]) => `<label class="export-check"><input type="checkbox" name="category" value="${key}" ${["images","personalContacts"].includes(key)?"":"checked"}><span>${label}</span>${["images","personalContacts"].includes(key)?'<small>Non sélectionné par défaut</small>':""}</label>`).join("");
    $("#production-export-dialog").showModal();
  }

  function exportProductionTools() {
    if (!project) return;
    const selected = new Set([...$("#production-export-options").querySelectorAll("input[name=category]:checked")].map(input=>input.value));
    const payload = { format:"falconkeys-production-exchange", schemaVersion:"1.0.0", sourceApplication:"ScriptStudio", targetApplication:"ProdTools", exportDate:new Date().toISOString(), exportManifest:{selectedCategories:[...selected],omittedCategories:PRODUCTION_EXPORT_CATEGORIES.map(([key])=>key).filter(key=>!selected.has(key))}, project:null, characters:[], cast:[], crew:[], scenes:[], shots:[], locations:[], equipment:[], props:[], costumes:[], storyboard:[], artisticDirection:null, lighting:null, sound:null, notes:[], assets:[] };
    if (selected.has("project")) payload.project = Object.fromEntries(["id","title","subtitle","kind","genre","subgenre","author","screenwriter","productionCompany","producer","director","assistantDirector","productionManager","cinematographer","locationManager","scriptSupervisor","duration","language","targetAudience","themesText","expectedShootStart","expectedShootEnd","expectedShootDays","logline","description","themes","startingPoint","generalNotes","createdAt","updatedAt"].map(key=>[key,project[key] ?? null]));
    for (const key of ["characters","cast","crew","scenes","shots","locations","equipment","props","costumes","storyboard","notes"]) if (selected.has(key)) payload[key] = JSON.parse(JSON.stringify(project[key] || []));
    for (const key of ["documents"]) if (selected.has(key)) payload.documents = Object.fromEntries(["pitch","synopsisShort","synopsis","treatment","authorIntent","directorIntent","references"].map(field=>[field,project[field] ?? null]));
    for (const key of ["artisticDirection","lighting","sound"]) if (selected.has(key)) payload[key] = JSON.parse(JSON.stringify(project[key] || {}));
    const keepContacts = selected.has("personalContacts");
    payload.cast = payload.cast.map(({contact,photo,...person}) => ({...person,...(keepContacts?{contact:contact||null}:{}),...(selected.has("images")&&photo?{photoAssetId:`cast-${person.id}`}:{})}));
    payload.crew = payload.crew.map(({contact,...person}) => ({...person,...(keepContacts?{contact:contact||null}:{})}));
    if (!keepContacts) payload.locations = payload.locations.map(({contact,...location}) => location);
    payload.storyboard = payload.storyboard.map(({image,...frame})=>frame);
    if (selected.has("images")) {
      const storyboardAssets = selected.has("storyboard") ? (project.storyboard||[]).filter(frame=>frame.image).map(frame=>({id:frame.id,type:"image",mimeType:frame.image.split(";")[0].split(":")[1]||"image/*",data:frame.image,storyboardId:frame.id})) : [];
      const castAssets = selected.has("cast") ? (project.cast||[]).filter(person=>person.photo).map(person=>({id:`cast-${person.id}`,type:"portrait",data:person.photo,castId:person.id})) : [];
      const logoAssets = project.productionLogo ? [{id:"production-logo",type:"logo",data:project.productionLogo}] : [];
      const storedAssets = (project.assets||[]).filter(asset=>asset?.data||asset?.url);
      payload.assets = [...storedAssets,...storyboardAssets,...castAssets,...logoAssets];
    }
    downloadBlob(`${slugify(project.title)}_Production_Tools.json`, new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
    $("#production-export-dialog").close();
    notify("Fichier d’échange Production Tools exporté.");
  }

  function exportShotsCsv() {
    if (!project) return;
    const quote = value => `"${String(value??"").replaceAll('"','""')}"`;
    const rows = [["Séquence", ...SHOT_COLUMNS.map(([label])=>label)]];
    for (const shot of project.shots) rows.push([project.scenes.find(scene=>scene.id===shot.sceneId)?.heading||"",...SHOT_COLUMNS.map(([,key])=>shot[key]||"")]);
    downloadBlob(`${slugify(project.title)}_decoupage.csv`,new Blob(["\ufeff"+rows.map(row=>row.map(quote).join(";")).join("\r\n")],{type:"text/csv;charset=utf-8"}));
    notify("Découpage exporté en CSV.");
  }

  function searchReplace() {
    if (!project) return;
    const query = prompt("Texte à rechercher dans le scénario :");
    if (!query) return;
    const replacement = prompt("Remplacer par (laisser vide pour supprimer) :", query);
    if (replacement === null) return;
    recordUndo();
    let count = 0;
    for (const scene of project.scenes) for (const paragraph of scene.paragraphs||[]) {
      for (const key of ["text","character"]) if (typeof paragraph[key] === "string" && paragraph[key].includes(query)) { const matches=paragraph[key].split(query).length-1; paragraph[key]=paragraph[key].split(query).join(replacement); count+=matches; }
    }
    saveProject({quiet:true}); renderAll(); notify(`${count} remplacement(s) effectué(s).`);
  }

  function slugify(text) {
    return String(text || "projet").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "projet";
  }

  function openFilePicker() { $("#file-input").click(); }

  function handleImport(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        project = normalizeProject(JSON.parse(String(reader.result)));
        activeSceneId = project.scenes[0]?.id || null;
        saveProject({ quiet: true });
        renderAll();
        showPage("studio");
        notify("Projet importé et enregistré sur cet appareil.");
      } catch (error) {
        notify(error instanceof SyntaxError ? "Le fichier JSON est mal formé." : error.message);
      } finally { event.target.value = ""; }
    };
    reader.onerror = () => notify("Impossible de lire ce fichier.");
    reader.readAsText(file);
  }

  function handleRecent(id) {
    if (project?.id === id) { showPage("studio"); return; }
    try {
      const saved = localStorage.getItem(`${PROJECT_PREFIX}${id}`);
      if (!saved) throw new Error("Sauvegarde locale introuvable");
      project = normalizeProject(JSON.parse(saved));
      localStorage.setItem(STORAGE_KEY, project.id);
      activeSceneId = project.scenes[0]?.id || null;
      renderAll();
      showPage("studio");
      notify("Projet repris depuis cet appareil.");
    } catch {
      notify("La sauvegarde locale de ce projet est introuvable. Importe son fichier JSON.");
      openFilePicker();
    }
  }

  function showMenu(name, button) {
    const popover = $("#menu-popover");
    const options = {
      fichier: [["Nouveau projet", "new"], ["Ouvrir un fichier JSON…", "open"], ["Enregistrer sur cet appareil", "save"], ["Créer une copie…", "save-as"], ["Exporter le projet JSON…", "export"], ["Restaurer la sauvegarde automatique", "restore-backup"]],
      edition: [["Annuler", "undo"], ["Rétablir", "redo"], ["Mode concentration", "focus"]],
      affichage: [["Accueil", "page:accueil"], ["Studio", "page:studio"], ["Écriture", "page:ecriture"], ["Mode concentration", "focus"], ["Plein écran", "fullscreen"]],
      projet: [["Informations du projet", "project-info"], ["Ajouter une séquence", "new-scene"], ["Exporter le projet", "export"]],
      outils: [["Vérifier les données du projet", "check"], ["Exporter vers Production Tools…", "export-production"], ["Exporter le scénario en Fountain", "export-fountain"], ["Exporter le scénario en texte", "export-txt"], ["Rechercher / remplacer", "search-replace"]],
      aide: [["À propos de Script Studio", "about"], ["Fonctionnement hors ligne", "offline"]]
    }[name] || [];
    if (button.classList.contains("is-open")) { popover.hidden = true; button.classList.remove("is-open"); return; }
    $$(".menu-bar > button").forEach((item) => item.classList.remove("is-open"));
    button.classList.add("is-open");
    popover.innerHTML = options.map(([label, action], index) => `${index === 2 && name === "fichier" ? '<div class="menu-divider"></div>' : ""}<button data-action="${action}">${safeText(label)}</button>`).join("");
    popover.hidden = false;
  }

  function checkProject() {
    if (!project) { notify("Ouvre ou crée un projet avant de lancer les vérifications."); return; }
    const issues = [];
    if (!project.title.trim()) issues.push("Titre du projet manquant");
    project.scenes.forEach((scene, index) => { if (!scene.location) issues.push(`Séquence ${index + 1} : décor à renseigner`); });
    notify(issues.length ? `${issues.length} point${issues.length > 1 ? "s" : ""} à compléter : ${issues.slice(0, 2).join(" · ")}` : "Les champs principaux du projet sont cohérents.");
  }

  function moveItem(collection, id, direction) {
    const list = project?.[collection];
    if (!Array.isArray(list)) return;
    const index = list.findIndex((item) => item.id === id);
    const next = index + Number(direction);
    if (index < 0 || next < 0 || next >= list.length) return;
    [list[index], list[next]] = [list[next], list[index]];
    saveProject({ quiet: true }); renderAll();
  }

  function deleteItem(collection, id, label) {
    if (!project?.[collection]) return;
    if (!confirm(`Supprimer cet élément (${label}) ?`)) return;
    recordUndo();
    if (collection === "scenes") {
      for (const listName of ["shots","storyboard","timeline","plots","locations","equipment","props","costumes"]) for (const item of project[listName] || []) if (item.sceneId === id) item.sceneId = "";
      for (const act of project.acts || []) act.sceneIds = (act.sceneIds || []).filter(sceneId => sceneId !== id);
    }
    if (collection === "characters") {
      const character = project.characters.find(item => item.id === id);
      for (const scene of project.scenes) scene.characters = (scene.characters || []).filter(reference => reference !== id && reference !== character?.name);
      for (const act of project.acts) if (act.characterId === id) act.characterId = "";
      for (const relation of project.relations) { if (relation.characterA === id) relation.characterA = ""; if (relation.characterB === id) relation.characterB = ""; }
      for (const costume of project.costumes) if (costume.characterId === id) costume.characterId = "";
    }
    if (collection === "shots") {
      for (const item of [...project.storyboard, ...project.equipment]) if (item.shotId === id) item.shotId = "";
    }
    if (collection === "cast") for (const character of project.characters) if (character.castId === id) character.castId = "";
    project[collection] = project[collection].filter((item) => item.id !== id);
    saveProject({ quiet: true }); renderAll(); notify(`${label} supprimé.`);
  }

  function refreshScriptPreview() {
    const scene = project?.scenes.find((item) => item.id === activeSceneId);
    if (!scene) return;
    const heading = `${scene.intExt || "INT."} ${scene.location || "DÉCOR À DÉFINIR"} — ${scene.timeOfDay || "JOUR"}`;
    const number = project.preferences?.sceneNumbers === false ? "" : `<span class="scene-number">${String(scene.number || project.scenes.indexOf(scene)+1).padStart(2,"0")}</span> `;
    const paras = scene.paragraphs || [];
    const body = paras.length ? paras.map(renderParagraphPreview).join("") : '<p class="action-line">La scène est prête à être écrite.</p>';
    $("#script-paper").innerHTML = `<p class="slugline">${number}${safeText(heading)}</p>${body}`;
  }

  function applyFieldEdit(target) {
    const value = target.type === "checkbox" ? target.checked : target.multiple ? [...target.selectedOptions].map(option => option.value) : target.value;
    if (!project) return;
    recordUndo();
    if (target.dataset.projectField) {
      project[target.dataset.projectField] = value;
      if (target.dataset.projectField === "title") renderHeader();
    } else if (target.dataset.referenceField) {
      project.references ||= {}; project.references[target.dataset.referenceField] = value;
    } else if (target.dataset.settingGroup) {
      project[target.dataset.settingGroup] ||= {};
      project[target.dataset.settingGroup][target.dataset.settingKey] = value;
    } else if (target.dataset.entityCollection) {
      const entity = project[target.dataset.entityCollection]?.find(item => item.id === target.dataset.id);
      if (entity) {
        entity[target.dataset.entityField] = value;
        if (target.dataset.entityCollection === "scenes" && ["location","intExt","timeOfDay"].includes(target.dataset.entityField)) entity.heading = `${entity.intExt||"INT."} ${entity.location||"DÉCOR À DÉFINIR"} — ${entity.timeOfDay||"JOUR"}`;
        if (target.dataset.entityCollection === "acts" && target.dataset.entityField === "sceneIds") {
          for (const scene of project.scenes) if (scene.actId === entity.id && !value.includes(scene.id)) scene.actId = "";
          for (const sceneId of value) { const scene = project.scenes.find(item => item.id === sceneId); if (scene) scene.actId = entity.id; }
        }
      }
    } else if (target.dataset.paragraphType !== undefined) {
      const paragraph = project.scenes.find(item => item.id === activeSceneId)?.paragraphs?.[Number(target.dataset.paragraphType)];
      if (paragraph) paragraph.type = value;
      renderWriting();
    } else if (target.dataset.sceneField) {
      const scene = project.scenes.find(item => item.id === activeSceneId);
      if (scene) {
        scene[target.dataset.sceneField] = value;
        if (target.dataset.sceneField === "locationId") scene.location = project.locations.find(location => location.id === value)?.name || scene.location;
        if (target.dataset.sceneField === "actId") for (const act of project.acts) { act.sceneIds ||= []; act.sceneIds = act.id === value ? [...new Set([...act.sceneIds, scene.id])] : act.sceneIds.filter(sceneId => sceneId !== scene.id); }
        if (target.dataset.sceneField !== "heading") scene.heading = `${scene.intExt||"INT."} ${scene.location||"DÉCOR À DÉFINIR"} — ${scene.timeOfDay||"JOUR"}`;
        refreshScriptPreview();
      }
    } else if (target.dataset.sceneCharacter) {
      const scene = project.scenes.find(item => item.id === activeSceneId);
      const character = project.characters.find(item => item.id === target.dataset.sceneCharacter);
      if (scene && character) {
        scene.characters ||= [];
        scene.characters = value ? [...new Set([...scene.characters, character.id])] : scene.characters.filter(reference => reference !== character.id && reference !== character.name);
      }
    } else if (target.dataset.dialogueField) {
      const scene = project.scenes.find(item => item.id === target.dataset.sceneId);
      const paragraph = scene?.paragraphs?.[Number(target.dataset.index)];
      if (paragraph) paragraph[target.dataset.dialogueField] = value;
    } else if (target.dataset.noteTitle || target.dataset.noteText) {
      const id = target.dataset.noteTitle || target.dataset.noteText;
      const note = project.notes.find(item => item.id === id);
      if (note) note[target.dataset.noteTitle ? "title" : "text"] = value;
    } else {
      const groups = [["paragraphText", "text"], ["paragraphCharacter", "character"], ["characterField", "characters"], ["actField", "acts"], ["plotField", "plots"], ["timelineField", "timeline"], ["shotField", "shots"], ["boardField", "storyboard"], ["locationField", "locations"], ["equipmentField", "equipment"]];
      for (const [datasetKey, field] of groups) {
        if (target.dataset[datasetKey] === undefined) continue;
        let entity;
        if (datasetKey.startsWith("paragraph")) entity = project.scenes.find(item => item.id === activeSceneId)?.paragraphs?.[Number(target.dataset[datasetKey])];
        else entity = project[{characterField:"characters",actField:"acts",plotField:"plots",timelineField:"timeline",shotField:"shots",boardField:"storyboard",locationField:"locations",equipmentField:"equipment"}[datasetKey]]?.find(item => item.id === target.dataset.id);
        if (entity) entity[datasetKey.startsWith("paragraph") ? field : target.dataset[datasetKey]] = value;
        break;
      }
    }
    if (project) saveProject({ quiet: true });
  }

  function handleStoryboardImage(input) {
    const file = input.files?.[0];
    const frame = project?.storyboard.find((item) => item.id === input.dataset.boardImage);
    if (!file || !frame) return;
    if (!file.type.startsWith("image/") || file.size > 2_500_000) { notify("Choisis une image de moins de 2,5 Mo."); input.value = ""; return; }
    const reader = new FileReader();
    reader.onload = () => { frame.image = String(reader.result); saveProject({ quiet: true }); renderRealisation(); notify("Image ajoutée au storyboard."); };
    reader.onerror = () => notify("Impossible de lire cette image.");
    reader.readAsDataURL(file);
  }

  function handleAction(action, target) {
    $("#menu-popover").hidden = true;
    $$(".menu-bar > button").forEach((button) => button.classList.remove("is-open"));
    switch (action) {
      case "new": openProjectDialog(); break;
      case "open": openFilePicker(); break;
      case "save": saveProject(); break;
      case "export": downloadProject(); break;
      case "save-as": duplicateProject(); break;
      case "restore-backup": restoreLocalBackup(); break;
      case "export-production": openProductionExport(); break;
      case "export-txt": exportScenario("txt"); break;
      case "export-fountain": exportScenario("fountain"); break;
      case "export-shots-csv": exportShotsCsv(); break;
      case "search-replace": searchReplace(); break;
      case "suggest": suggestion = SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)]; showSuggestion(); break;
      case "project-info": studioView = "infos"; showPage("studio"); break;
      case "new-scene": createScene(); break;
      case "add-character": createCharacter(); break;
      case "add-shot": createShot(); break;
      case "add-paragraph": addParagraph(target.dataset.paragraphType || "action"); break;
      case "add-act": addAct(); break;
      case "add-plot": addPlot(); break;
      case "add-timeline": addTimeline(); break;
      case "add-location": addLocation(); break;
      case "add-equipment": addEquipment(); break;
      case "add-board-frame": addBoardFrame(); break;
      case "add-note": addNote(); break;
      case "add-relation": addEntity("relations",{characterA:"",label:"",characterB:"",notes:""},"narrative:relations"); break;
      case "add-theme": addEntity("themes",{title:"Nouvelle thématique",notes:""},"narrative:thematiques"); break;
      case "add-cast": addEntity("cast",{firstName:"",lastName:"",characterId:"",photo:"",contact:"",availability:"",notes:""},"realisation:casting"); break;
      case "add-crew": addEntity("crew",{firstName:"",lastName:"",department:"",role:"",responsibilities:"",contact:"",availability:"",notes:""},"realisation:equipe"); break;
      case "add-prop": addEntity("props",{name:"Nouvel accessoire",model:"",quantity:1,sceneId:"",notes:""},"realisation:direction"); break;
      case "add-costume": addEntity("costumes",{name:"Nouveau costume",characterId:"",sceneId:"",notes:""},"realisation:direction"); break;
      case "save-version": saveVersion(); break;
      case "template-3": applyStructureTemplate("three"); break;
      case "template-5": applyStructureTemplate("five"); break;
      case "template-hero": applyStructureTemplate("hero"); break;
      case "template-nonlinear": applyStructureTemplate("nonlinear"); break;
      case "template-free": applyStructureTemplate("free"); break;
      case "run-audit": runAudit(); break;
      case "print-shots": case "print-storyboard": case "print-script": case "print-project": case "print-report": case "print-page": window.print(); break;
      case "fullscreen":
        if (document.fullscreenElement) document.exitFullscreen();
        else document.documentElement.requestFullscreen?.().catch(() => notify("Le plein écran n’est pas disponible dans ce navigateur."));
        break;
      case "duplicate-scene": {
        const scene = project?.scenes.find((item) => item.id === activeSceneId);
        if (scene) { const copy = JSON.parse(JSON.stringify(scene)); copy.id = makeId(); project.scenes.splice(project.scenes.indexOf(scene) + 1, 0, copy); activeSceneId = copy.id; saveProject({ quiet: true }); renderAll(); }
        break;
      }
      case "delete-scene":
        if (project && activeSceneId && confirm("Supprimer cette séquence ?")) { project.scenes = project.scenes.filter((item) => item.id !== activeSceneId); activeSceneId = project.scenes[0]?.id || null; saveProject({ quiet: true }); renderAll(); }
        break;
      case "about": $("#info-dialog").showModal(); break;
      case "offline": notify("Cette application utilise uniquement des ressources locales."); break;
      case "focus": document.body.classList.toggle("focus-mode"); break;
      case "toggle-inspector": {
        const workbench = $(".workbench");
        if (workbench) {
          const hidden = workbench.classList.toggle("inspector-hidden");
          const toggle = $(".inspector-toggle");
          toggle?.setAttribute("aria-label", hidden ? "Afficher l’inspecteur" : "Masquer l’inspecteur");
          toggle?.setAttribute("title", hidden ? "Afficher l’inspecteur" : "Masquer l’inspecteur");
        }
        break;
      }
      case "check": runAudit(); break;
      case "undo": applyHistory(undoStack,redoStack,"Rien à annuler."); break;
      case "redo": applyHistory(redoStack,undoStack,"Rien à rétablir."); break;
      default: if (action.startsWith("page:")) showPage(action.slice(5));
    }
    if (target?.closest("dialog")) target.closest("dialog").close();
  }

  function bindEvents() {
    $$(".nav-item").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.page)));
    $$("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
    $$("[data-menu]").forEach((button) => button.addEventListener("click", () => showMenu(button.dataset.menu, button)));
    document.addEventListener("click", (event) => {
      const action = event.target.closest("[data-action]");
      if (action) { handleAction(action.dataset.action, action); return; }
      const pageLink = event.target.closest("[data-page-link]");
      if (pageLink) { showPage(pageLink.dataset.pageLink); return; }
      const tab = event.target.closest("[data-studio-view],[data-writing-view],[data-narrative-view],[data-realisation-view],[data-robot-view]");
      if (tab) {
        if (tab.dataset.studioView) studioView = tab.dataset.studioView;
        if (tab.dataset.writingView) writingView = tab.dataset.writingView;
        if (tab.dataset.narrativeView) narrativeView = tab.dataset.narrativeView;
        if (tab.dataset.realisationView) realisationView = tab.dataset.realisationView;
        if (tab.dataset.robotView) robotView = tab.dataset.robotView;
        renderAll(); return;
      }
      const addParagraphButton = event.target.closest("[data-add-paragraph]");
      if (addParagraphButton) { addParagraph(addParagraphButton.dataset.addParagraph); return; }
      const restoreButton = event.target.closest("[data-restore-version]");
      if (restoreButton) { restoreVersion(restoreButton.dataset.restoreVersion); return; }
      const exportSelect = event.target.closest("[data-export-select]");
      if (exportSelect) { $("#production-export-options").querySelectorAll('input[name="category"]').forEach(input => input.checked = exportSelect.dataset.exportSelect === "all"); return; }
      const duplicateShot = event.target.closest("[data-duplicate-shot]");
      if (duplicateShot && project) {
        const source = project.shots.find(item => item.id === duplicateShot.dataset.duplicateShot);
        if (source) { const copy = JSON.parse(JSON.stringify(source)); copy.id = makeId(); project.shots.splice(project.shots.indexOf(source)+1,0,copy); saveProject({quiet:true}); renderRealisation(); }
        return;
      }
      const moveScene = event.target.closest("[data-move-scene]");
      if (moveScene) { moveItem("scenes", moveScene.dataset.moveScene, moveScene.dataset.direction); return; }
      const moveEntity = event.target.closest("[data-move-entity]");
      if (moveEntity) { moveItem(moveEntity.dataset.moveEntity === "act" ? "acts" : moveEntity.dataset.moveEntity, moveEntity.dataset.id, moveEntity.dataset.direction); return; }
      const removeEntity = event.target.closest("[data-delete-entity]");
      if (removeEntity) { deleteItem(removeEntity.dataset.deleteEntity, removeEntity.dataset.id, removeEntity.dataset.deleteEntity); return; }
      const remove = event.target.closest("[data-delete-character],[data-delete-note],[data-delete-plot],[data-delete-timeline],[data-delete-shot],[data-delete-location],[data-delete-equipment],[data-delete-paragraph]");
      if (remove) {
        if (remove.dataset.deleteParagraph !== undefined) {
          if (!confirm("Supprimer ce paragraphe du scénario ?")) return;
          recordUndo();
          const scene = project?.scenes.find((item) => item.id === activeSceneId);
          scene?.paragraphs.splice(Number(remove.dataset.deleteParagraph), 1); saveProject({ quiet: true }); renderWriting();
        } else {
          const [key, id] = Object.entries(remove.dataset).find(([name]) => name.startsWith("delete"));
          const collection = { deleteCharacter: "characters", deleteNote: "notes", deletePlot: "plots", deleteTimeline: "timeline", deleteShot: "shots", deleteLocation: "locations", deleteEquipment: "equipment" }[key];
          deleteItem(collection, id, key.replace("delete", "").toLowerCase());
        }
      }
    });
    document.addEventListener("input", (event) => {
      const target = event.target;
      if (target.matches("[data-project-field],[data-reference-field],[data-setting-group],[data-entity-field],[data-scene-field],[data-paragraph-text],[data-paragraph-character],[data-character-field],[data-act-field],[data-plot-field],[data-timeline-field],[data-shot-field],[data-board-field],[data-location-field],[data-equipment-field],[data-note-title],[data-note-text],[data-dialogue-field]")) applyFieldEdit(target);
    });
    document.addEventListener("change", (event) => {
      const target = event.target;
      if (target.matches("[data-scene-character],select[data-scene-field],select[data-entity-field],select[data-paragraph-type]")) applyFieldEdit(target);
      if (target.matches("[data-board-image]")) handleStoryboardImage(target);
      if (target.matches("select[data-shot-field],select[data-board-field]")) applyFieldEdit(target);
      if (target.matches("input[data-shot-column]")) { const visible = new Set(project.preferences?.visibleShotColumns || SHOT_COLUMNS.map(([,key])=>key)); target.checked ? visible.add(target.dataset.shotColumn) : visible.delete(target.dataset.shotColumn); project.preferences ||= {}; project.preferences.visibleShotColumns = [...visible]; saveProject({quiet:true}); renderRealisation(); }
      if (target.matches("#scene-number-toggle")) { project.preferences ||= {}; project.preferences.sceneNumbers = target.checked; saveProject({quiet:true}); renderWriting(); }
      if (target.matches("#shot-sort")) { shotSort = target.value; renderRealisation(); }
    });
    $("#production-export-form").addEventListener("submit", (event) => { event.preventDefault(); exportProductionTools(); });
    $("#project-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      if (project && $("#project-dialog").dataset.editing === "true") {
        for (const key of ["title","subtitle","kind","genre","subgenre","author","screenwriter","director","duration","language","logline","description","productionCompany","producer","assistantDirector","productionManager","cinematographer","locationManager","scriptSupervisor","targetAudience","expectedShootStart","expectedShootEnd","expectedShootDays"]) if (values[key] !== undefined) project[key] = values[key].trim();
        project.startingPoint = { ...(project.startingPoint||{}), theme: values.theme||"", ambiance: values.ambiance||"", protagonist: values.protagonist||"", objective: values.objective||"", conflict: values.conflict||"", location: values.startLocation||"", era: values.era||"", structure: values.structure||"" };
        delete $("#project-dialog").dataset.editing;
      } else {
        project = blankProject(values);
        activeSceneId = null;
      }
      saveProject({ quiet: true });
      event.currentTarget.closest("dialog").close();
      renderAll();
      showPage("studio");
      notify("Projet enregistré. L’aventure peut commencer.");
    });
    $("#project-dialog").addEventListener("close", () => { delete $("#project-dialog").dataset.editing; });
    $("#file-input").addEventListener("change", handleImport);
    $("#suggest-dialog").addEventListener("click", (event) => {
      if (event.target.id === "refresh-suggestion") pickSuggestion();
      if (event.target.id === "use-suggestion") {
        const selected = suggestion;
        $("#suggest-dialog").close();
        openProjectDialog({ title: selected.title, kind: selected.kind, genre: selected.tag.split(" · ")[0].toLowerCase(), logline: selected.premise, duration: selected.duration, theme: selected.theme, ambiance: selected.ambiance, protagonist: selected.character, objective: selected.goal, conflict: selected.conflict, startLocation: selected.location, era: selected.era, structure: selected.structure });
      }
    });
    $("#recent-projects").addEventListener("click", (event) => {
      const card = event.target.closest("[data-open-recent]");
      if (card) handleRecent(card.dataset.openRecent);
    });
    $("#scene-list").addEventListener("click", (event) => {
      const button = event.target.closest("[data-scene-id]");
      if (button) { activeSceneId = button.dataset.sceneId; renderWriting(); }
    });
    $("#focus-toggle").addEventListener("click", () => document.body.classList.toggle("focus-mode"));
    $("#scene-filter").addEventListener("input", (event) => { sceneFilter = event.currentTarget.value; renderWriting(); const search = $("#scene-filter"); search.focus(); search.setSelectionRange(search.value.length, search.value.length); });
    $("#help-button").addEventListener("click", () => $("#info-dialog").showModal());
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".menu-bar")) { $("#menu-popover").hidden = true; $$(".menu-bar > button").forEach((button) => button.classList.remove("is-open")); }
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") { event.preventDefault(); saveProject(); }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "z") { event.preventDefault(); applyHistory(event.shiftKey ? redoStack : undoStack, event.shiftKey ? undoStack : redoStack, event.shiftKey ? "Rien à rétablir." : "Rien à annuler."); }
      if (event.key === "Escape" && !$("#menu-popover").hidden) { $("#menu-popover").hidden = true; }
    });
  }

  function init() {
    loadSavedProject();
    bindEvents();
    const hashPage = location.hash.slice(1);
    if ($(`#page-${hashPage}`)) currentPage = hashPage;
    $$(".workspace").forEach((section) => section.classList.toggle("active", section.dataset.page === currentPage));
    $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.page === currentPage));
    renderAll();
  }

  init();
})();
