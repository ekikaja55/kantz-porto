# Agent Operating Guidelines: kantz-porto

> Permanent engineering contract for AI coding agents working on this repository.

---

## 1. Core Technology Stack

- **Framework:** SvelteKit with Svelte 5, runes only (`$state`, `$derived`, `$props`, `$effect`).
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), `@tailwindcss/forms`.
- **Media:** `@sveltejs/enhanced-img` (configured in `vite.config.ts`).
- **Database and ORM:** PostgreSQL hosted on Supabase, accessed through the pooler `DATABASE_URL` with Drizzle ORM (`drizzle-orm`, `drizzle-kit`, `postgres`). **No Supabase SDK.** Do not add `@supabase/*`.
- **Authentication:** Better Auth with the Drizzle adapter and SvelteKit cookie integration. Auth session lookup in `src/hooks.server.ts` is strictly scoped to `/admin`, `/login`, `/api/auth`, and `/api/upload` so public edge-cached routes never read auth cookies or query session tables.
- **Security and rate limiting:** Upstash Redis (`@upstash/ratelimit`, `@upstash/redis`).
- **Deployment target:** Vercel via `@sveltejs/adapter-vercel`.

---

## 2. Architecture Boundaries

1. **Public Portfolio (`src/routes/(public)/**`):**
   - Currently reset to a minimal single-page baseline (`/`) using hash section anchors (`#about`, `#projects`, `#skills`, `#experience`, `#contact`) and `(public)/+error.svelte` for fallback errors while preparing v3 design research.
   - Edge-cached via `PUBLIC_PAGE_CACHE_HEADERS` (`src/lib/server/cache.ts`). Never read auth cookies or `locals.user` on public routes.
2. **Admin and Login (`src/routes/admin/**`, `src/routes/login/**`):**
   - Uses `mode-watcher` (class `.dark`), Tailwind neutral tokens (`--font-sans`, `--font-display`, `--font-mono` in `src/routes/layout.css`), `@iconify/svelte` (`solar:*`), and shared components (`Modal`, `ToastContainer`, `NavigationProgress`, `Skeleton`, `ThemeToggle`, `ProjectImageUploader`).
   - Never break or restyle admin/login when editing public UI.
3. **Root `src/routes/+layout.svelte`:**
   - Never remove or rename `document.body.dataset.hydrated = 'true'` (end-to-end tests rely on it). Never remove `<ModeWatcher />`.
   - Never recreate a root `src/routes/+layout.server.ts` that reads `locals.user` (it would leak session state into public cached HTML).
4. **Database Safety:**
   - Never run destructive database commands (`db:push`, `db:migrate`, drops) without explicit user approval. You may run `npm run db:generate` and present the SQL migration for manual review.
5. **Dependencies:**
   - Do not install new runtime dependencies without user approval.

---

## 3. Code Standards

1. **No emoji, no pictographic symbols.**
   - Forbidden anywhere: UI, source, comments, commit messages, docs. Allowed: plain ASCII (`>`, `$`, `*`, `[x]`, `|`, `-`, `+`).
2. **Svelte 5 runes only.**
   - No `export let`, `$:`, `createEventDispatcher`, `<slot />`, or legacy store patterns.
   - Never mutate reactive `$state` inside `$effect` without `untrack`, and never mutate state inside getters. Use `afterNavigate` for router lifecycle tracking.
3. **Language:** English only for all public UI copy, code, types, comments, and commit messages.
4. **Type safety:** strict TypeScript, no `any`.
5. **Privacy:** Never render private personal details (birth date, birth place, age).

---

## 4. Verification Gates & Git Safety

Run before reporting code changes as done:

```bash
npm run check          # must be zero errors and zero warnings
npm run lint
npm run test:unit -- --run
```

Run `npm run build` after deleting files/dependencies or before commits. Run `npm run test:e2e` when UI flows change or when requested.

- **Git Safety:** Never commit, push, branch, or stash unless explicitly instructed by the user.
- **Svelte MCP:** Use the Svelte MCP server (`list-sections`, `get-documentation`) when runes behavior or SvelteKit patterns are ambiguous. Never generate playground links in repo files.
