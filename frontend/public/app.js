const STORAGE_KEY = "agentic-submission-studio";

const SAMPLE_PROJECT = {
  title: "Autonomous Bug Triage Assistant",
  role: "Solo full-stack builder",
  projectType: "Agentic engineering workflow platform",
  problemStatement:
    "Engineering teams lose time in the first mile of bug resolution. Incoming reports are often incomplete, routed late, and missing the operational context needed to judge severity or ownership, so engineers spend time clarifying and coordinating before they can fix anything.",
  whyChosen:
    "I chose this problem because it is universal across product teams, painful in a measurable way, and especially well suited to agentic workflows that combine reasoning, information gathering, and action.",
  approach:
    "I treated the system like a workflow instead of a chatbot. The product first structures raw reports, then gathers evidence, then makes routing and severity decisions, and finally drafts actions or follow-up questions.",
  breakdown:
    "I split the system into intake, context retrieval, decisioning, and action layers so each stage had a clear responsibility and could be reviewed independently.",
  uniqueness:
    "the project uses confidence-aware workflow stages and human review points instead of relying on one giant prompt and hoping the output is trustworthy.",
  techStack:
    "Node.js\nVanilla JavaScript\nREST APIs\nLocal JSON persistence\nResponsive CSS\nDocker-ready architecture",
  agenticTools:
    "Structured generation pipeline\nReadiness scoring\nWorkflow orchestration mindset\nCodex-assisted implementation",
  buildExplanation:
    "The frontend collects project details and sends them to the backend. The backend normalizes the input, composes a narrative document, calculates readiness, generates a Loom speaking plan, and persists drafts to local storage on disk. The UI then renders the generated packet and lets the user iterate quickly.",
  keyFeatures:
    "Structured intake aligned with evaluation prompts\nGenerated written submission sections\nReadiness score with improvement suggestions\nLoom speaking outline\nSaved draft history",
  workflows:
    "Project intake\nNarrative synthesis\nSubmission review\nLoom preparation",
  whyThisMatters:
    "I am proud of this project because it solves a real communication gap for builders. Strong projects often get ignored because the story is messy, and this product makes the story as deliberate as the code.",
  impact:
    "It makes a project easier to explain, easier to demo, and faster to submit with confidence.",
  metrics:
    "Transforms a blank submission into a structured draft in one pass and keeps iteration history inside the same workspace.",
  demoLink: "",
  loomLink: ""
};

const state = {
  currentProjectId: null,
  currentPackage: null
};

const form = document.getElementById("project-form");
const sampleButton = document.getElementById("sample-button");
const generateButton = document.getElementById("generate-button");
const saveButton = document.getElementById("save-button");
const exportButton = document.getElementById("export-button");
const copyButton = document.getElementById("copy-button");
const heroScore = document.getElementById("hero-score");
const heroLabel = document.getElementById("hero-label");
const heroWorkflow = document.getElementById("hero-workflow");
const scoreValue = document.getElementById("score-value");
const scoreLabel = document.getElementById("score-label");
const scoreSummary = document.getElementById("score-summary");
const checklist = document.getElementById("checklist");
const suggestions = document.getElementById("suggestions");
const documentPreview = document.getElementById("document-preview");
const loomPreview = document.getElementById("loom-preview");
const savedProjects = document.getElementById("saved-projects");
const sectionTemplate = document.getElementById("document-section-template");
const scoreRing = document.querySelector(".score__ring");

async function requestJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data;
}

function collectFormData() {
  return Object.fromEntries(new FormData(form).entries());
}

function populateForm(values) {
  Object.entries(values).forEach(([key, value]) => {
    const field = form.elements.namedItem(key);
    if (field) {
      field.value = Array.isArray(value) ? value.join("\n") : value;
    }
  });
  persistForm();
}

function persistForm() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(collectFormData()));
}

function restoreForm() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return;
  }

  try {
    populateForm(JSON.parse(raw));
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
}

function updateScoreRing(score) {
  const degrees = Math.max(0, Math.min(100, score)) * 3.6;
  scoreRing.style.background = [
    "radial-gradient(circle at center, rgba(255, 248, 238, 1) 0 48px, transparent 49px)",
    `conic-gradient(var(--accent) 0deg ${degrees}deg, rgba(15, 118, 110, 0.16) ${degrees}deg 360deg)`
  ].join(",");
}

