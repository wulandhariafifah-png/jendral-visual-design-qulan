# OpenManga extending — preset, migration, API route and MCP detail

Detail for §5–§8 of `upstream/pr0h0__OpenManga/docs/EXTENDING.md`. Open when adding a
layout template, style or production preset, a migration, an API route, or an MCP tool;
the main document holds the checklists.

## Layout, style and production presets

All are single-file additions. They differ in one important way: **layout templates
and production presets live only in code**, while **style presets are seeded into the
database** and read back from it.

### A layout template

Append to `LAYOUT_TEMPLATES` in `packages/domain/src/layout.ts` (13 today). Frames are
normalized 0..1 on the unit square, in reading order for LTR; gutters and margins are
applied later by `applyGutters`.

```ts
{
  key: "four-grid",
  name: "4 grid",
  description: "Classic 2x2 grid",
  frames: [f(0, 0, 0.5, 0.5), f(0.5, 0, 0.5, 0.5), f(0, 0.5, 0.5, 0.5), f(0.5, 0.5, 0.5, 0.5)],
},
```

Constraints, all asserted in `packages/domain/src/domain.test.ts`: at most
`MAX_PANELS_PER_PAGE` (5) frames, in-bounds, non-overlapping after gutters. Set
`vertical: true` for a scroll strip (`webtoon-vertical`).

Nothing else, unless you want it to be a default. `GET /api/meta` serves
`LAYOUT_TEMPLATES` straight from memory, both web pickers iterate it and render from
`t.frames`, and the planning prompt's candidate list is derived in
`apps/worker/src/handlers/text.ts`. Edit `defaultTemplateForCount` only to change
which template a given panel count gets by default.

Know how a bad key behaves. `PlannedPage.layoutTemplate` in
`packages/schemas/src/planning.ts` is a free string, deliberately — the model can
return anything. `applyChapterPlan` (`packages/services/src/apply.ts`) is tolerant:

```ts
const tpl = layoutByKey(pg.layoutTemplate);
const template = tpl && tpl.frames.length === n ? tpl : defaultTemplateForCount(n);
```

The strict checks are on the API side (`apps/api/src/routes/pages.ts` rejects an
unknown key with `badRequest`) and in `templateFrames`, which throws. So a plan naming
a nonexistent template silently gets the default for its panel count; a *user* naming
one gets a 400.

### A style preset

Append to `BUILTIN_STYLE_PRESETS` in `packages/domain/src/styles.ts` (11 today). The
`definition` is a `StyleDefinition` (`packages/schemas/src/editor.ts`); every field is
a defaulted string except `exclusions: string[]` and the optional `photoreal: boolean`,
and the shared `common` array at the top of the file holds the standard
text/lettering exclusions that satisfy invariant 7. `photoreal: true` (as `realistic`
sets) swaps the comic format line for live-action photography in image prompts and
turns a black-and-white project's colour directive into black-and-white photography.
Adding a *field* to `StyleDefinition` also means editing `styleSection` to emit it.

Then re-run the bootstrap (`bun packages/db/src/migrate.ts` then the bootstrap CLI, or
just restart the compose `migrate` service). Presets **upsert** on `key`:

```ts
.insert(stylePresets)
.values({ key: p.key, name: p.name, isBuiltin: true, definition: p.definition })
.onConflictDoUpdate({ target: stylePresets.key, set: { name: p.name, definition: p.definition } });
```

So unlike rate snapshots, editing a preset in code *does* update the deployed row on
next boot. Nothing in the web app: the pickers read `GET /api/style-presets`, which
returns the builtins from the database. Only add a hardcoded key if the preset should
become a per-project-type *default*, in `apps/api/src/routes/projects.ts`.

### The colour-mode rule

A preset carries its own colour wording; a project carries a `colorMode`
(`full_color | grayscale | bw_manga`, a Postgres enum on `projects`). **The project's
colour mode wins.** `styleSection` in `packages/prompts/src/image-templates.ts`:

```ts
const colorful = /full colou?r/i.test(s.colorDirective);
const colorPolicy = d && (colorful && MONOCHROME_WORDING.test(d.colorPolicy) ? "" : d.colorPolicy);
// Screentones are a monochrome technique whatever the preset calls them, so a colour project drops the line.
const screenTones = d && (colorful ? "" : d.screenTones);
```

`MONOCHROME_WORDING` matches "black and white", "monochrome", "grey/gray tones",
"screentone", "halftone", "no colour". For a colour project the matching
`colorPolicy` line is dropped and `screenTones` is dropped unconditionally, so one
prompt never carries both "Black and white with grey tones" and "Full color artwork"
three lines apart. `colorDirective` comes from `COLOR_MODE_DIRECTIVES[p.colorMode]`
(`packages/domain/src/styles.ts`, set in `packages/services/src/planner.ts`) and is
appended after the style lines, followed only by the style-reference line.

