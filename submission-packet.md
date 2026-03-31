# Agentic Submission Studio

> A full-stack workspace that turns rough project notes into a polished submission packet with a written case study, readiness review, saved drafts, and a Loom speaking outline.

## Problem Statement

I wanted to solve a problem that a lot of strong builders run into: they may build something technically solid, but when it is time to apply, pitch, or submit their work, they struggle to convert raw notes into a clean, persuasive story. The friction usually does not come from building the project itself. It comes from translating that work into a structured write-up, a clear demo flow, and a submission that feels thoughtful rather than rushed.

This is especially painful in time-sensitive situations like applications, hackathons, fellowship submissions, and founder updates. People often end up copying prompts into a blank document, rewriting the same content multiple times, and still missing important pieces like Loom talking points, readiness checks, or a clean final structure.

I chose this problem because it is real, frequent, and highly practical. I also liked it because it sits at the intersection of product thinking, workflow design, and engineering execution. It was a good fit for agentic ideas because the experience naturally breaks into stages: intake, synthesis, review, and delivery.

## Why I Chose This Problem

I chose this problem for two reasons.

First, it is easy to underestimate how much value is lost when a good project is explained poorly. A builder can do excellent technical work and still underperform in evaluation because the story is messy, incomplete, or hard to scan.

Second, I wanted to build something that felt operational instead of theoretical. Rather than making another generic AI demo, I wanted to create a workflow tool that helps someone move from confusion to clarity. The goal was not just to generate text, but to guide the user toward a better submission outcome.

## Approach & Thought Process

I approached the project as a workflow system rather than a simple form or a one-shot text generator. My thinking was that strong submissions are rarely created in one step. They usually require several smaller steps that each do a different kind of work well.

I broke the project into four stages:

1. Intake  
   Capture the project details in a structured format that maps directly to how evaluators think. This includes the problem statement, motivation, approach, tech stack, build explanation, impact, and Loom notes.

2. Synthesis  
   Convert those raw inputs into a polished narrative. Instead of leaving the user with disconnected fields, the backend assembles them into a coherent written document with stronger flow and cleaner phrasing.

3. Review  
   Score the draft for submission readiness. The app checks whether key areas are complete, surfaces missing pieces, and gives lightweight prompts to improve weak sections before the user submits.

4. Delivery  
   Help the user get the final output out of the system. The product supports saved drafts, markdown export, loadable project history, and a Loom speaking outline so the written and spoken parts of the submission stay aligned.

What made my approach different was that I did not treat the task like “fill form, get text.” I treated it like a lightweight autonomous workflow. Each stage has a clear responsibility, and the output of one stage becomes the input to the next. That structure makes the experience more dependable, easier to explain, and more useful in practice.

## What Made The Approach Unique

The part I am most proud of is the way the product combines agentic thinking with a grounded engineering implementation.

I used agentic ideas in two ways:

- I used Codex as a coding collaborator while building the product, which helped me move quickly from an empty workspace to a working frontend and backend.
- Inside the product itself, I designed the experience around workflow stages that behave like distinct responsibilities: collect context, synthesize a narrative, review completeness, and prepare delivery.

That made the result different from a standard note-taking tool or text box. The app does not just store information. It actively reshapes it into a submission-ready packet and helps the user see what is still missing.

## Tech Stack

### Core Tools, Frameworks, and Platforms Used

- Node.js
- Native Node HTTP server
- Vanilla JavaScript
- HTML5
- CSS3
- Local JSON persistence
- REST-style API endpoints

### Agentic / Automation Tools Involved

- Codex for implementation support and rapid iteration
- Workflow-oriented backend generation pipeline
- Automated readiness scoring
- Saved draft and retrieval workflow
- Loom outline generation for demo preparation

## Build Explanation

The solution is a full-stack application with a frontend drafting workspace and a backend generation engine.

On the frontend, the user fills in a structured submission form. The form is intentionally aligned to real evaluation criteria, so the user is not guessing what kind of information belongs where. The interface supports:

- loading a sample project
- generating a polished draft
- saving the draft
- loading previous drafts
- exporting markdown
- copying the Loom outline

On the backend, the app:

- normalizes the raw form input
- splits comma-separated or line-separated entries into clean lists
- generates the written submission structure
- creates a Loom video outline
- calculates submission readiness
- stores saved projects in a local JSON file

The generation layer produces:

- a summary of the project
- section-by-section written content
- a markdown export
- a readiness score with suggestions
- a workflow summary
- a Loom speaking plan

This makes the product useful both as a drafting tool and as a final packaging tool.

## Key Features / Workflows

- Structured intake form tailored to real project-submission prompts
- Backend-generated written document from raw project notes
- Submission readiness review with actionable suggestions
- Loom script generation for a 5-10 minute walkthrough
- Saved draft history backed by local persistence
- Ability to reload previous projects and continue refining
- Markdown export for easy transfer into Google Docs, Notion, or PDF workflows
- Sample project loader to demonstrate the system instantly

## Why This Matters

This project matters to me because it solves a real communication bottleneck for builders. A lot of strong projects get weakened at the moment of explanation. The work may be excellent, but the story lands flat because the process of packaging it is rushed and fragmented.

I am proud of this project because I built something that is immediately useful. It is not just a design mockup or an idea. It is a working full-stack product with an actual frontend, an actual backend, persistence, export flow, and an end-to-end user experience.

I am also proud of how the project reflects the way I like to build: start from a real pain point, break it into clear stages, use modern tooling to move quickly, and keep the final system grounded in practical user value.

## Loom Video Outline (5-10 Minutes)

### 1. Introduction (45-60 sec)

- Introduce Agentic Submission Studio in one sentence.
- Explain the problem: strong builders often struggle to package their work into a compelling written submission and Loom walkthrough.
- Share why this problem felt meaningful to solve.

### 2. Product Walkthrough (90-120 sec)

- Show the structured intake form.
- Explain how the prompts map directly to common evaluation criteria.
- Show how the user can load sample data, generate a draft, and save progress.

### 3. Backend / System Explanation (90-120 sec)

- Explain that the backend normalizes the form input and transforms it into a polished narrative.
- Show that it also generates readiness checks, a Loom script, workflow status, and markdown output.
- Mention that saved drafts are persisted locally so the user can iterate over time.

### 4. Thought Process And Decisions (90-120 sec)

- Explain why I treated the project as a workflow rather than a plain text editor.
- Talk through the four stages: intake, synthesis, review, and delivery.
- Explain why that stage-based design is more reliable and useful than a single generic text-generation step.

### 5. Demo Moments (60-90 sec)

- Generate a draft from project inputs.
- Show the readiness score and suggestions.
- Show the Loom outline.
- Show a saved draft being loaded back into the interface.

### 6. Why I’m Proud Of It (45-60 sec)

- Emphasize that it solves a real and recurring problem.
- Highlight that it was built end-to-end as a full-stack product.
- Close with what I would improve next, such as richer export formats, cloud sync, or direct publishing flows.

## Submission Checklist

- Written document prepared
- Loom script prepared
- Record Loom video and paste the final Loom link
- Make sure viewer access is enabled for both the written doc and Loom
- Submit everything through the official form: https://forms.gle/LNzp6Z6CUxBTXB2EA

## Short Version For Forms

I built **Agentic Submission Studio**, a full-stack app that helps builders turn rough project notes into a polished submission packet. The product combines a structured frontend intake form with a backend generation pipeline that creates a written case study, a readiness score, a Loom outline, and saved draft history. I chose this problem because many strong technical projects are explained poorly under time pressure, which weakens otherwise great applications. My approach was to model the experience as a workflow with four stages: intake, synthesis, review, and delivery. I built it using Node.js, vanilla JavaScript, HTML, CSS, and local JSON persistence, and I used Codex as a coding collaborator during implementation. I am proud of it because it solves a real communication bottleneck and turns agentic workflow ideas into a practical, working product.
