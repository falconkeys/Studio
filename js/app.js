(() => {
  "use strict";

  const STORAGE_KEY = "falconkeys.scriptstudio.current.v1";
  const PROJECT_PREFIX = "falconkeys.scriptstudio.project.v1.";
  const RECENT_KEY = "falconkeys.scriptstudio.recent.v1";
  const SUGGESTIONS = [
    { tag: "THRILLER INTIME · COURT-MÉTRAGE", title: "Le message d’après", premise: "Une monteuse reçoit chaque soir un message vocal daté du lendemain. Le dernier contient un détail qu’elle seule peut connaître." },
    { tag: "COMÉDIE DOUCE-AMÈRE · WEB-SÉRIE", title: "La dernière table", premise: "Dans un café qui ferme, trois habitués s’inventent chaque jour une nouvelle vie pour repousser le moment de se dire au revoir." },
    { tag: "DRAME FAMILIAL · LONG-MÉTRAGE", title: "La maison des dimanches", premise: "Après des années de silence, deux sœurs doivent vider la maison familiale avant sa vente et tombent sur un film jamais développé." },
    { tag: "FILM EXPÉRIMENTAL · PROJET LIBRE", title: "Les heures bleues", premise: "Pendant une nuit de panne générale, une ville entière s’organise à la lumière des fenêtres et redécouvre les voix de ses voisins." },
    { tag: "DOCUMENTAIRE · COURT-MÉTRAGE", title: "Ceux qui veillent", premise: "Le temps d’une nuit, un gardien de musée raconte les histoires qu’il imagine pour les œuvres qu’il protège." },
    { tag: "CLIP MUSICAL · PROJET LIBRE", title: "À contre-jour", premise: "Une danseuse traverse les lieux d’un quartier avant l’aube, tandis que les lumières s’allument une à une sur son passage." }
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
  let suggestion = SUGGESTIONS[0];
  let toastTimer;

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
      author: values.author?.trim() || "",
      duration: values.duration?.trim() || "",
      logline: values.logline?.trim() || "",
      productionCompany: "",
      producer: "",
      director: "",
      cinematographer: "",
      scriptSupervisor: "",
      pitch: "",
      synopsisShort: "",
      synopsis: "",
      treatment: "",
      authorIntent: "",
      directorIntent: "",
      references: { films: "", image: "", music: "" },
      scenes: [],
      characters: [],
      acts: [
        { id: makeId(), title: "Acte I · Exposition", summary: "Présenter le personnage, son monde et l’élément déclencheur." },
        { id: makeId(), title: "Acte II · Confrontation", summary: "Faire grandir les obstacles et pousser le personnage à agir." },
        { id: makeId(), title: "Acte III · Résolution", summary: "Conduire le récit à son choix décisif et à sa conséquence." }
      ],
      plots: [],
      timeline: [],
      shots: [],
      storyboard: [],
      locations: [],
      equipment: [],
      versions: [],
      notes: []
    };
  }

  function normalizeProject(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Le fichier ne contient pas un projet valide.");
    if (!["falconkeys-scriptstudio-project", "falconkeys-production-exchange"].includes(value.format)) throw new Error("Format de fichier non reconnu.");
    if (value.format === "falconkeys-production-exchange") {
      return blankProject({ title: value.project?.title, kind: value.project?.kind, genre: value.project?.genre, author: value.project?.author, duration: value.project?.duration, logline: value.project?.logline });
    }
    if (!value.title || !Array.isArray(value.scenes) || !Array.isArray(value.characters)) throw new Error("Le fichier projet est incomplet ou illisible.");
    return {
      ...blankProject(),
      ...value,
      id: value.id || makeId(),
      scenes: value.scenes,
      characters: value.characters,
      acts: Array.isArray(value.acts) && value.acts.length ? value.acts : blankProject().acts,
      plots: Array.isArray(value.plots) ? value.plots : [],
      timeline: Array.isArray(value.timeline) ? value.timeline : [],
      shots: Array.isArray(value.shots) ? value.shots : [],
      storyboard: Array.isArray(value.storyboard) ? value.storyboard : [],
      locations: Array.isArray(value.locations) ? value.locations : [],
      equipment: Array.isArray(value.equipment) ? value.equipment : [],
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
      localStorage.setItem(`${PROJECT_PREFIX}${project.id}`, JSON.stringify(project));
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
    const duration = project?.duration || "À définir";
    $("#studio-overview").innerHTML = [
      ["SÉQUENCES", String(scenes).padStart(2, "0"), "Scènes écrites"],
      ["PERSONNAGES", String(characters).padStart(2, "0"), "Fiches en cours"],
      ["PLANS", String(shots).padStart(2, "0"), "Découpage technique"],
      ["DURÉE ENVISAGÉE", safeText(duration), project ? safeText(project.kind) : "Aucun projet"]
    ].map(([label, value, caption]) => `<div class="stat-card"><small>${label}</small><strong>${value}</strong><span>${caption}</span></div>`).join("");
    const tabs = [["dashboard", "Tableau de bord"], ["infos", "Projet"], ["documents", "Documents artistiques"], ["references", "Références"], ["versions", "Versions & exports"]];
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
      content.innerHTML = `<div class="studio-grid"><article class="panel panel-feature"><div class="panel-kicker">DOSSIER ARTISTIQUE</div><h2>${safeText(p.title || "Ton prochain film")}</h2><p class="muted">${safeText(p.logline || "Ouvre ou crée un projet pour commencer à construire son univers.")}</p><div class="rule"></div><div class="studio-shortcuts"><button data-page-link="ecriture"><span class="shortcut-icon">✎</span><span><b>Écrire le scénario</b><small>${scenes} séquence${scenes === 1 ? "" : "s"} · ouvrir l’éditeur</small></span><span>↗</span></button><button data-page-link="narration"><span class="shortcut-icon">◇</span><span><b>Construire le récit</b><small>${characters} personnage${characters === 1 ? "" : "s"} · actes et intrigues</small></span><span>↗</span></button><button data-page-link="realisation"><span class="shortcut-icon">▣</span><span><b>Préparer la mise en scène</b><small>${shots} plan${shots === 1 ? "" : "s"} · lieux et matériel</small></span><span>↗</span></button><button data-page-link="robot"><span class="shortcut-icon">◎</span><span><b>Relire avec le Robot</b><small>Contrôles locaux du projet</small></span><span>↗</span></button></div></article><article class="panel"><div class="panel-kicker">ÉTAT DU PROJET</div><div class="progress-list">${rows.map(([label, value]) => `<div class="progress-row"><span>${label}</span><small>${value ? "Renseigné" : "À commencer"}</small></div>`).join("")}</div><div class="rule"></div><p class="muted small-copy">Les compteurs reflètent les données saisies. Ils ne constituent pas une estimation d’avancement.</p></article></div>`;
    } else if (studioView === "infos") {
      content.innerHTML = `<div class="panel"><div class="panel-kicker">FICHE DU PROJET</div><h2>Informations générales</h2><p class="muted small-copy">Ces informations sont partagées avec les autres espaces et restent modifiables.</p><div class="form-grid studio-form">${field("Titre", "title")}${field("Type de projet", "kind")}${field("Genre", "genre")}${field("Durée envisagée", "duration")}${field("Auteur", "author")}${field("Société de production", "productionCompany")}${field("Producteur", "producer")}${field("Réalisateur", "director")}${field("Directeur de la photographie", "cinematographer")}${field("Scripte", "scriptSupervisor")}${area("Idée de départ / logline", "logline", 3)}</div></div>`;
    } else if (studioView === "documents") {
      content.innerHTML = `<div class="panel"><div class="panel-kicker">ÉCRITURE ARTISTIQUE</div><h2>Documents du projet</h2><p class="muted small-copy">Rédige les éléments qui présentent et défendent le film.</p><div class="form-grid studio-form">${area("Pitch", "pitch", 3, "Le film en quelques phrases…")}${area("Synopsis court", "synopsisShort", 4)}${area("Synopsis développé", "synopsis", 7)}${area("Traitement", "treatment", 8)}${area("Note d’intention de l’auteur", "authorIntent", 5)}${area("Note d’intention du réalisateur", "directorIntent", 5)}</div></div>`;
    } else if (studioView === "references") {
      const refs = p.references || {};
      content.innerHTML = `<div class="panel"><div class="panel-kicker">UNIVERS DU FILM</div><h2>Références</h2><p class="muted small-copy">Note les références qui nourrissent le projet. Les liens et médias pourront être associés dans une prochaine étape.</p><div class="form-grid studio-form"><label class="field field-wide">Références cinématographiques<textarea data-reference-field="films" rows="5">${safeText(refs.films || "")}</textarea></label><label class="field field-wide">Références visuelles<textarea data-reference-field="image" rows="5">${safeText(refs.image || "")}</textarea></label><label class="field field-wide">Références musicales<textarea data-reference-field="music" rows="5">${safeText(refs.music || "")}</textarea></label></div></div>`;
    } else {
      const versions = p.versions || [];
      content.innerHTML = `<div class="two-column"><article class="panel"><div class="panel-kicker">HISTORIQUE</div><h2>Versions du projet</h2><p class="muted small-copy">Créer un point de reprise avant une réécriture importante.</p><button class="button button-outline" data-action="save-version">＋ Enregistrer une version</button><div class="version-list">${versions.length ? versions.map((v, i) => `<div class="version-row"><span class="version-number">${String(i + 1).padStart(2, "0")}</span><div><b>${safeText(v.name)}</b><small>${safeText(formatDate(v.createdAt))}</small></div></div>`).join("") : '<div class="empty-state">Aucune version enregistrée.</div>'}</div></article><article class="panel"><div class="panel-kicker">EXPORTS</div><h2>Sorties du projet</h2><p class="muted small-copy">Imprime le dossier courant ou exporte une copie JSON complète.</p><div class="export-actions"><button class="button button-gold" data-action="print-project">Imprimer le dossier / PDF <span>↗</span></button><button class="button button-outline" data-action="export">Exporter le projet JSON <span>↓</span></button><button class="button button-outline" data-page-link="ecriture">Ouvrir le scénario <span>↗</span></button></div></article></div>`;
    }
  }

  function renderWriting() {
    const tabs = [["scenario", "Scénario"], ["personnages", "Personnages"], ["notes", "Notes"]];
    $("#writing-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${writingView === id ? "active" : ""}" data-writing-view="${id}">${label}</button>`).join("");
    const writingAction = $("#page-ecriture .page-heading [data-action]");
    if (writingAction) {
      const actions = { scenario: ["new-scene", "＋ Ajouter une séquence"], personnages: ["add-character", "＋ Ajouter un personnage"], notes: ["add-note", "＋ Ajouter une note"] };
      [writingAction.dataset.action, writingAction.textContent] = actions[writingView];
    }
    const workbench = $(".workbench");
    if (writingView !== "scenario") {
      workbench.hidden = true;
      if (writingView === "personnages") {
        const characters = project?.characters || [];
        $("#writing-extra").innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">FICHES DE PERSONNAGES</div><h2>Le casting du récit</h2></div><button class="button button-outline" data-action="add-character">＋ Ajouter un personnage</button></div><div class="entity-grid">${characters.length ? characters.map((c) => `<article class="entity-card"><label class="field">Nom<input data-character-field="name" data-id="${safeText(c.id)}" value="${safeText(c.name)}"></label><label class="field">Objectif<input data-character-field="goal" data-id="${safeText(c.id)}" value="${safeText(c.goal || "")}"></label><label class="field">Description<textarea data-character-field="description" data-id="${safeText(c.id)}" rows="3">${safeText(c.description || "")}</textarea></label><button class="text-action" data-delete-character="${safeText(c.id)}">Supprimer le personnage</button></article>`).join("") : '<div class="empty-state">Aucune fiche pour le moment.</div>'}</div></div>`;
      } else {
        const notes = project?.notes || [];
        $("#writing-extra").innerHTML = `<div class="panel"><div class="section-heading"><div><div class="panel-kicker">CARNET DE TRAVAIL</div><h2>Notes du projet</h2></div><button class="button button-outline" data-action="add-note">＋ Ajouter une note</button></div><div class="entity-grid">${notes.length ? notes.map((n) => `<article class="entity-card"><input class="note-title" data-note-title="${safeText(n.id)}" value="${safeText(n.title || "Note")}" aria-label="Titre de la note"><textarea data-note-text="${safeText(n.id)}" rows="5" aria-label="Contenu de la note">${safeText(n.text || "")}</textarea><button class="text-action" data-delete-note="${safeText(n.id)}">Supprimer la note</button></article>`).join("") : '<div class="empty-state">Aucune note pour le moment.</div>'}</div></div>`;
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
    list.innerHTML = scenes.map((scene, index) => `<div class="scene-list-row"><button class="scene-row ${scene.id === activeSceneId ? "active" : ""}" data-scene-id="${safeText(scene.id)}"><small>${String(index + 1).padStart(2, "0")}</small><span>${safeText(scene.location || scene.heading || "Séquence sans titre")}</span></button><button class="row-icon" title="Monter" data-move-scene="${safeText(scene.id)}" data-direction="-1">↑</button><button class="row-icon" title="Descendre" data-move-scene="${safeText(scene.id)}" data-direction="1">↓</button></div>`).join("");
    const index = scenes.findIndex((scene) => scene.id === activeSceneId);
    const scene = scenes[index];
    $("#scene-number").textContent = `SÉQUENCE ${String(index + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
    const heading = scene.heading || [scene.intExt, scene.location, scene.timeOfDay].filter(Boolean).join(" — ") || "INT. DÉCOR À DÉFINIR — JOUR";
    const paragraphs = Array.isArray(scene.paragraphs) ? scene.paragraphs : (scene.action ? [{ type: "action", text: scene.action }, ...(scene.dialogue ? [{ type: "dialogue", character: scene.character || "PERSONNAGE", text: scene.dialogue }] : [])] : []);
    const body = paragraphs.length ? paragraphs.map((paragraph) => paragraph.type === "dialogue" ? `<p class="character-cue">${safeText(paragraph.character || "PERSONNAGE")}</p><p class="dialogue-line">${safeText(paragraph.text)}</p>` : `<p class="action-line">${safeText(paragraph.text)}</p>`).join("") : '<p class="action-line">La scène est prête à être écrite.</p>';
    $("#script-paper").innerHTML = `<p class="slugline">${safeText(heading)}</p>${body}`;
    const characters = project?.characters || [];
    const selectedCharacters = scene.characters || [];
    $("#scene-inspector").innerHTML = `<label class="field compact-field">INT. / EXT.<select data-scene-field="intExt">${["INT.", "EXT.", "INT./EXT."].map((x) => `<option ${scene.intExt === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="field compact-field">Décor<input data-scene-field="location" value="${safeText(scene.location || "")}" placeholder="Ex. Chambre"></label><label class="field compact-field">Moment<select data-scene-field="timeOfDay">${["JOUR", "NUIT", "AUBE", "CRÉPUSCULE", "CONTINU"].map((x) => `<option ${scene.timeOfDay === x ? "selected" : ""}>${x}</option>`).join("")}</select></label><label class="field compact-field">Acte associé<select data-scene-field="actId"><option value="">À classer</option>${(project.acts || []).map((act) => `<option value="${safeText(act.id)}" ${scene.actId === act.id ? "selected" : ""}>${safeText(act.title)}</option>`).join("")}</select></label><label class="field compact-field">Durée estimée<input data-scene-field="duration" value="${safeText(scene.duration || "")}" placeholder="Secondes ou minutes"></label><fieldset class="character-picks"><legend>Personnages présents</legend>${characters.length ? characters.map((c) => `<label><input type="checkbox" data-scene-character="${safeText(c.id)}" ${selectedCharacters.includes(c.name) ? "checked" : ""}> ${safeText(c.name)}</label>`).join("") : '<small>Crée d’abord une fiche personnage.</small>'}</fieldset><div class="inspector-actions"><button class="row-action" data-action="duplicate-scene">Dupliquer</button><button class="row-action danger" data-action="delete-scene">Supprimer</button></div>`;
    $("#scene-editor").innerHTML = `<div class="editor-heading"><div><span class="panel-kicker">ÉDITION DE LA SÉQUENCE</span><strong>Paragraphes</strong></div><div><button class="row-action" data-add-paragraph="action">＋ Action</button><button class="row-action" data-add-paragraph="dialogue">＋ Dialogue</button></div></div>${paragraphs.length ? paragraphs.map((paragraph, i) => `<div class="paragraph-edit"><span class="paragraph-kind">${paragraph.type === "dialogue" ? "DIALOGUE" : "ACTION"}</span>${paragraph.type === "dialogue" ? `<input data-paragraph-character="${i}" value="${safeText(paragraph.character || "PERSONNAGE")}" aria-label="Nom du personnage">` : ""}<textarea data-paragraph-text="${i}" rows="${paragraph.type === "dialogue" ? 2 : 3}" aria-label="Texte du paragraphe">${safeText(paragraph.text || "")}</textarea><button class="row-icon danger" data-delete-paragraph="${i}" aria-label="Supprimer le paragraphe">×</button></div>`).join("") : '<div class="empty-state">Ajoute une action ou un dialogue pour écrire la scène.</div>'}`;
  }

  function renderNarrative() {
    const tabs = [["structure", "Structure"], ["personnages", "Personnages"], ["intrigues", "Intrigues"], ["chronologie", "Chronologie"]];
    $("#narrative-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${narrativeView === id ? "active" : ""}" data-narrative-view="${id}">${label}</button>`).join("");
    const narrativeAction = $("#page-narration .page-heading [data-action]");
    if (narrativeAction) {
      const actions = { structure: ["add-act", "＋ Ajouter un acte"], personnages: ["add-character", "＋ Ajouter un personnage"], intrigues: ["add-plot", "＋ Ajouter une intrigue"], chronologie: ["add-timeline", "＋ Ajouter un repère"] };
      [narrativeAction.dataset.action, narrativeAction.textContent] = actions[narrativeView];
    }
    if (!project) { $("#narrative-content").innerHTML = '<div class="panel empty-module"><h2>Le récit attend son projet.</h2><p class="muted">Crée un projet avant de structurer les actes, intrigues et personnages.</p><button class="button button-gold" data-action="new">Créer un projet</button></div>'; return; }
    const p = project || blankProject();
    if (narrativeView === "structure") {
      $("#narrative-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">ARC NARRATIF</div><h2>Structure en actes</h2></div><button class="button button-outline" data-action="add-act">＋ Ajouter un acte</button></div><div class="entity-grid">${p.acts.map((act, i) => `<article class="entity-card act-edit-card"><div class="editor-heading"><span class="act-index">ACTE ${String(i + 1).padStart(2, "0")}</span><div><button class="row-icon" title="Monter" data-move-entity="act" data-id="${safeText(act.id)}" data-direction="-1">↑</button><button class="row-icon" title="Descendre" data-move-entity="act" data-id="${safeText(act.id)}" data-direction="1">↓</button></div></div><input data-act-field="title" data-id="${safeText(act.id)}" value="${safeText(act.title)}" aria-label="Titre de l’acte"><textarea data-act-field="summary" data-id="${safeText(act.id)}" rows="5" aria-label="Résumé de l’acte">${safeText(act.summary || "")}</textarea><small class="muted">${p.scenes.filter((s) => s.actId === act.id).length} séquence(s) associée(s)</small></article>`).join("")}</div>`;
    } else if (narrativeView === "personnages") {
      $("#narrative-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">FICHES</div><h2>Personnages et objectifs</h2></div><button class="button button-outline" data-action="add-character">＋ Ajouter un personnage</button></div><div class="entity-grid">${p.characters.length ? p.characters.map((c) => `<article class="entity-card"><label class="field">Nom<input data-character-field="name" data-id="${safeText(c.id)}" value="${safeText(c.name)}"></label><label class="field">Objectif<input data-character-field="goal" data-id="${safeText(c.id)}" value="${safeText(c.goal || "")}"></label><label class="field">Description<textarea data-character-field="description" data-id="${safeText(c.id)}" rows="3">${safeText(c.description || "")}</textarea></label><label class="field">Arc narratif<textarea data-character-field="arc" data-id="${safeText(c.id)}" rows="3">${safeText(c.arc || "")}</textarea></label><button class="text-action" data-delete-character="${safeText(c.id)}">Supprimer le personnage</button></article>`).join("") : '<div class="empty-state">Aucune fiche pour le moment.</div>'}</div>`;
    } else if (narrativeView === "intrigues") {
      $("#narrative-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">LIGNES DRAMATIQUES</div><h2>Intrigues</h2></div><button class="button button-outline" data-action="add-plot">＋ Ajouter une intrigue</button></div><div class="entity-grid">${p.plots.length ? p.plots.map((plot) => `<article class="entity-card"><label class="field">Titre<input data-plot-field="title" data-id="${safeText(plot.id)}" value="${safeText(plot.title || "")}"></label><label class="field">Enjeu<textarea data-plot-field="summary" data-id="${safeText(plot.id)}" rows="3">${safeText(plot.summary || "")}</textarea></label><label class="field">Obstacle<textarea data-plot-field="obstacle" data-id="${safeText(plot.id)}" rows="2">${safeText(plot.obstacle || "")}</textarea></label><button class="text-action" data-delete-plot="${safeText(plot.id)}">Supprimer l’intrigue</button></article>`).join("") : '<div class="empty-state">Aucune intrigue ajoutée.</div>'}</div>`;
    } else {
      $("#narrative-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">TEMPS DU RÉCIT</div><h2>Chronologie</h2></div><button class="button button-outline" data-action="add-timeline">＋ Ajouter un repère</button></div><div class="timeline-list">${p.timeline.length ? p.timeline.map((item, i) => `<article class="timeline-row"><span class="timeline-index">${String(i + 1).padStart(2, "0")}</span><label class="field">Repère<input data-timeline-field="label" data-id="${safeText(item.id)}" value="${safeText(item.label || "")}"></label><label class="field">Moment<input data-timeline-field="when" data-id="${safeText(item.id)}" value="${safeText(item.when || "")}" placeholder="Ex. Avant la séquence 3"></label><label class="field">Événement<textarea data-timeline-field="description" data-id="${safeText(item.id)}" rows="2">${safeText(item.description || "")}</textarea></label><button class="row-icon danger" data-delete-timeline="${safeText(item.id)}" aria-label="Supprimer">×</button></article>`).join("") : '<div class="empty-state">Ajoute les événements dans leur ordre narratif.</div>'}</div>`;
    }
  }

  function renderRealisation() {
    const tabs = [["decoupage", "Découpage technique"], ["storyboard", "Storyboard"], ["lieux", "Lieux"], ["materiel", "Matériel"]];
    $("#realisation-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${realisationView === id ? "active" : ""}" data-realisation-view="${id}">${label}</button>`).join("");
    const realisationAction = $("#page-realisation .page-heading [data-action]");
    if (realisationAction) {
      const actions = { decoupage: ["add-shot", "＋ Ajouter un plan"], storyboard: ["add-board-frame", "＋ Ajouter une vignette"], lieux: ["add-location", "＋ Ajouter un lieu"], materiel: ["add-equipment", "＋ Ajouter du matériel"] };
      [realisationAction.dataset.action, realisationAction.textContent] = actions[realisationView];
    }
    if (!project) { $("#realisation-content").innerHTML = '<div class="panel empty-module"><h2>Prépare un projet pour le tournage.</h2><p class="muted">Les plans, lieux, vignettes et éléments de matériel seront reliés à ses séquences.</p><button class="button button-gold" data-action="new">Créer un projet</button></div>'; return; }
    const p = project || blankProject();
    if (realisationView === "decoupage") {
      $("#realisation-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">PLANS</div><h2>Découpage technique</h2></div><button class="button button-outline" data-action="add-shot">＋ Ajouter un plan</button></div><div class="table-wrap"><table class="data-table"><thead><tr><th>#</th><th>Séquence</th><th>Plan / valeur</th><th>Focale</th><th>Mouvement</th><th>Intention</th><th></th></tr></thead><tbody>${p.shots.length ? p.shots.map((shot, i) => `<tr><td>${String(i + 1).padStart(2, "0")}</td><td><select data-shot-field="sceneId" data-id="${safeText(shot.id)}"><option value="">À relier</option>${p.scenes.map((s, j) => `<option value="${safeText(s.id)}" ${shot.sceneId === s.id ? "selected" : ""}>${String(j + 1).padStart(2, "0")} · ${safeText(s.location || s.heading)}</option>`).join("")}</select></td><td><input data-shot-field="title" data-id="${safeText(shot.id)}" value="${safeText(shot.title || "")}" placeholder="Plan moyen"></td><td><input data-shot-field="lens" data-id="${safeText(shot.id)}" value="${safeText(shot.lens || "")}" placeholder="35 mm"></td><td><input data-shot-field="movement" data-id="${safeText(shot.id)}" value="${safeText(shot.movement || "")}" placeholder="Fixe"></td><td><input data-shot-field="description" data-id="${safeText(shot.id)}" value="${safeText(shot.description || "")}" placeholder="Intention visuelle"></td><td><button class="row-icon danger" data-delete-shot="${safeText(shot.id)}" aria-label="Supprimer le plan">×</button></td></tr>`).join("") : '<tr><td colspan="7" class="empty-cell">Aucun plan. Ajoute le premier pour l’associer à une séquence.</td></tr>'}</tbody></table></div>`;
    } else if (realisationView === "storyboard") {
      $("#realisation-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">IMAGES DE RÉFÉRENCE</div><h2>Storyboard</h2></div><button class="button button-outline" data-action="add-board-frame">＋ Ajouter une vignette</button></div><div class="storyboard-grid">${p.storyboard.length ? p.storyboard.map((frame, i) => `<article class="board-card">${frame.image ? `<img src="${frame.image}" alt="Vignette ${i + 1}">` : '<div class="board-placeholder">＋</div>'}<label class="file-pick">Importer une image<input type="file" accept="image/*" data-board-image="${safeText(frame.id)}" hidden></label><label class="field">Séquence<select data-board-field="sceneId" data-id="${safeText(frame.id)}"><option value="">À relier</option>${p.scenes.map((s, j) => `<option value="${safeText(s.id)}" ${frame.sceneId === s.id ? "selected" : ""}>${String(j + 1).padStart(2, "0")} · ${safeText(s.location || s.heading)}</option>`).join("")}</select></label><input data-board-field="caption" data-id="${safeText(frame.id)}" value="${safeText(frame.caption || "")}" placeholder="Intention / cadrage"></article>`).join("") : '<div class="empty-state">Aucune vignette de storyboard.</div>'}</div>`;
    } else if (realisationView === "lieux") {
      $("#realisation-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">DÉCORS</div><h2>Lieux de tournage</h2></div><button class="button button-outline" data-action="add-location">＋ Ajouter un lieu</button></div><div class="entity-grid">${p.locations.length ? p.locations.map((loc) => `<article class="entity-card"><label class="field">Nom du lieu<input data-location-field="name" data-id="${safeText(loc.id)}" value="${safeText(loc.name || "")}"></label><label class="field">Adresse / accès<input data-location-field="address" data-id="${safeText(loc.id)}" value="${safeText(loc.address || "")}"></label><label class="field">Notes<textarea data-location-field="notes" data-id="${safeText(loc.id)}" rows="3">${safeText(loc.notes || "")}</textarea></label><button class="text-action" data-delete-location="${safeText(loc.id)}">Supprimer le lieu</button></article>`).join("") : '<div class="empty-state">Aucun lieu recensé.</div>'}</div>`;
    } else {
      $("#realisation-content").innerHTML = `<div class="section-heading"><div><div class="panel-kicker">RESSOURCES TECHNIQUES</div><h2>Matériel</h2></div><button class="button button-outline" data-action="add-equipment">＋ Ajouter un élément</button></div><div class="entity-grid">${p.equipment.length ? p.equipment.map((item) => `<article class="entity-card equipment-row"><label class="field">Matériel<input data-equipment-field="name" data-id="${safeText(item.id)}" value="${safeText(item.name || "")}"></label><label class="field">Quantité<input type="number" min="1" data-equipment-field="quantity" data-id="${safeText(item.id)}" value="${safeText(item.quantity || 1)}"></label><label class="field">Notes<input data-equipment-field="notes" data-id="${safeText(item.id)}" value="${safeText(item.notes || "")}"></label><button class="text-action" data-delete-equipment="${safeText(item.id)}">Supprimer</button></article>`).join("") : '<div class="empty-state">Aucune ressource matérielle ajoutée.</div>'}</div>`;
    }
  }

  function renderRobot() {
    const tabs = [["analyse", "Analyse"], ["continuite", "Continuité"], ["rapports", "Rapports"]];
    $("#robot-tabs").innerHTML = tabs.map(([id, label]) => `<button class="module-tab ${robotView === id ? "active" : ""}" data-robot-view="${id}">${label}</button>`).join("");
    if (!project) { $("#robot-content").innerHTML = '<div class="panel empty-module"><h2>Aucun projet à relire.</h2><p class="muted">Le Robot appliquera des contrôles déterministes aux informations saisies.</p><button class="button button-gold" data-action="new">Créer un projet</button></div>'; return; }
    const audit = project?.lastAudit;
    if (robotView === "analyse") {
      const p = project;
      const checks = [[p?.scenes.length || 0, "Séquences recensées"], [p?.characters.length || 0, "Personnages liés"], [p?.shots.length || 0, "Plans préparés"], [p?.locations.length || 0, "Lieux documentés"]];
      $("#robot-content").innerHTML = `<div class="robot-grid">${checks.map(([value, title]) => `<article class="panel robot-card"><span class="act-index">DONNÉES DU PROJET</span><strong>${String(value).padStart(2, "0")}</strong><p>${title}</p></article>`).join("")}</div><div class="panel audit-callout"><h2>Contrôles disponibles</h2><p class="muted small-copy">Champs manquants, séquences sans décor ou moment, personnages non associés, plans sans séquence et lieux inutilisés.</p><button class="button button-gold" data-action="run-audit">Lancer les contrôles</button></div>`;
    } else if (robotView === "continuite") {
      $("#robot-content").innerHTML = `<div class="panel"><div class="panel-kicker">RACCORDS DÉCLARÉS</div><h2>Points à vérifier</h2>${audit?.checks?.length ? audit.checks.map((item) => `<div class="audit-row ${item.level}"><span>${item.level === "ok" ? "✓" : "△"}</span><div><b>${safeText(item.title)}</b><small>${safeText(item.detail)}</small></div></div>`).join("") : '<div class="empty-state">Lance les contrôles locaux pour afficher les points à vérifier.</div>'}</div>`;
    } else {
      $("#robot-content").innerHTML = `<div class="panel"><div class="panel-kicker">RAPPORT LOCAL</div><h2>${audit ? `Rapport du ${safeText(formatDate(audit.createdAt))}` : "Aucun rapport créé"}</h2><p class="muted small-copy">${audit ? `${audit.checks.filter((c) => c.level !== "ok").length} point(s) à vérifier sur ${audit.checks.length} contrôles.` : "L’analyse ne modifie pas le scénario. Les résultats restent attachés au projet."}</p><button class="button button-outline" data-action="print-report">Imprimer le rapport / PDF</button>${audit?.checks?.length ? audit.checks.map((item) => `<div class="audit-row ${item.level}"><span>${item.level === "ok" ? "✓" : "△"}</span><div><b>${safeText(item.title)}</b><small>${safeText(item.detail)}</small></div></div>`).join("") : ""}</div>`;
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
    const scene = { id: makeId(), heading: "INT. DÉCOR À DÉFINIR — JOUR", intExt: "INT.", location: "Décor à définir", timeOfDay: "JOUR", action: "", paragraphs: [], characters: [], duration: "", actId: project.acts[0]?.id || null };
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
    project.characters.push({ id: makeId(), name: name.trim(), description: "", goal: "" });
    saveProject({ quiet: true });
    renderAll();
    notify(`${name.trim()} ajouté aux personnages.`);
  }

  function createShot() {
    if (!project) { notify("Crée d’abord un projet pour ajouter un plan."); openProjectDialog(); return; }
    project.shots.push({ id: makeId(), title: "", description: "", lens: "", movement: "", sceneId: "" });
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
    scene.paragraphs.push(type === "dialogue" ? { type, character: project.characters[0]?.name || "PERSONNAGE", text: "" } : { type: "action", text: "" });
    saveProject({ quiet: true });
    renderWriting();
  }

  function addAct() {
    if (!project) { openProjectDialog(); return; }
    project.acts.push({ id: makeId(), title: `Acte ${project.acts.length + 1}`, summary: "Décris le mouvement dramatique." });
    saveProject({ quiet: true }); renderAll();
  }

  function addPlot() {
    if (!project) { openProjectDialog(); return; }
    project.plots.push({ id: makeId(), title: "Nouvelle intrigue", summary: "", obstacle: "" });
    narrativeView = "intrigues"; saveProject({ quiet: true }); renderAll();
  }

  function addTimeline() {
    if (!project) { openProjectDialog(); return; }
    project.timeline.push({ id: makeId(), label: "Nouvel événement", when: "", description: "" });
    narrativeView = "chronologie"; saveProject({ quiet: true }); renderAll();
  }

  function addLocation() {
    if (!project) { openProjectDialog(); return; }
    project.locations.push({ id: makeId(), name: "Nouveau lieu", address: "", notes: "" });
    realisationView = "lieux"; saveProject({ quiet: true }); renderAll();
  }

  function addEquipment() {
    if (!project) { openProjectDialog(); return; }
    project.equipment.push({ id: makeId(), name: "", quantity: 1, notes: "" });
    realisationView = "materiel"; saveProject({ quiet: true }); renderAll();
  }

  function addBoardFrame() {
    if (!project) { openProjectDialog(); return; }
    project.storyboard.push({ id: makeId(), sceneId: "", caption: "", image: "" });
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
      const unknown = (scene.characters || []).filter((name) => !project.characters.some((c) => c.name === name));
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
    const card = $("#suggestion-card");
    card.innerHTML = `<span class="suggest-tag">${safeText(suggestion.tag)}</span><h3>${safeText(suggestion.title)}</h3><p>${safeText(suggestion.premise)}</p><p class="suggest-premise">Piste locale · modifiable à ta façon</p>`;
    $("#suggest-dialog").showModal();
  }

  function pickSuggestion() {
    const choices = SUGGESTIONS.filter((item) => item.title !== suggestion.title);
    suggestion = choices[Math.floor(Math.random() * choices.length)];
    const tag = suggestion.tag.split(" · ");
    const genre = tag[0].replaceAll(" · ", ", ").toLowerCase();
    $("#suggestion-card").innerHTML = `<span class="suggest-tag">${safeText(suggestion.tag)}</span><h3>${safeText(suggestion.title)}</h3><p>${safeText(suggestion.premise)}</p><p class="suggest-premise">Piste locale · modifiable à ta façon</p>`;
    $("#use-suggestion").dataset.suggestionGenre = genre;
  }

  function downloadProject() {
    if (!project) { notify("Aucun projet à exporter pour le moment."); return; }
    const json = JSON.stringify(project, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${slugify(project.title)}.fkproject.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify("Copie JSON exportée.");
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
      fichier: [["Nouveau projet", "new"], ["Ouvrir un fichier JSON…", "open"], ["Enregistrer sur cet appareil", "save"], ["Exporter le projet JSON…", "export"]],
      edition: [["Annuler", "undo"], ["Rétablir", "redo"], ["Mode concentration", "focus"]],
      affichage: [["Accueil", "page:accueil"], ["Studio", "page:studio"], ["Écriture", "page:ecriture"], ["Afficher / masquer le menu", "focus"]],
      projet: [["Informations du projet", "project-info"], ["Ajouter une séquence", "new-scene"], ["Exporter le projet", "export"]],
      outils: [["Vérifier les données du projet", "check"], ["Créer une sauvegarde JSON", "export"]],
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
    project[collection] = project[collection].filter((item) => item.id !== id);
    saveProject({ quiet: true }); renderAll(); notify(`${label} supprimé.`);
  }

  function refreshScriptPreview() {
    const scene = project?.scenes.find((item) => item.id === activeSceneId);
    if (!scene) return;
    const heading = `${scene.intExt || "INT."} ${scene.location || "DÉCOR À DÉFINIR"} — ${scene.timeOfDay || "JOUR"}`;
    const paras = scene.paragraphs || [];
    const body = paras.length ? paras.map((paragraph) => paragraph.type === "dialogue" ? `<p class="character-cue">${safeText(paragraph.character || "PERSONNAGE")}</p><p class="dialogue-line">${safeText(paragraph.text)}</p>` : `<p class="action-line">${safeText(paragraph.text)}</p>`).join("") : '<p class="action-line">La scène est prête à être écrite.</p>';
    $("#script-paper").innerHTML = `<p class="slugline">${safeText(heading)}</p>${body}`;
  }

  function applyFieldEdit(target) {
    const value = target.type === "checkbox" ? target.checked : target.value;
    if (target.dataset.projectField && project) {
      project[target.dataset.projectField] = value;
      if (target.dataset.projectField === "title") renderHeader();
    } else if (target.dataset.referenceField && project) {
      project.references ||= {}; project.references[target.dataset.referenceField] = value;
    } else if (target.dataset.sceneField && project) {
      const scene = project.scenes.find((item) => item.id === activeSceneId);
      if (scene) {
        scene[target.dataset.sceneField] = value;
        scene.heading = `${scene.intExt || "INT."} ${scene.location || "DÉCOR À DÉFINIR"} — ${scene.timeOfDay || "JOUR"}`;
        refreshScriptPreview();
        const row = $(`[data-scene-id="${CSS.escape(scene.id)}"] span`);
        if (row) row.textContent = scene.location || scene.heading;
      }
    } else if (target.dataset.sceneCharacter && project) {
      const scene = project.scenes.find((item) => item.id === activeSceneId);
      const character = project.characters.find((item) => item.id === target.dataset.sceneCharacter);
      if (scene && character) {
        scene.characters ||= [];
        scene.characters = value ? [...new Set([...scene.characters, character.name])] : scene.characters.filter((name) => name !== character.name);
      }
    } else if ((target.dataset.noteTitle || target.dataset.noteText) && project) {
      const id = target.dataset.noteTitle || target.dataset.noteText;
      const note = project.notes.find((item) => item.id === id);
      if (note) note[target.dataset.noteTitle ? "title" : "text"] = value;
    } else {
      const groups = [["paragraphText", "paragraphs", "text"], ["paragraphCharacter", "paragraphs", "character"], ["characterField", "characters"], ["actField", "acts"], ["plotField", "plots"], ["timelineField", "timeline"], ["shotField", "shots"], ["boardField", "storyboard"], ["locationField", "locations"], ["equipmentField", "equipment"]];
      for (const [datasetKey, collection, fixedField] of groups) {
        if (target.dataset[datasetKey] === undefined || !project) continue;
        let entity;
        let field = fixedField;
        if (datasetKey.startsWith("paragraph")) {
          entity = project.scenes.find((item) => item.id === activeSceneId)?.paragraphs?.[Number(target.dataset[datasetKey])];
          if (datasetKey === "paragraphText") field = "text";
          if (datasetKey === "paragraphCharacter") field = "character";
        } else {
          const id = target.dataset.id;
          entity = project[collection].find((item) => item.id === id);
          field = target.dataset[datasetKey];
        }
        if (entity && field) entity[field] = value;
        if (datasetKey === "paragraphText" || datasetKey === "paragraphCharacter") refreshScriptPreview();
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
      case "save-version": saveVersion(); break;
      case "run-audit": runAudit(); break;
      case "duplicate-scene": {
        const scene = project?.scenes.find((item) => item.id === activeSceneId);
        if (scene) { const copy = JSON.parse(JSON.stringify(scene)); copy.id = makeId(); project.scenes.splice(project.scenes.indexOf(scene) + 1, 0, copy); activeSceneId = copy.id; saveProject({ quiet: true }); renderAll(); }
        break;
      }
      case "delete-scene":
        if (project && activeSceneId && confirm("Supprimer cette séquence ?")) { project.scenes = project.scenes.filter((item) => item.id !== activeSceneId); activeSceneId = project.scenes[0]?.id || null; saveProject({ quiet: true }); renderAll(); }
        break;
      case "print-script": case "print-project": case "print-report": window.print(); break;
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
      case "undo": case "redo": notify("L’historique d’édition sera ajouté avec l’éditeur de scénario."); break;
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
      const moveScene = event.target.closest("[data-move-scene]");
      if (moveScene) { moveItem("scenes", moveScene.dataset.moveScene, moveScene.dataset.direction); return; }
      const moveEntity = event.target.closest("[data-move-entity]");
      if (moveEntity) { moveItem(moveEntity.dataset.moveEntity === "act" ? "acts" : moveEntity.dataset.moveEntity, moveEntity.dataset.id, moveEntity.dataset.direction); return; }
      const remove = event.target.closest("[data-delete-character],[data-delete-note],[data-delete-plot],[data-delete-timeline],[data-delete-shot],[data-delete-location],[data-delete-equipment],[data-delete-paragraph]");
      if (remove) {
        if (remove.dataset.deleteParagraph !== undefined) {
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
      if (target.matches("[data-project-field],[data-reference-field],[data-scene-field],[data-paragraph-text],[data-paragraph-character],[data-character-field],[data-act-field],[data-plot-field],[data-timeline-field],[data-shot-field],[data-board-field],[data-location-field],[data-equipment-field],[data-note-title],[data-note-text]")) applyFieldEdit(target);
    });
    document.addEventListener("change", (event) => {
      const target = event.target;
      if (target.matches("[data-scene-character],select[data-scene-field]")) applyFieldEdit(target);
      if (target.matches("[data-board-image]")) handleStoryboardImage(target);
      if (target.matches("select[data-shot-field],select[data-board-field]")) applyFieldEdit(target);
    });
    $("#project-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.currentTarget).entries());
      if (project && $("#project-dialog").dataset.editing === "true") {
        Object.assign(project, { title: values.title.trim(), kind: values.kind, genre: values.genre.trim(), author: values.author.trim(), duration: values.duration.trim(), logline: values.logline.trim() });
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
        openProjectDialog({ title: selected.title, genre: event.target.dataset.suggestionGenre || selected.tag.split(" · ")[0].toLowerCase(), logline: selected.premise });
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
    $("#help-button").addEventListener("click", () => $("#info-dialog").showModal());
    document.addEventListener("click", (event) => {
      if (!event.target.closest(".menu-bar")) { $("#menu-popover").hidden = true; $$(".menu-bar > button").forEach((button) => button.classList.remove("is-open")); }
    });
    document.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") { event.preventDefault(); saveProject(); }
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
