const http = require("http");
const fs = require("fs/promises");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 3000;
const ROOT = __dirname;
const PUBLIC_DIR = path.join(ROOT, "..", "frontend", "public");
const DATA_DIR = path.join(ROOT, "data");
const DATA_FILE = path.join(DATA_DIR, "projects.json");

const MIME_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8"
};

async function ensureDataStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.writeFile(DATA_FILE, "[]", "utf8");
  }
}

async function readProjects() {
  await ensureDataStore();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeProjects(projects) {
  await ensureDataStore();
  await fs.writeFile(DATA_FILE, JSON.stringify(projects, null, 2), "utf8");
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": MIME_TYPES[".json"],
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload, null, 2));
}

function sendText(response, statusCode, message) {
  response.writeHead(statusCode, {
    "Content-Type": MIME_TYPES[".txt"]
  });
  response.end(message);
}

async function parseBody(request) {
  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 1_000_000) {
        reject(new Error("Request body too large."));
        request.destroy();
      }
    });

    request.on("end", () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error("Invalid JSON payload."));
      }
    });

    request.on("error", reject);
  });
}

function splitList(value) {
  if (Array.isArray(value)) {
    return value
      .map((item) => String(item || "").trim())
      .filter(Boolean);
  }

  return String(value || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeInput(payload) {
  const normalized = {
    title: String(payload.title || "").trim(),
    role: String(payload.role || "").trim(),
    projectType: String(payload.projectType || "").trim(),
    problemStatement: String(payload.problemStatement || "").trim(),
    whyChosen: String(payload.whyChosen || "").trim(),
    approach: String(payload.approach || "").trim(),
    breakdown: String(payload.breakdown || "").trim(),
    uniqueness: String(payload.uniqueness || "").trim(),
    techStack: splitList(payload.techStack),
    agenticTools: splitList(payload.agenticTools),
    buildExplanation: String(payload.buildExplanation || "").trim(),
    keyFeatures: splitList(payload.keyFeatures),
    workflows: splitList(payload.workflows),
    whyThisMatters: String(payload.whyThisMatters || "").trim(),
    impact: String(payload.impact || "").trim(),
    metrics: String(payload.metrics || "").trim(),
    demoLink: String(payload.demoLink || "").trim(),
    loomLink: String(payload.loomLink || "").trim()
  };

  normalized.title = normalized.title || "Untitled Project";
  normalized.projectType = normalized.projectType || "Agentic product case study";

  return normalized;
}

function buildNarrative(input) {
  const headingTitle = `${input.title}: ${input.projectType}`;
  const stackText = input.techStack.length
    ? input.techStack.join(", ")
    : "Node.js, frontend UI, and local persistence";
  const agenticText = input.agenticTools.length
    ? input.agenticTools.join(", ")
    : "workflow orchestration, structured generation, and automated quality checks";

  const summary = [
    `${input.title} is a ${input.projectType.toLowerCase()} designed to turn raw project information into a polished submission-ready case study.`,
    input.role
      ? `I built it in the role of ${input.role}.`
      : "I built it as a practical full-stack system rather than a concept demo.",
    `The experience combines structured intake, agentic-style draft generation, readiness scoring, and Loom planning in one workflow.`
  ].join(" ");

  const sections = [
    {
      heading: "Problem Statement",
      paragraphs: [
        input.problemStatement ||
          "The goal was to reduce the friction of turning a strong technical project into a compelling written submission that evaluators can quickly understand.",
        input.whyChosen
          ? `I chose this problem because ${input.whyChosen}`
          : "I chose this problem because many strong builders undersell their work when they have to turn messy notes into a clean narrative under time pressure."
      ]
    },
    {
      heading: "Approach & Thought Process",
      paragraphs: [
        input.approach ||
          "I approached it like an agentic workflow instead of a single form. The system first captures context, then restructures the raw information into evaluation-friendly sections, and finally reviews the output for completeness.",
        input.breakdown
          ? `I broke the work down into: ${input.breakdown}`
          : "I broke the work down into three layers: intake, narrative generation, and review.",
        input.uniqueness
          ? `What made the approach different was ${input.uniqueness}`
          : "What made the approach different was using quality scoring and Loom guidance to support both the written and spoken parts of the submission."
      ]
    },
    {
      heading: "Tech Stack",
      paragraphs: [
        `The stack includes ${stackText}.`,
        `For agentic or automation-inspired workflows, the app uses ${agenticText}.`
      ],
      bullets: [
        ...input.techStack.map((item) => `Core tool: ${item}`),
        ...input.agenticTools.map((item) => `Agentic workflow: ${item}`)
      ]
    },
    {
      heading: "Build Explanation",
      paragraphs: [
        input.buildExplanation ||
          "The backend exposes endpoints for generating drafts, calculating readiness, saving entries, and listing previous submissions. The frontend collects structured project context and renders a polished narrative preview instantly.",
        input.workflows.length
          ? `Key workflows include ${input.workflows.join(", ")}.`
          : "Key workflows include structured intake, narrative generation, readiness checks, and local project history."
      ],
      bullets: input.keyFeatures.length
        ? input.keyFeatures
        : [
            "Structured form tailored to real evaluation criteria",
            "Backend-generated submission draft with reusable sections",
            "Readiness score and missing-information prompts",
            "Loom outline generator and save/export flow"
          ]
    },
    {
      heading: "Why This Matters",
      paragraphs: [
        input.whyThisMatters ||
          "This project matters because it focuses on a real delivery bottleneck: translating technical execution into a strong, understandable narrative.",
        input.impact
          ? `The outcome I care about most is ${input.impact}`
          : "I am proud of it because it bridges product thinking, workflow design, and engineering execution in a way that is immediately useful."
      ]
    }
  ];

  if (input.metrics) {
    sections.push({
      heading: "Impact & Signals",
      paragraphs: [
        `The strongest measurable proof points from the project are: ${input.metrics}`
      ]
    });
  }

  const loomSections = [
    {
      title: "Introduction",
      duration: "0:45",
      script: [
        `Introduce ${input.title} and summarize the problem in one sentence.`,
        "Explain why this problem felt important enough to solve."
      ]
    },
    {
      title: "Product Walkthrough",
      duration: "2:00",
      script: [
        "Show the frontend intake flow and how the system structures raw information.",
        "Point out the readiness score, generated sections, and saved project history."
      ]
    },
    {
      title: "Technical Breakdown",
      duration: "2:00",
      script: [
        "Walk through the Node backend, API routes, and local persistence layer.",
        "Explain how the generation pipeline turns form inputs into a polished document."
      ]
    },
    {
      title: "Agentic Decisions",
      duration: "1:30",
      script: [
        "Explain the stepwise workflow: intake, synthesis, review, and output guidance.",
        "Highlight why modular workflow stages are more reliable than a single giant prompt."
      ]
    },
    {
      title: "Wrap-Up",
      duration: "0:45",
      script: [
        "Summarize why the project is meaningful to you.",
        "Mention what you would improve next if you had another iteration."
      ]
    }
  ];

  const markdown = [
    `# ${headingTitle}`,
    "",
    summary,
    "",
    ...sections.flatMap((section) => {
      const lines = [`## ${section.heading}`, ""];

      for (const paragraph of section.paragraphs || []) {
        lines.push(paragraph, "");
      }

      for (const bullet of section.bullets || []) {
        lines.push(`- ${bullet}`);
      }

      if (section.bullets && section.bullets.length) {
        lines.push("");
      }

      return lines;
    }),
    "## Loom Video Plan",
    "",
    ...loomSections.flatMap((section) => [
      `### ${section.title} (${section.duration})`,
      "",
      ...section.script.map((line) => `- ${line}`),
      ""
    ]),
    "## Submission Checklist",
    "",
    `- Written document ready`,
    `- Loom link ${input.loomLink ? "added" : "pending"}`,
    `- Demo link ${input.demoLink ? "added" : "optional / pending"}`,
    `- Viewer access checked before final submission`
  ].join("\n");

  return {
    title: headingTitle,
    summary,
    sections,
    markdown,
    loomSections
  };
}

function buildReadiness(input) {
  const checks = [
    {
      label: "Problem statement is specific",
      complete: input.problemStatement.length >= 30
    },
    {
      label: "Reason for choosing the problem is clear",
      complete: input.whyChosen.length >= 20
    },
    {
      label: "Approach explains breakdown and workflow",
      complete: input.approach.length >= 30 || input.breakdown.length >= 30
    },
    {
      label: "Tech stack is documented",
      complete: input.techStack.length >= 2
    },
    {
      label: "Agentic tools or automation are described",
      complete: input.agenticTools.length >= 1
    },
    {
      label: "Build explanation covers how it works",
      complete: input.buildExplanation.length >= 30 || input.workflows.length >= 2
    },
    {
      label: "Why it matters is explained",
      complete: input.whyThisMatters.length >= 20
    },
    {
      label: "Loom link is present",
      complete: Boolean(input.loomLink)
    }
  ];

  const completed = checks.filter((check) => check.complete).length;
  const score = Math.round((completed / checks.length) * 100);
  let label = "Early draft";

  if (score >= 85) {
    label = "Submission ready";
  } else if (score >= 65) {
    label = "Strong draft";
  } else if (score >= 45) {
    label = "Developing";
  }

  const suggestions = [];

  if (input.problemStatement.length < 30) {
    suggestions.push("Make the problem statement more concrete with the pain point and who experiences it.");
  }
  if (!input.agenticTools.length) {
    suggestions.push("Add the agentic tools, automations, or workflow ideas that made the solution modern and differentiated.");
  }
  if (!input.loomLink) {
    suggestions.push("Add the Loom link before submission so the packet is complete.");
  }
  if (!input.metrics) {
    suggestions.push("Add one or two outcome signals such as time saved, users helped, or workflow quality improvements.");
  }

  return {
    score,
    label,
    checks,
    suggestions
  };
}

function buildWorkflow(input, readiness) {
  return [
    {
      name: "Intake",
      status: "complete",
      description: `Captured ${[
        input.problemStatement,
        input.approach,
        input.buildExplanation
      ].filter(Boolean).length} major narrative inputs from the form.`
    },
    {
      name: "Synthesis",
      status: "complete",
      description: "Structured the project into evaluator-friendly sections and generated a reusable markdown document."
    },
    {
      name: "Review",
      status: readiness.score >= 65 ? "complete" : "attention",
      description: `Submission readiness evaluated at ${readiness.score} with ${readiness.suggestions.length} improvement prompt(s).`
    },
    {
      name: "Delivery",
      status: input.loomLink ? "complete" : "pending",
      description: input.loomLink
        ? "The submission includes a Loom reference and is ready for final packaging."
        : "Add a Loom video link to fully complete the submission packet."
    }
  ];
}

function generateProjectPackage(payload) {
  const input = normalizeInput(payload);
  const document = buildNarrative(input);
  const readiness = buildReadiness(input);
  const workflow = buildWorkflow(input, readiness);

  return {
    input,
    document,
    readiness,
    workflow,
    generatedAt: new Date().toISOString()
  };
}

async function serveStatic(request, response) {
  const safePath = path.normalize(decodeURIComponent(request.url.split("?")[0]));
  const requested = safePath === "/" ? "/index.html" : safePath;
  const fullPath = path.join(PUBLIC_DIR, requested);

  if (!fullPath.startsWith(PUBLIC_DIR)) {
    sendText(response, 403, "Forbidden");
    return;
  }

  try {
    const stat = await fs.stat(fullPath);
    const filePath = stat.isDirectory() ? path.join(fullPath, "index.html") : fullPath;
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const content = await fs.readFile(filePath);

    response.writeHead(200, {
      "Content-Type": contentType
    });
    response.end(content);
  } catch {
    sendText(response, 404, "Not found");
  }
}

async function handleApi(request, response) {
  const url = new URL(request.url, `http://${request.headers.host}`);

  if (request.method === "GET" && url.pathname === "/api/health") {
    sendJson(response, 200, { status: "ok", timestamp: new Date().toISOString() });
    return;
  }

  if (request.method === "GET" && url.pathname === "/api/projects") {
    const projects = await readProjects();
    const summary = projects
      .slice()
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
      .map((project) => ({
        id: project.id,
        title: project.input.title,
        projectType: project.input.projectType,
        readiness: project.readiness,
        updatedAt: project.updatedAt
      }));

    sendJson(response, 200, { projects: summary });
    return;
  }

  if (request.method === "GET" && url.pathname.startsWith("/api/projects/")) {
    const projectId = url.pathname.split("/").pop();
    const projects = await readProjects();
    const project = projects.find((item) => item.id === projectId);

    if (!project) {
      sendJson(response, 404, { error: "Project not found." });
      return;
    }

    sendJson(response, 200, { project });
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/generate") {
    try {
      const payload = await parseBody(request);
      const generated = generateProjectPackage(payload);
      sendJson(response, 200, generated);
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  if (request.method === "POST" && url.pathname === "/api/projects") {
    try {
      const payload = await parseBody(request);
      const generated = generateProjectPackage(payload);
      const projects = await readProjects();
      const timestamp = new Date().toISOString();
      const requestedId = String(payload.id || "").trim();
      const existingIndex = requestedId
        ? projects.findIndex((item) => item.id === requestedId)
        : -1;
      const record = {
        id: existingIndex >= 0 ? projects[existingIndex].id : crypto.randomUUID(),
        ...generated,
        createdAt: existingIndex >= 0 ? projects[existingIndex].createdAt : timestamp,
        updatedAt: timestamp
      };

      if (existingIndex >= 0) {
        projects[existingIndex] = record;
      } else {
        projects.push(record);
      }

      await writeProjects(projects);
      sendJson(response, 201, { project: record });
    } catch (error) {
      sendJson(response, 400, { error: error.message });
    }
    return;
  }

  sendJson(response, 404, { error: "API route not found." });
}

const server = http.createServer(async (request, response) => {
  try {
    if (!request.url) {
      sendText(response, 400, "Bad request");
      return;
    }

    if (request.url.startsWith("/api/")) {
      await handleApi(request, response);
      return;
    }

    await serveStatic(request, response);
  } catch (error) {
    sendJson(response, 500, {
      error: "Internal server error.",
      details: error.message
    });
  }
});

ensureDataStore()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Agentic Submission Studio running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
  });