function renderReadiness(readiness) {
  heroScore.textContent = readiness.score;
  heroLabel.textContent = readiness.label;
  scoreValue.textContent = readiness.score;
  scoreLabel.textContent = readiness.label;
  scoreSummary.textContent =
    readiness.suggestions.length > 0
      ? `${readiness.suggestions.length} improvement prompt(s) still worth addressing before submission.`
      : "This draft looks cohesive and ready for final formatting.";

  updateScoreRing(readiness.score);

  checklist.innerHTML = "";
  if (!readiness.checks.length) {
    suggestions.innerHTML = "";
    return;
  }

  readiness.checks.forEach((check) => {
    const item = document.createElement("article");
    item.className = "check-item";

    const label = document.createElement("strong");
    label.textContent = check.label;

    const pill = document.createElement("span");
    pill.className = `status-pill ${check.complete ? "status-pill--done" : "status-pill--todo"}`;
    pill.textContent = check.complete ? "Done" : "Needs work";

    item.append(label, pill);
    checklist.appendChild(item);
  });

  suggestions.innerHTML = "";
  if (!readiness.suggestions.length) {
    const card = document.createElement("article");
    card.className = "suggestion-card";
    const heading = document.createElement("h3");
    heading.textContent = "No blocking gaps";
    const note = document.createElement("p");
    note.textContent = "Your draft already covers the main submission areas clearly.";
    card.append(heading, note);
    suggestions.appendChild(card);
    return;
  }

  const card = document.createElement("article");
  card.className = "suggestion-card";
  const heading = document.createElement("h3");
  heading.textContent = "Next improvements";
  const list = document.createElement("ul");
  readiness.suggestions.forEach((suggestion) => {
    const item = document.createElement("li");
    item.textContent = suggestion;
    list.appendChild(item);
  });
  card.append(heading, list);
  suggestions.appendChild(card);
}

function renderDocument(documentData) {
  documentPreview.className = "document-preview";
  documentPreview.innerHTML = "";

  const summary = document.createElement("div");
  summary.className = "summary";
  summary.textContent = documentData.summary;
  documentPreview.appendChild(summary);

  documentData.sections.forEach((section) => {
    const fragment = sectionTemplate.content.cloneNode(true);
    const wrapper = fragment.querySelector(".doc-section");
    const heading = fragment.querySelector("h3");
    const paragraphContainer = fragment.querySelector(".doc-paragraphs");
    const bulletList = fragment.querySelector(".doc-bullets");

    heading.textContent = section.heading;

    (section.paragraphs || []).forEach((paragraph) => {
      const node = document.createElement("p");
      node.textContent = paragraph;
      paragraphContainer.appendChild(node);
    });

    if (section.bullets?.length) {
      section.bullets.forEach((bullet) => {
        const item = document.createElement("li");
        item.textContent = bullet;
        bulletList.appendChild(item);
      });
    } else {
      bulletList.remove();
    }

    wrapper.style.animationDelay = `${Math.random() * 90}ms`;
    documentPreview.appendChild(fragment);
  });
}

function renderLoom(loomSections) {
  loomPreview.className = "loom-preview";
  loomPreview.innerHTML = "";

  loomSections.forEach((section) => {
    const card = document.createElement("article");
    card.className = "loom-card";

    const heading = document.createElement("h3");
    heading.textContent = `${section.title} (${section.duration})`;

    const list = document.createElement("ul");
    section.script.forEach((line) => {
      const item = document.createElement("li");
      item.textContent = line;
      list.appendChild(item);
    });

    card.append(heading, list);
    loomPreview.appendChild(card);
  });
}

function renderWorkflow(workflow) {
  const summary = workflow
    .map((step) => `${step.name}: ${step.status}`)
    .join(" | ");
  heroWorkflow.textContent = summary;
}

function renderPackage(projectPackage) {
  state.currentPackage = projectPackage;
  renderReadiness(projectPackage.readiness);
  renderDocument(projectPackage.document);
  renderLoom(projectPackage.document.loomSections);
  renderWorkflow(projectPackage.workflow);
}

