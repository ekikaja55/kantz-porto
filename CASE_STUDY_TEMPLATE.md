# Case Study Markdown Template

Reference template and formatting contract for project descriptions rendered on `/projects/[slug]` via `src/lib/utils/markdown.ts`.

---

## Prompt Shortcut for AI Agents

When asking an AI agent to generate a new project case study, point it to this file:

> Write a project case study for `<Project Name>` following `@CASE_STUDY_TEMPLATE.md` strictly. Use only factual details from the codebase/notes provided, no fabricated metrics, and obey every parser constraint listed in this file.

---

## Parser & Rendering Contract (`src/lib/utils/markdown.ts`)

1. **Start headings at `##` (never `#`):** The page hero already renders `<h1>` (project title) and `<h2>` ("Program Notes"). Starting at `##` maps cleanly to `<h3>` (display serif) and `###` to `<h4>`. Including `#` shifts the entire hierarchy down one level.
2. **Flat lists only (no nested lists):** Indented sub-bullets are not supported by the custom parser. Use single-level lists with `- **Label:** Concise explanation.`
3. **Italic syntax:** Use `*italic*` with no inner spaces. Underscore `_italic_` is not parsed.
4. **Fenced code blocks:** Always use triple backticks (` ``` `) on their own lines, never single backticks across multiple lines. Keep lines <= 65 characters wide for mobile readability.
5. **Tables:** Use standard GFM pipe tables with **at most 3 columns** so mobile horizontal scrolling stays clean.
6. **Unsupported syntax (do not use):** Raw HTML (`<br>`, `<div>`), Markdown images (`![alt](url)` — upload screenshots to the project gallery instead), strikethrough (`~~text~~`), task checkboxes (`- [x]`), footnotes, and Unicode emojis.
7. **Language & honesty:** Write all public case study copy in English. Never invent numbers, traffic stats, or benchmarks.

---

## Template (Copy Below This Line)

````markdown
## Overview

One concise paragraph (2-4 sentences) explaining what the product is, who it serves, and its core engineering value.

## Problem & Constraints

- **Primary pain point:** Describe the concrete limitation of the existing workflow or legacy system.
- **Technical constraints:** Note real-world bounds such as mobile performance, offline execution, security, or zero-cost infrastructure.

---

## Technical Architecture

One short paragraph summarizing the system shape (e.g., full-stack monolith, serverless API, on-device inference) and how key boundaries are separated.

| Layer | Technology | Responsibility |
| --- | --- | --- |
| Framework & UI | Svelte 5, SvelteKit, Tailwind CSS | SSR, routing, and responsive interface |
| Data & Storage | PostgreSQL, Drizzle ORM | Persistent schema and transactional queries |
| Auth & Protection | Better Auth, Upstash Redis | Session authentication and rate limiting |

```text
/           -> Public route summary
/admin      -> Protected management dashboard
```

---

## Key Engineering Decisions

### 1. First Engineering Challenge

- **Challenge:** Specific failure mode, edge case, or performance bottleneck encountered during implementation.
- **Solution:** Concrete technical design chosen and why it solves the root cause cleanly.

### 2. Second Engineering Challenge

- **Challenge:** Second high-signal challenge (e.g., clock skew, rate limiting, accessibility contrast, offline inference).
- **Solution:** Specific implementation details and verification method.

---

## Outcomes

- **Verified technical result:** Concrete measurable outcome (e.g., WCAG contrast ratio, rate-limit thresholds, bundle/load behavior, or offline latency).
- **Operational impact:** How the delivered system improved reliability, maintainability, or real-world event/client workflows.
````