**If your preset's monochrome wording uses vocabulary the regex does not match, it
will leak into colour projects.** Either reuse the existing phrasing or extend
`MONOCHROME_WORDING` — and add a case to the colour-mode tests in
`packages/prompts/src/prompts.test.ts`.

### A production preset

A production preset is the one choice at project creation that sets format, style,
image quality, target runtime, reference policy and batch policy. Append to
`PRODUCTION_PRESETS` in `packages/domain/src/presets.ts` (typed `ProductionPreset`,
ten today). `projectType`, `format`, `stylePresetKey` (a `BUILTIN_STYLE_PRESETS` key)
and `colorMode` fill the new-project wizard's own fields; the API applies only
`settings`. `POST /api/projects` with `preset: "<key>"` merges `settings` over the
server defaults (the format's page size still wins) and validates the result with
`ProjectSettings`; an unknown key is 400. A setting the type does not have yet goes in
both `ProductionPreset.settings` and `ProjectSettings`
(`packages/schemas/src/editor.ts`).

Nothing else. No bootstrap: `GET /api/production-presets` returns the list straight
from code, together with the caller's saved project templates
(`preset: "template:<id>"`), and the wizard reads it. The module is exported from
`@openmanga/domain/browser` as well.

## A database migration

1. **Edit the Drizzle schema** in `packages/db/src/schema/` — `common.ts` (enums and
   shared helpers), `auth.ts`, `projects.ts`, `media.ts`, `jobs.ts`, `experts.ts`,
   `mcp.ts`, all re-exported from `index.ts`.
2. **Generate the SQL:** `cd packages/db && bunx drizzle-kit generate --name <name>`
   (or `bun db:generate` from the root, without a name). This writes
   `packages/db/drizzle/NNNN_<name>.sql` plus a snapshot and a
   `drizzle/meta/_journal.json` entry.
3. **Commit the generated SQL, snapshot and journal.** Migrations are committed
   artifacts, not something reproduced at deploy time. Do not hand-edit generated
   SQL, and **never edit a migration that has been released** — add a new one. If you
   need something drizzle-kit cannot express, write the statement into the generated
   file before it ships and check that the snapshot still matches.
4. **Apply it.** Locally `bun db:migrate` (which is `bun packages/db/src/migrate.ts`;
   it applies SQL and does nothing else). In compose, the `migrate` service runs
   `bun apps/api/src/cli/bootstrap.ts`, which retries the database connection,
   applies migrations, then calls `bootstrapReferenceData` (prompt templates, style
   presets, rate snapshots, optional initial admin), rotates credential encryption
   and creates the asset root. `api`, `worker` and `mock-ai` all wait on
   `migrate: condition: service_completed_successfully`.
5. **Check the browser-safe row types.** `@openmanga/db/types`
   (`packages/db/src/types.ts`) is the only DB entry point the web app may import —
   it is types-only, with `Date` mapped to `string` because rows arrive as JSON:

   ```ts
   type Ser<T> = { [K in keyof T]: T[K] extends Date ? string : T[K] extends Date | null ? string | null : T[K] };
   export type PageRow = Ser<typeof s.pages.$inferSelect>;
   ```

   A new table that the SPA renders needs a `…Row` alias here; a new column on an
   existing table needs nothing (`$inferSelect` picks it up).
   `apps/web/src/api/types.ts` re-exports the whole module. Importing
   `@openmanga/db` itself from the web app pulls in the Postgres driver and breaks
   the build.
6. **Remember what does *not* need a migration.** `generation_jobs.kind` and
   `export_jobs.kind` are `text` columns typed in TypeScript only, so new job and
   export kinds are code-only changes.
7. **Test it.** `tests/integration/*` create and drop their own throwaway database and
   run the real migrations on it, so a broken migration fails there.

## An API route

1. **Pick or create a router module** under `apps/api/src/routes/`, one per domain,
   each `new Hono<AppEnv>()` and exported. `AppEnv` (`apps/api/src/context.ts`)
   carries the request's `deps`, `requestId`, `log`, `user`, `sessionId` and
   `service` (the MCP connection's project restriction, when an agent is acting).
2. **Mount it in `mountApiRoutes` (`apps/api/src/app.ts`).** Five routers get a prefix
   (`/auth`, `/dev`, `/admin`, `/projects`, `/usage`); the rest are mounted at `/`
   and own several top-level paths themselves, so
   `chapterRoutes.get("/projects/:projectId/chapters", …)` serves
   `/api/projects/:projectId/chapters`. `mountApiRoutes` is used three times: by the
   public `/api` sub-app, by the private router MCP tools call
   (`apps/api/src/mcp/runtime.ts`) and by the production-run runner
   (`apps/api/src/lib/production.ts`), so an agent or a run executes exactly the
   browser's handler. A router agents must never reach is mounted outside it, as
   `/api/agents` and `/api/public` are. The whole `/api` sub-app already has
   `loadSession`, `csrf`, rate limiting, and `requireUser` for everything except
   `/auth/*`, `/meta`, `/docs*` and `/public/*`. Add per-route `requireUser` only
   when mounting outside `/api` (as `/cdn` does).
3. **Declare the Zod schema as a module const**, above the route, and register the
   endpoint with `doc()`:

   ```ts
   const ChapterInput = z.object({
     title: z.string().trim().min(1).max(200),
     summary: z.string().max(10_000).default(""),
   });
   doc({ method: "POST", path: "/api/projects/:projectId/chapters", summary: "Create chapter manually",
     tag: "chapters", body: ChapterInput });
   chapterRoutes.post("/projects/:projectId/chapters", async (c) => {
   ```

   `doc()` (`apps/api/src/lib/openapi.ts`) is a plain module-level registry with no
   effect on routing or validation — forgetting it only means the endpoint is
   missing from `/api/docs`. Pass the *same* Zod schema you validate with;
   `openApiSpec` runs `z.toJSONSchema` over it, so the published contract cannot
   drift from the validator. `path` is the full path including `/api`, with `:param`
   syntax. `auth: false` marks a genuinely public endpoint.
4. **Order the handler body: access → parse → work → respond.**

   ```ts
   const p = await projectAccess(c, uuidParam(c, "projectId"), "write");
   const input = await body(c, ChapterInput);
   const { db } = c.get("deps");
   …
   return c.json({ chapter: row }, 201);
   ```

   From `apps/api/src/lib/http.ts`: `body(c, schema)` (400 `bad_request` on
   unparseable JSON, then `schema.parse`), `query(c, schema)`, and
   `uuidParam(c, name)` — which throws `notFound()` rather than a 400 on a malformed
   UUID, so a scan cannot distinguish "bad id" from "not yours". A `ZodError` is
   rendered centrally as **422 `validation_error`** with a `details` array. Multipart
   uploads go through `readImageUpload` (`apps/api/src/lib/uploads.ts`), which
   returns 413/415 rather than letting a large body through.

   **Large uploads take a raw body, not multipart.** `c.req.formData()` materialises
   the whole request before anything can be written to disk, so
   `POST /api/projects/import` caps multipart at 64 MB (`MAX_MULTIPART_BYTES`,
   checked against `content-length` before parsing) and otherwise treats the body as
   the file itself: any non-multipart content type, filename from `?name=` or
   `x-file-name`, piped to disk chunk by chunk against `IMPORT_MAX_UPLOAD_MB`. A new
   endpoint that accepts something big should copy that shape rather than reach for
   multipart — and `Bun.serve`'s `maxRequestBodySize` (`apps/api/src/server.ts`) has
   to cover the largest body you intend to accept, or the connection is closed
   mid-upload and the caller sees a 502.
5. **Authorize with the shared helpers, never ad hoc.**
   `projectAccess(c, projectId, action)` (`apps/api/src/lib/access.ts`) returns the
   project row or throws; `entityAccess(c, kind, id, action)` resolves any child
   entity (chapter, scene, page, panel, character, version, location, prop…) to its
   project first. Actions are `read | write | generate | delete | manage`, checked by
   `canPerform` in `packages/domain/src/permissions.ts`. Two behaviours to preserve:
   **non-members get 404, not 403**, so project existence does not leak; and
   soft-deleted projects are read-only. An admin-only router uses
   `adminRoutes.use("*", requireAdmin)`. AI routes additionally call
   `assertBudget(c, projectId)` (402 `budget_exceeded`, bypassable with
   `x-allow-over-budget: 1`) and resolve the run's provider choice through
   `apps/api/src/lib/ai.ts`, which raises 422 `credentials_required` when the caller
   named no usable key.
6. **CSRF is already handled for the whole `/api` sub-app** by the `csrf` middleware
   in `apps/api/src/lib/middleware.ts`: a double-submit token in the readable
   `om_csrf` cookie, echoed in the `x-csrf-token` header on every method other than
   GET/HEAD/OPTIONS, compared in constant time. Nothing inside `/api` is exempt —
   including login and register. Only routes outside `/api` skip it: the root health
   endpoints, `/cdn/*`, and the Bearer-authenticated `/mcp` and `/oauth/*`. If you
   write a new client, it must read the cookie and send the header; `TestClient`
   seeds it with a `GET /api/auth/me`.
7. **Throw, do not format errors.** `ApiError(status, code, message, details?)` with
   the shorthands `notFound()`, `forbidden()`, `conflict()`, `badRequest()`.
   `handleError` (wired as `app.onError`) renders every case as
   `{ error: { code, message, details?, requestId } }`, maps `ZodError` → 422,
   `AuthError`, `PlanningError` and `ProviderError` (→ `provider_<code>`, 422 for
   rejections and 503 otherwise), and turns anything unrecognised into a logged,
   persisted 500 `internal_error` with a generic message. Never catch an error just
   to reshape it, and never put a provider or stack detail in a response.
8. **Audit the mutations that matter:**
   `recordAudit(deps.db, { userId, projectId, action, targetType, targetId, requestId: c.get("requestId") })`.
9. **Test it.** Route tests live in `tests/integration/` (`apps/api` has only a few
   unit tests, such as `src/lib/uploads.test.ts`) and drive the real app in-process.
   `startHarness()` (`tests/integration/harness.ts`) creates a throwaway database,
   runs migrations, builds real deps with `AI_MOCK_MODE=true` and
   `TTS_PROVIDER=fake`, starts real BullMQ workers on Redis DB 5, and calls
   `createApp(deps)` — no port is bound. `TestClient` is a cookie-jar client whose
   methods take an expected status:

   ```ts
   await alice.post("/api/auth/register", { username: "alice", … }, 201);
   await alice.post("/api/auth/login", { identifier: "alice", password: "wrong password" }, 401);
   ```

   Wait for queued work with `waitFor(fn, { timeoutMs, label })`.

## An MCP tool

MCP tools are thin: a tool validates its arguments, classifies the call and invokes an
existing REST route in-process, so access checks, budgets, lifecycles and audit are
the route's own. Add the route first, then the tool.
`upstream/pr0h0__OpenManga/docs/MCP.md` describes the behaviour below from the
agent's side.

1. **Define it with `defineMcpTool`** in the area file under
   `apps/api/src/mcp/tools/` (`projects.ts`, `panels.ts`, `generations.ts`, …) and
   add it to that file's exported array. `MCP_TOOLS` in `tools/index.ts` concatenates
   the arrays; a new area file needs its array added there. The fields (`McpTool` in
   `apps/api/src/mcp/registry.ts`):
   - `name` (snake_case), `title`, and a model-facing `description`: what it does,
     side effects, whether it spends, whether it is asynchronous, what to call next.
   - `input` (a Zod object; reuse the route's schema where it fits, as
     `create_export` does) and `output`.
   - `scopes` from `MCP_SCOPES` (`apps/api/src/mcp/scopes.ts`); `scopesFor` when
     different actions need different scopes.
   - `sensitivity`: the worst class any call can have (`read`, `write`,
     `sensitive-write`, `spend`, `delete`).
   - `idempotent`, `routes` (the REST routes it wraps) and `actionKeys` (the stable
     keys approvals are remembered by).
2. **Classify every call that is not a plain read.** `defineMcpTool` throws for a
   non-read tool without `classify`. Return
   `cls(sensitivity, actionKey, projectId, summary, { target })` from
   `tools/common.ts`: resolve the project from the target with `projectOf` (never
   trust one from the caller), give the call its own class (`textSpend(ai, …)` makes
   manual-mode text a write), and put a `stamp(…)` of the target in `target` when an
   approval should go stale if the target changes before the user decides.
3. **Write the handler with `ctx.invoke(method, path, { body, query })`.** It calls
   the route as the connection's user and turns a route error into the tool error
   with the route's own code. Return `{ data, links? }`; add `content` only for image
   blocks (see `get_image`). Tools that create things or start jobs take
   `idempotencyKey: IdempotencyKey`. Paths under `/api/auth`, `/api/admin`,
   `/api/dev` and `/api/ai/credentials` are refused on the private router whatever a
   tool asks.
4. **Regenerate the catalogue:** `bun scripts/mcp-docs.ts` rewrites
   `upstream/pr0h0__OpenManga/docs/MCP_TOOLS.md`. `apps/api/src/mcp/catalogue.test.ts` fails while the committed
   file is stale, and also checks that names are unique snake_case, that a spend
   tool's description says it spends, and that every scope is used by some tool. A
   new scope goes in `MCP_SCOPES`, with the description users see on the consent page.
5. **Test it** in `tests/integration/mcp.test.ts`, which drives `/mcp` with real
   tokens, including approvals and idempotency.