function renderSavedProjects(projects) {
  if (!projects.length) {
    savedProjects.className = "saved-projects empty-state";
    savedProjects.textContent = "No saved drafts yet.";
    return;
  }

  savedProjects.className = "saved-projects";
  savedProjects.innerHTML = "";

  projects.forEach((project) => {
    const card = document.createElement("article");
    card.className = "saved-card";
    card.dataset.projectId = project.id;

    const heading = document.createElement("h3");
    heading.textContent = project.title;

    const type = document.createElement("p");
    type.textContent = project.projectType;

    const meta = document.createElement("div");
    meta.className = "saved-card__meta";

    const readiness = document.createElement("span");
    readiness.textContent = `${project.readiness.score}% ready`;

    const updated = document.createElement("span");
    updated.textContent = new Date(project.updatedAt).toLocaleString();

    meta.append(readiness, updated);
    card.append(heading, type, meta);
    savedProjects.appendChild(card);
  });
}

function buildLoomText(loomSections) {
  return loomSections
    .flatMap((section) => [
      `${section.title} (${section.duration})`,
      ...section.script.map((line) => `- ${line}`),
      ""
    ])
    .join("\n")
    .trim();
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function slugify(value) {
  return String(value || "project")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 1800);
}

async function generateDraft() {
  persistForm();
  const projectPackage = await requestJson("/api/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(collectFormData())
  });

  renderPackage(projectPackage);
  showToast("Draft generated.");
}

async function saveDraft() {
  persistForm();
  const payload = collectFormData();
  if (state.currentProjectId) {
    payload.id = state.currentProjectId;
  }

  const data = await requestJson("/api/projects", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  state.currentProjectId = data.project.id;
  renderPackage(data.project);
  await refreshProjects();
  showToast("Draft saved.");
}

async function refreshProjects() {
  const data = await requestJson("/api/projects");
  renderSavedProjects(data.projects);
}

async function loadProject(projectId) {
  const data = await requestJson(`/api/projects/${encodeURIComponent(projectId)}`);
  state.currentProjectId = data.project.id;
  populateForm(data.project.input);
  renderPackage(data.project);
  showToast("Draft loaded.");
}

function exportMarkdown() {
  if (!state.currentPackage) {
    showToast("Generate a draft first.");
    return;
  }

  const title = slugify(state.currentPackage.input.title);
  downloadFile(`${title}.md`, state.currentPackage.document.markdown, "text/markdown");
  showToast("Markdown exported.");
}

function copyLoomOutline() {
  if (!state.currentPackage) {
    showToast("Generate a draft first.");
    return;
  }

  const loomText = buildLoomText(state.currentPackage.document.loomSections);
  navigator.clipboard.writeText(loomText)
    .then(() => showToast("Loom outline copied."))
    .catch(() => showToast("Clipboard access failed."));
}

async function loadSampleProject() {
  state.currentProjectId = null;
  populateForm(SAMPLE_PROJECT);
  await generateDraft();
}

async function checkHealth() {
  try {
    await requestJson("/api/health");
  } catch (error) {
    heroLabel.textContent = "Backend unavailable";
    heroWorkflow.textContent = error.message;
  }
}

function handleSavedProjectClick(event) {
  const card = event.target.closest("[data-project-id]");
  if (!card) {
    return;
  }

  loadProject(card.dataset.projectId).catch((error) => showToast(error.message));
}

function setInitialEmptyState() {
  renderSavedProjects([]);
  renderReadiness({
    score: 0,
    label: "Waiting for input",
    checks: [],
    suggestions: []
  });
  documentPreview.className = "document-preview empty-state";
  documentPreview.textContent = "Generate a draft to see your structured write-up here.";
  loomPreview.className = "loom-preview empty-state";
  loomPreview.textContent = "Your 5-10 minute recording plan will appear here.";
}

form.addEventListener("input", persistForm);
sampleButton.addEventListener("click", () => loadSampleProject().catch((error) => showToast(error.message)));
generateButton.addEventListener("click", () => generateDraft().catch((error) => showToast(error.message)));
saveButton.addEventListener("click", () => saveDraft().catch((error) => showToast(error.message)));
exportButton.addEventListener("click", exportMarkdown);
copyButton.addEventListener("click", copyLoomOutline);
savedProjects.addEventListener("click", handleSavedProjectClick);

async function bootstrap() {
  setInitialEmptyState();
  restoreForm();
  await Promise.allSettled([checkHealth(), refreshProjects()]);
}

bootstrap();
