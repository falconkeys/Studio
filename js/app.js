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
      scenes: [],
      characters: [],
      acts: [
        { id: makeId(), title: "Acte I · Exposition", summary: "Présenter le personnage, son monde et l’élément déclencheur." },
        { id: makeId(), title: "Acte II · Confrontation", summary: "Faire grandir les obstacles et pousser le personnage à agir." },
        { id: makeId(), title: "Acte III · Résolution", summary: "Conduire le récit à son choix décisif et à sa conséquence." }
      ],
      shots: [],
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
      shots: Array.isArray(value.shots) ? value.shots : [],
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
    const name = project?.title || "Ton prochain film";
    $("#studio-film-title").textContent = name;
    $("#studio-logline").textContent = project?.logline || "Ouvre ou crée un projet pour commencer à construire son univers.";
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
    const rows = [["Synopsis", project?.logline], ["Scénario", scenes], ["Personnages", characters], ["Préparation", shots]];
    $("#studio-progress").innerHTML = rows.map(([label, value]) => `<div class="progress-row"><span>${label}</span><small>${value ? "Renseigné" : "À commencer"}</small></div>`).join("");
  }

  function renderWriting() {
    const list = $("#scene-list");
    const scenes = project?.scenes || [];
    if (!scenes.length) {
      list.innerHTML = '<div class="empty-state">Pas encore de séquence.</div>';
      $("#scene-number").textContent = "Aucune séquence";
      $("#script-paper").innerHTML = '<div class="empty-state">Crée un projet et ajoute ta première séquence.</div>';
      $("#scene-inspector").textContent = "Ajoute une séquence pour commencer.";
      return;
    }
    if (!scenes.some((scene) => scene.id === activeSceneId)) activeSceneId = scenes[0].id;
    list.innerHTML = scenes.map((scene, index) => `<button class="scene-row ${scene.id === activeSceneId ? "active" : ""}" data-scene-id="${safeText(scene.id)}"><small>${String(index + 1).padStart(2, "0")}</small><span>${safeText(scene.location || scene.heading || "Séquence sans titre")}</span></button>`).join("");
    const index = scenes.findIndex((scene) => scene.id === activeSceneId);
    const scene = scenes[index];
    $("#scene-number").textContent = `SÉQUENCE ${String(index + 1).padStart(2, "0")} / ${String(scenes.length).padStart(2, "0")}`;
    const heading = scene.heading || [scene.intExt, scene.location, scene.timeOfDay].filter(Boolean).join(" — ") || "INT. DÉCOR À DÉFINIR — JOUR";
    const paragraphs = Array.isArray(scene.paragraphs) ? scene.paragraphs : (scene.action ? [{ type: "action", text: scene.action }, ...(scene.dialogue ? [{ type: "dialogue", character: scene.character || "PERSONNAGE", text: scene.dialogue }] : [])] : []);
    const body = paragraphs.length ? paragraphs.map((paragraph) => paragraph.type === "dialogue" ? `<p class="character-cue">${safeText(paragraph.character || "PERSONNAGE")}</p><p class="dialogue-line">${safeText(paragraph.text)}</p>` : `<p class="action-line">${safeText(paragraph.text)}</p>`).join("") : '<p class="action-line">La scène est prête à être écrite.</p>';
    $("#script-paper").innerHTML = `<p class="slugline">${safeText(heading)}</p>${body}`;
    const fields = [["Décor", scene.location || "À définir"], ["Moment", scene.timeOfDay || "À définir"], ["Personnages", (scene.characters || []).join(", ") || "À renseigner"], ["Durée", scene.duration || "À estimer"]];
    $("#scene-inspector").innerHTML = `<dl>${fields.map(([label, value]) => `<dt>${label}</dt><dd>${safeText(value)}</dd>`).join("")}</dl>`;
  }

  function renderNarrative() {
    const acts = project?.acts || blankProject().acts;
    const characters = project?.characters || [];
    const actMarkup = acts.map((act, index) => `<article class="panel act-card"><span class="act-index">${String(index + 1).padStart(2, "0")} / ${String(acts.length).padStart(2, "0")}</span><h2>${safeText(act.title || `Acte ${index + 1}`)}</h2><p>${safeText(act.summary || "Décris le mouvement dramatique de cet acte.")}</p><div class="placeholder-note"><span>◇</span>${project?.scenes[index]?.heading ? safeText(project.scenes[index].heading) : "Aucune séquence associée"}</div></article>`).join("");
    const characterMarkup = characters.map((character) => `<article class="panel act-card character-card"><span class="act-index">PERSONNAGE</span><h2>${safeText(character.name)}</h2><p>${safeText(character.description || "Fiche à compléter.")}</p><div class="placeholder-note"><span>↗</span>${safeText(character.goal || "Objectif à définir")}</div></article>`).join("");
    $("#narrative-content").innerHTML = `${actMarkup}${characterMarkup}`;
  }

  function renderRealisation() {
    const shots = project?.shots || [];
    const samples = shots.length ? shots : [{ title: "Le cadre à imaginer", description: "Ajoute un plan pour commencer ton découpage technique." }];
    $("#realisation-content").innerHTML = samples.map((shot, index) => `<article class="panel robot-card"><span class="act-index">PLAN ${String(index + 1).padStart(2, "0")}</span><strong>${safeText(shot.title || shot.value || "Plan sans titre")}</strong><p>${safeText(shot.description || `${shot.value || "Valeur de plan à définir"} · ${shot.movement || "Mouvement à définir"}`)}</p><div class="placeholder-note"><span>▣</span>${safeText(shot.scene || "À relier à une séquence")}</div></article>`).join("");
  }

  function renderRobot() {
    const scenes = project?.scenes || [];
    const characters = project?.characters || [];
    const checks = [
      [String(scenes.length).padStart(2, "0"), "Séquences recensées", "Données présentes dans le projet"],
      [String(characters.length).padStart(2, "0"), "Personnages", "Fiches associées au récit"],
      [project?.logline ? "Prêt" : "À faire", "Logline", "Champ d’information du projet"]
    ];
    $("#robot-content").innerHTML = checks.map(([value, title, note]) => `<article class="panel robot-card"><span class="act-index">ÉTAT DU PROJET</span><strong>${value}</strong><p>${title} · ${note}</p></article>`).join("");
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
    const scene = { id: makeId(), heading: "INT. DÉCOR À DÉFINIR — JOUR", intExt: "INT.", location: "Décor à définir", timeOfDay: "JOUR", action: "", paragraphs: [], characters: [], duration: "" };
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
    const title = window.prompt("Intitulé du plan (ex. Plan moyen — fixe) :");
    if (!title?.trim()) return;
    project.shots.push({ id: makeId(), title: title.trim(), description: "", scene: "" });
    saveProject({ quiet: true });
    renderAll();
    notify("Plan ajouté au découpage.");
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

  function handleAction(action, target) {
    $("#menu-popover").hidden = true;
    $$(".menu-bar > button").forEach((button) => button.classList.remove("is-open"));
    switch (action) {
      case "new": openProjectDialog(); break;
      case "open": openFilePicker(); break;
      case "save": saveProject(); break;
      case "export": downloadProject(); break;
      case "suggest": suggestion = SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)]; showSuggestion(); break;
      case "project-info": openProjectDialog(project || {}); break;
      case "new-scene": createScene(); break;
      case "add-character": createCharacter(); break;
      case "add-shot": createShot(); break;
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
      case "check": checkProject(); break;
      case "undo": case "redo": notify("L’historique d’édition sera ajouté avec l’éditeur de scénario."); break;
      default: if (action.startsWith("page:")) showPage(action.slice(5));
    }
    if (target?.closest("dialog")) target.closest("dialog").close();
  }

  function bindEvents() {
    $$(".nav-item").forEach((button) => button.addEventListener("click", () => showPage(button.dataset.page)));
    $$('[data-page-link]').forEach((button) => button.addEventListener("click", () => showPage(button.dataset.pageLink)));
    $$('[data-action]').forEach((button) => button.addEventListener("click", () => handleAction(button.dataset.action, button)));
    $$("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog").close()));
    $$("[data-menu]").forEach((button) => button.addEventListener("click", () => showMenu(button.dataset.menu, button)));
    $("#menu-popover").addEventListener("click", (event) => {
      const button = event.target.closest("[data-action]");
      if (button) handleAction(button.dataset.action, button);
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
