# PROJECT KNOWLEDGE BASE — wunderkind

**Package:** `@grant-vine/wunderkind` v0.29.0 release candidate
**Stack:** TypeScript · Bun · ESM (`"type": "module"`) · current source target `@opencode-ai/plugin`/`@opencode-ai/sdk` 1.19.6 · `@opencode/plugin` 2.6.7 · `oh-my-openagent`/LazyCodex 5.1.164

> **Codex edition status:** a nested `wunderkind codex` surface ships alongside the dual OpenCode edition. It has exactly six Codex agents and eleven skills, requires LazyCodex (`omo@sisyphuslabs >=5.0.0-beta.62 <6`), targets 5.1.164 in this source pass, keeps Sol/Luna managed defaults, routes marketing and creative direction through explicit GPT-6.1 Terra/high and the other four specialists through GPT-6.1 Sol/high, and keeps Astra as operator opt-in. Terra requires a Responses-capable host route. The reviewed 5.1.164 exact hash-bound policy-repair graph passed its 80-case disposable-stage gate; unknown or modified artifacts remain held. Codex prompt/token optimization remains deferred to a future host-native design pass. See `docs/codex-capabilities.md`.

oh-my-openagent addon that acts as a retained-agent overlay for OpenCode. It injects 6 retained specialist AI agents (marketing, design, product, engineering, security, legal), keeps `product-wunderkind` as the default front door, and anchors workflow state in `.omo`, docs output, and lifecycle commands instead of acting as a generic skills marketplace.

---

## STRUCTURE

```
wunderkind/
├── src/
│   ├── index.ts               # Plugin entry — default-exports Plugin object
│   ├── build-agents.ts        # Build-time generator — writes agents/*.md
│   ├── agents/                # Agent factory functions + docs-output metadata
│   ├── cli/                   # Install/upgrade/init/doctor/uninstall/gitignore commands
│   └── types/                 # Ambient type declarations (bun-sqlite.d.ts, opencode-plugin.d.ts)
├── agents/                    # GENERATED *.md — do not hand-edit; run `bun run build`
├── commands/                  # Shipped native command assets (docs-index, dream, design-md, workflow-sync, wunderkind-team)
├── skills/                    # Static SKILL.md files: 23 promoted + 4 Wunderkind-specific public routes, 1 deprecated docs-history route, and SKILL-STANDARD.md
├── tests/unit/                # Bun unit suite for CLI, docs, config, uninstall, and build flows
├── bin/wunderkind.js          # ESM shim with shebang — imports dist/cli/index.js
├── .claude-plugin/plugin.json # Claude/OpenCode plugin manifest (keep in sync with package.json)
├── .github/workflows/         # CI: publish on v* tag push
└── oh-my-openagent.jsonc      # Canonical agent registration config (category, color, mode per agent)
```

**`agents/` is generated.** Do not edit files there directly — they are overwritten by `bun run build`.  
**`skills/` is static source.** These are hand-authored SKILL.md files published as-is.

### Per-project runtime directory (created by installer)

```
<project-root>/
├── CONTEXT.md                  # Compact shared product/domain context for docs grilling and future skill compatibility
└── .wunderkind/                 # Per-project config + state (gitignored)
    ├── wunderkind.config.jsonc  # Per-project config override
    └── runtime/                 # Latest-only runtime artifacts such as prompt-optimization reports
```

### Global directory (created by installer at first run)

```
~/.wunderkind/                   # Global config baseline
└── wunderkind.config.jsonc      # Global config defaults (region, industry, regulations — optional if built-in defaults are acceptable)
```

---

## WHERE TO LOOK

| Task | Location |
|---|---|
| Add / edit an agent | `src/agents/<name>.ts` → rebuild |
| Change agent category defaults | `oh-my-openagent.jsonc` |
| Change installer TUI flow | `src/cli/tui-installer.ts` |
| Change non-interactive installer | `src/cli/cli-installer.ts` |
| Change what config is written to user projects | `src/cli/config-manager/index.ts` |
| Change CLI flags / help text | `src/cli/index.ts` |
| Add / edit a sub-skill | `skills/SKILL-STANDARD.md` + `skills/<name>/SKILL.md` |
| Audit current skill ownership/bucket | `skills/SKILL-STANDARD.md` |
| Plugin entry point | `src/index.ts` |
| Build pipeline (two-step) | `src/build-agents.ts` + `package.json` scripts |
| Change install scope | `src/cli/index.ts` (`--scope` flag) + `src/cli/tui-installer.ts` + `src/cli/cli-installer.ts` |
| Change config paths / constants | `src/cli/config-manager/index.ts` |
| Check if oh-my-openagent is installed | `src/cli/config-manager/index.ts` → `detectOmoInstallReadiness()` |
| Change wunderkind config written | `src/cli/config-manager/index.ts` → `writeWunderkindConfig()` |
| Add gitignore entries | `src/cli/gitignore-manager.ts` → `addAiTracesToGitignore()` |
| Change workflow-sync behavior | `src/cli/workflow-sync.ts` + `src/cli/github-issues-*.ts` |
| Change team-mode entry/fallback | `commands/wunderkind-team.md` + `src/cli/team-mode-entry.ts` |
| Change docs-index command contract | `commands/docs-index.md` + `src/agents/docs-index-plan.ts` |
| Change prompt optimization contract/reporting | `src/cli/prompt-runtime-contract.ts` + `src/cli/prompt-optimization-runtime-reporting.ts` + `src/runtime-prompt-sections.ts` |
| Change canonical agent/docs manifest | `src/agents/canonical-manifest.ts` + `src/agents/manifest.ts` + `src/agents/versioning.ts` |
| Check retained workflow contracts | `.omo/contracts/` + `.omo/plans/` |

---

## CLI COMMANDS (FOR MAINTAINERS)

Wunderkind provides a tiered CLI for installation, project setup, and health checks.

- **`install`** (`src/cli/cli-installer.ts` + `src/cli/tui-installer.ts`) — Registers the plugin in OpenCode configuration (`opencode.json`). This is a one-time global setup.
- **`upgrade`** (`src/cli/cli-installer.ts`) — Refreshes Wunderkind-owned native agents and skills for the selected scope, plus global native commands. It does not reactivate legacy config fallbacks, `.sisyphus/` migration, or retired skill aliases.
- **`migrate`** (`src/cli/migrate.ts`) — Migrates legacy OMO config into `~/.omo/omo.jsonc` with no-clobber semantics. It does not migrate `.sisyphus/` project artifacts.
- **`gitignore`** (`src/cli/gitignore-manager.ts`) — Adds `.wunderkind/`, `AGENTS.md`, `.omo/`, and `.opencode/` to `.gitignore` idempotently. Historical `.sisyphus/` is not managed.
- **`init`** (`src/cli/init.ts`) — Project-level bootstrap. Creates or updates soul files (`.wunderkind/`, `AGENTS.md`, `CONTEXT.md`, `.omo/`), initializes the Documentation Output folder if enabled, defaults docs history mode to `append-dated`, and sets the PRD pipeline mode for the project. Re-running init hydrates current project-local SOUL answers.
- **`cleanup`** (`src/cli/cleanup.ts`) — Removes project-local OpenCode plugin wiring and `.wunderkind/` state while leaving `AGENTS.md`, `.omo/`, docs output, and shared global native assets intact. Historical `.sisyphus/` directories are not managed.
- **`doctor`** (`src/cli/doctor.ts`) — Read-only diagnostics. Checks installation status, configuration paths, and project soul-file health.
- **`team-bootstrap`** (`src/cli/team-bootstrap.ts`) — Explicitly creates upstream-compatible Wunderkind `.omo/teams/<name>/config.json` specs for `/wunderkind-team`; ordinary lifecycle commands do not mutate team specs.
- **`workflow-sync`** (`src/cli/workflow-sync.ts`) — Explicitly projects filesystem-first `.omo` workflow plans into GitHub Issues when `prdPipelineMode` is `github`; local workflow state remains authoritative.
- **`token-audit`** (`src/cli/token-audit.ts`) — Read-only prompt-runtime reporting surface. Contract is `audit-only`: no live prompt packing, no model-token truth claims, and no OpenToken dependency.
- **`uninstall`** (`src/cli/uninstall.ts`) — Removes Wunderkind plugin wiring and shared global native assets while leaving project-local bootstrap artifacts intact.

---

## DOCUMENTATION OUTPUT

Documentation Output (`docs-output`) allows agents to write persistent files to a project documentation directory.

### Configuration (`src/agents/docs-config.ts`)

`AGENT_DOCS_CONFIG` maps all 6 retained agent keys to their `canonicalFilename` and `eligible` status. When adding a new agent, add an entry to this record first.

- **`canonicalFilename`**: The filename agents are instructed to write to (e.g. `marketing-strategy.md`).
- **`eligible`**: Boolean flag determining if an agent is authorized to write to disk.
- **`DOCS_INDEX_RUNTIME_STATUS`**: Freezes the current contract that `/docs-index` is a shipped native command asset backed by `commands/docs-index.md`.

`buildDocsInstruction(agentKey, docsPath, docHistoryMode)` generates the formatted instruction string used in agent prompt templates.

### Runtime vs Static Headings

Maintaining the distinction between runtime and static headings is critical for the idempotency sentinel check:

- **Runtime heading**: `## Documentation Output` — Injected by `src/index.ts` during the plugin transform when `docsEnabled: true`.
- **Static heading**: `## Documentation Output (Static Reference)` — Embedded directly in agent prompt strings (e.g. `src/agents/marketing-wunderkind.ts`).
- **Sentinel**: `<!-- wunderkind:docs-output-start -->` — Injected by `src/index.ts` to mark the start of the documentation output section.

These strings MUST NOT be identical. If the sentinel or runtime heading matches the static heading, the idempotency check will fail.

### Init-Deep Workflow

`init-deep` is an oh-my-openagent workflow concept, not a Wunderkind CLI command.

Recommended bootstrap sequence:

1. Run `wunderkind init` to create `.wunderkind/`, `AGENTS.md`, `.omo/`, and optional docs scaffolding.
2. Have an agent populate `AGENTS.md` with project knowledge, conventions, and architecture context.
3. Systematically explore the repo and append durable findings to `.omo/notepads/` and `.omo/evidence/`.
4. Use `/docs-index` to refresh or bootstrap the managed docs set when docs output is enabled.

Treat this as the recommended audit/bootstrap workflow when bringing a project up to a high-context Wunderkind baseline.

### `.omo/` workflow lanes

The active workflow root is `.omo/`, not `.sisyphus/`. The high-signal subdirectories in this repo are:

- `.omo/plans/` — implementation plans and product-work decisions
- `.omo/contracts/` — frozen contracts that downstream work should treat as source-of-truth constraints
- `.omo/notepads/` — durable learnings and repo-specific observations
- `.omo/evidence/` — command outputs and proof artifacts
- `.omo/teams/` — canonical upstream-compatible team specs used by `/wunderkind-team`
- `.omo/start-work/` and `.omo/run-continuation/` — continuation/state surfaces for OMO workflow execution

---

## BUILD

Two-step build — **order matters:**

```bash
bun install
bun run build          # = tsc && bun run dist/build-agents.js
```

Step 1 (`tsc`): compiles `src/` → `dist/`.  
Step 2 (`bun run dist/build-agents.js`): reads compiled agent factories from `dist/agents/`, writes `agents/*.md` prompt files.

`dev` mode only runs step 1: `tsc --watch`. Run `bun run build` after editing agent factories to regenerate markdown.

**Publish:** push a `v*` tag → GitHub Actions builds and runs `npm publish --provenance --access public`. No manual publish step.

---

## TYPESCRIPT CONVENTIONS

All flags are explicit — deviations from stock `strict: true`:

| Flag | Value | Note |
|---|---|---|
| `exactOptionalPropertyTypes` | `true` | Optional props are exact — `a?: T` ≠ `a?: T \| undefined`. Pass `undefined` by omitting, not by value. |
| `noUncheckedIndexedAccess` | `true` | Array/object index access is `T \| undefined`. |
| `noUnusedLocals` | `true` | Unused vars = compile error. |
| `noUnusedParameters` | `true` | Unused params = compile error. |
| `module` | `ESNext` | ESM output only. |
| `moduleResolution` | `bundler` | Bun/bundler-style resolution. |
| `target` | `ES2022` | |
| `types` | `["node"]` | Node types included globally. |

No path aliases. No ESLint/Biome config — TypeScript strict mode is the sole linter.

---

## AGENT CONVENTIONS

- **Named exports only.** No default exports anywhere in `src/`.  
  Exception: `src/index.ts` default-exports the Plugin object (required by `@opencode-ai/plugin` API).
- **Bun is the package manager.** Never `npm install` or `yarn add` in this repo.
- **No `as any`, `@ts-ignore`, `@ts-expect-error`.** Fix types; never suppress.
- **No empty `catch` blocks.**
- **No auto-commits.** Agents must never commit without explicit user instruction.
- **Delegation Contract (Maintainers):** When writing task examples in docs, agents, or skills, always include both required fields:
  - `load_skills`: required in every `task()` call. Use `[]` when no skills apply; never omit.
  - `run_in_background`: required in every `task()` call. Must be explicitly `true` or `false`; never omit.
  - Use `skill(name="...")` to invoke shipped Wunderkind skills and sub-skills directly — never wrap them in `task()`.
  Historical `.sisyphus/**` archives are migration history only and are intentionally excluded from active delegation examples.
- **Skill authoring standard lives in `skills/SKILL-STANDARD.md`.** Update it when skill ownership or inventory changes.

---

## AGENTS

| Agent key | Role | Category |
|---|---|---|
| `wunderkind:marketing-wunderkind` | CMO-calibre strategist (brand, community, devrel, GTM) | writing |
| `wunderkind:creative-director` | Brand & UI/UX lead | visual-engineering |
| `wunderkind:product-wunderkind` | VP Product — default orchestrator/front door | writing |
| `wunderkind:fullstack-wunderkind` | CTO-calibre engineer | unspecified-high |
| `wunderkind:ciso` | Security architecture, OWASP, compliance | unspecified-high |
| `wunderkind:legal-counsel` | Legal and regulatory compliance | writing |

Sub-skills: current repo-head public routes are the 23 promoted retained-specialist skills plus 4 Wunderkind-specific workflow skills from `skills/SKILL-STANDARD.md` (`promoted=23`, `wunderkind-specific=4`, `deprecated=1`, `public/deprecated total=28`): `social-media-maven` + `technical-writer` (marketing-wunderkind) · `visual-artist` (creative-director) · `agile-pm` + `grill-me` + `docs-with-grill` + `setup-wunderkind-workflow` + `ubiquitous-language` + `prd-pipeline` + `release-upgrade` + `triage-issue` + `experimentation-analyst` + `caveman` + `write-a-skill` (product-wunderkind) · `db-architect` + `diagnose` + `code-health` + `platform-compatibility` + `supportability-review` + `vercel-architect` + `supabase-architect` + `improve-codebase-architecture` + `tdd` (fullstack-wunderkind) · `security-analyst` + `pen-tester` + `compliance-officer` (ciso) · `oss-licensing-advisor` (legal-counsel). Deprecated skill route: `design-an-interface` is documentation and detection-only; use `improve-codebase-architecture` for structural interface work, direct `fullstack-wunderkind` judgement for narrow engineering decisions, or product/frontend exploration when workflow or prototype evidence shapes the contract.

---

## COMMANDS

```bash
bun install                          # install deps
bun run build                        # compile + generate agents/*.md
tsc --noEmit                         # type-check only
node bin/wunderkind.js --help        # test CLI locally
node bin/wunderkind.js install --help
node bin/wunderkind.js upgrade --help
node bin/wunderkind.js uninstall --help
node bin/wunderkind.js doctor --verbose
node bin/wunderkind.js team-bootstrap --scope=project --dry-run
node bin/wunderkind.js token-audit --surface all --format json

# Non-interactive install — global scope (default)
node bin/wunderkind.js install --no-tui --scope=global

# Non-interactive install — global scope with explicit shared defaults
node bin/wunderkind.js install --no-tui \
  --scope=global \
  --region="South Africa" \
  --industry=SaaS \
  --primary-regulation=POPIA

# Non-interactive install — project scope using inherited defaults
node bin/wunderkind.js install --no-tui --scope=project

# Non-interactive install — project scope with explicit local overrides
node bin/wunderkind.js install --no-tui \
  --scope=project \
  --region=EU \
  --industry=SaaS \
  --primary-regulation=GDPR

# Gitignore helper
node bin/wunderkind.js gitignore     # add .wunderkind/, AGENTS.md, .omo/, .opencode/ to .gitignore
```

---

## CURRENT SOURCE COMPATIBILITY TARGET

- Release candidate target: Wunderkind `0.29.0`, OpenCode V1 plugin/SDK `1.19.6` and V2 plugin `2.6.7`, and `oh-my-openagent`/LazyCodex `5.1.164`. It compares with published `0.28.14` at `5dce54992d1660b1c7676862db71656a9782d939`; publication requires the authorized release workflow.
- OMO v5 stable `5.1.164` is the current source target; older stable and beta pins are dated release/rollback history.
- Add `release-upgrade` under `product-wunderkind`.
- Add `platform-compatibility` under `fullstack-wunderkind`.
- Add `supportability-review` under `fullstack-wunderkind`.
- Reject `supportability-incident` as a standalone skill; overlap avoidance is intentional, so keep supportability/incident execution routed through `/supportability-review`, `/runbook`, and `/incident-response`.
- Preserve existing OpenCode category IDs while the managed template routes standard/high-capability work through `openai/gpt-6.1-sol`, routine/background work through `openai/gpt-6-luna`, marketing and creative direction through explicit GPT-6.1 Terra/high, and product, architecture, security, and legal through explicit GPT-6.1 Sol/high. Terra requires a Responses-capable host route. Catalog availability is not request-path or benchmark proof. Astra is explicit operator opt-in only; routine lifecycle commands do not select it.
- Public runtime floor remains Node.js `>=22.12.0` or Bun `1+`; this candidate's Bun host validation is `1.4.4`, with `@types/node` `26.6.12`. Optional Ollama host validation is `0.40.16`, not a Wunderkind package dependency. `omo-ai` is a separate native binary and is not a Wunderkind runtime dependency.
- Project memory and team mode remain opt-in and are never enabled by install, upgrade, init, or doctor.

---

## GOTCHAS

- **`exactOptionalPropertyTypes`** — the most common source of type errors when adding new CLI functions. Split calls rather than passing `undefined` for optional params.
- **`agents/` is gitignored** but included in the npm publish via `"files"` in `package.json`. CI generates them during `prepublishOnly`.
- **`.claude-plugin/plugin.json` version** must be manually kept in sync with `package.json` version — no automation exists for this.
- **OpenCode registration** — preserve V1 `plugin` tuples and V2 `plugins` options and comments. Hold malformed or ambiguous files. Test packed consumers with `bun run test:consumers` after building.
- **Regex in source**: use `\u001b` not `\x1b` in regex literals (both work in tsc, but LSP reports false positives with `\x1b`).
- **`createRequire`** in `src/cli/index.ts` is the only CommonJS interop usage — used to read `package.json` at runtime. Everything else is pure ESM.
- **Commander 15 is now adopted** — Wunderkind's public Node runtime contract is now `Node.js 22.12+ or Bun 1+`, matching Commander 15's engine floor. Keep README requirements, CI Node versions, and any install guidance aligned with that support policy.
- **`.wunderkind/` dir is gitignored automatically** by both installers (via `addAiTracesToGitignore()`). Per-project config and state are never committed.
- **Legacy `wunderkind.config.jsonc` at project root** causes an error + `exit 1`. Move it to `.wunderkind/wunderkind.config.jsonc`. There is no auto-migration.
- **OpenCode config path** is `~/.config/opencode/opencode.json` or `opencode.jsonc`. Legacy `config.json` and `config.jsonc` paths are detected only for doctor warnings and are not used.
- **oh-my-openagent must be installed before wunderkind** — upstream uses `oh-my-openagent` for plugin entries, config basenames, and public install commands. Wunderkind centralizes this readiness check via `detectOmoInstallReadiness()`: the TUI auto-runs `bunx oh-my-openagent install` when possible if OMO is absent, while the non-interactive CLI and `upgrade` exit early with instructions instead. Legacy `oh-my-opencode` config files are migration inputs for `wunderkind migrate` only.
- **Model policy writes are host-scoped** — the OpenCode plugin does not write user agent model config; managed category defaults come from the shipped OMO template. Codex has a separate, explicit `wunderkind codex doctor --apply-model-policy` action for receipt-owned specialist TOML. For 5.1.164, exact tarball SRI and 12-role executable hashes were bound to the disposable stage, with 80/80 tamper/rollback/override cases passing. Version compatibility and artifact trust remain separate; unknown or changed artifacts, concurrent edits, and user-owned overrides remain held.
- **OMO detection uses `detectOmoVersionInfo()` / `detectOmoInstallReadiness()`** — unified `~/.omo/omo.jsonc` is the active upstream config chain. Legacy `oh-my-openagent.{json,jsonc}` and `oh-my-opencode.{json,jsonc}` files are migration/detection surfaces only, with `wunderkind migrate` merging missing legacy OMO config keys into `~/.omo/omo.jsonc`.
- **Published release history vs current candidate** — `0.28.5` at `5727b5f7200f5fb6f58ae827fbebdf51774d8cd0` and `0.28.6` at `c7fd11ee87aa0c2dbe17443d93b31d347b99105b` are published history. The `0.29.0` candidate targets OpenCode V1 plugin/SDK `1.19.6` and V2 plugin `2.6.7` and OMO/LazyCodex `5.1.164`. Marketing and creative direction use GPT-6.1 Terra/high; the other four retained specialists use GPT-6.1 Sol/high. Sol/Luna tiers remain and Astra is not a managed category.
- **Codex model-policy trust** — 5.1.164 version compatibility and exact artifact trust are separate. The reviewed exact tarball SRI plus 12-role executable-hash graph passed 80/80 disposable-stage tamper/rollback/override cases and authorizes the matching graph only; unknown versions, changed bytes, added roles, concurrent edits, and user-owned overrides remain held.
- **TypeSafe SDK compatibility gate** — the experimental adapter uses `@typesafe-ai/sdk` 0.7.0 with a valid transport placeholder and a JavaScript response stream for Bun compatibility. Keep the adapter disabled by default; the local fixture does not establish real model quality or hosted service compatibility.
- **Inherited OMO 5.1.70 changes** — startup recovery, child fallback/steering, the frontend skill's WCAG 2.2 AA requirement, and omo.dev accessibility/keyboard behavior belong to OMO. Wunderkind may give its creative-direction role targeted accessibility guidance, but do not claim host fixes as Wunderkind code or copy OMO skills into this package without an explicit scope change.
- **Team-mode entry stays upstream-compatible** — `/wunderkind-team` checks canonical `oh-my-openagent` config paths and `team_mode.enabled`; missing/disabled/unavailable states fall back to solo `product-wunderkind` orchestration instead of unsupported retained-agent team members.
- **Project config is intentionally sparse** — `.wunderkind/wunderkind.config.jsonc` should only contain values that differ from inherited defaults. Missing baseline fields are expected and should render as inherited in `wunderkind doctor --verbose`.
- **PRD pipeline mode lives in project config** — `prdPipelineMode` is set during `wunderkind init`; use `filesystem` by default, and only use `github` when `gh` is installed and the repo is GitHub-ready. Legacy configs without this field should continue to resolve to `filesystem`.
- **Caveman mode is project-configurable and chat-activatable** — `cavemanEnabled` can enable terse default replies per project, while any chat can still activate caveman mode explicitly without persisting it globally.
- **code-health is a read-only audit skill** — the `code-health` skill (owned by `fullstack-wunderkind`) produces severity-ranked audit reports as structured markdown in the response. It does not invoke any automated cleanup tool, Python scripts, or external package manager workflows. There is no config key for enabling automated cleanup; any stale config keys from older versions are silently ignored on read.
- **Upgrade freshness is receipt-bound** — a current marker is not enough to authorize refresh or removal. Native assets are refreshed only when the trusted package/kind/path receipt covers unchanged live bytes; edited, linked, missing, malformed, mixed, or unknown ownership is held and surfaced. Catalog freshness is `unknown` when no owner-supported remote proof exists.
- **Rollback is scoped and ownership-aware** — use the private hash-bound backup outside the repository for configs and owned payloads. Catalog, Homebrew/tap binary, and app-managed Codex channel rollback remain holds unless their owner exposes a supported prior-payload operation. Never copy credentials into `.omo/evidence/`, manually patch downloaded caches, or treat a zero exit as proof that every held surface rolled back.
- **`/docs-index` is shipped as a native command asset** — its source lives in `commands/docs-index.md`, and it may suggest `init-deep` as an upstream OMO follow-up workflow rather than a Wunderkind CLI subcommand.
- **Prompt optimization in this repo is a local override, not a product default** — the product contract stays supplementary/default-off, but this repository currently keeps a project-local `.wunderkind/wunderkind.config.jsonc` override with `promptOptimizationEnabled: true`, `promptOptimizationMode: "active"`, `promptOptimizationReportingMode: "summary"`, `promptOptimizationTokenBudget: 120000`, and `promptOptimizationByteBudget: 1200`. Because `promptOptimizationLevel` is intentionally omitted, this repo currently resolves through the frozen legacy compatibility profile until an operator explicitly chooses a concrete level. Treat that as local repo state for this explicitly enabled repo context, not a published default.
- **The final optimization engine is one capability-based multi-level system** — supported explicit levels are `latest-user`, `runtime-and-tools`, `contextual`, and `transcript`; they are cumulative, and enabling optimization at all keeps the security-safe baseline on (redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift).
- **The latest-user level stays tightly bounded** — in enabled contexts only, the lowest level may optimize the latest user-authored message. Retained history, earlier user messages, SOUL overlays, and transcript-wide compaction content are excluded there. Code blocks, URLs, paths, commands, explicit requirements, compliance/legal/security wording, and quoted user text stay byte-exact. Low-confidence or safety-risk cases pass the whole message through unchanged.
- **Runtime optimization reports live outside the audit-only `token-audit` surface** — latest-only runtime artifacts live at `.wunderkind/runtime/prompt-optimization/system-transform.latest.json` and `.wunderkind/runtime/prompt-optimization/session-compacting.latest.json`; `doctor --verbose` reports posture and artifact existence, not proven savings. Latest-user passthrough reasons are runtime-report-only and must not be documented as summary metadata guidance.
- **Project memory is a separate opt-in contract** — `memory.enabled`, `memory.captureEnabled`, and `memory.injectionEnabled` all default to false. Configuration never starts a worker; an enabled project may explicitly start one local POSIX Unix-socket worker. Redaction occurs before provider, queue, database, views, exports, diagnostics, or tests. Raw excerpts expire after 30 days; fact/source deletion creates non-rebuild tombstones; exports exclude raw excerpts.
- **Platform strategy: overlay now, migrate only when triggers fire** — Wunderkind remains a synchronous OMO/OpenCode plugin at normal startup. The explicit opt-in memory worker does not change that default or introduce a scheduler, public service, telemetry, or cloud sync. The explicit migration gates are documented in `.omo/plans/overlay-decision.md`; do not treat platform migration as a default next step. Trigger threshold requires at least two of five concrete capability gaps to fire simultaneously.
- **Audit-style reviewer freshness rule** — when using Metis, Momus, oracle, or any equivalent critic agent for a review pass, always spawn a **fresh agent/session** for each new round after fixes are made. Never reuse the previous reviewer session — reused sessions narrow their attention to previously reported findings instead of performing a fresh audit.

---

## TESTING

### Test suite

```bash
bun test tests/unit/                          # full unit suite; rerun for current pass count
bun run test:coverage:config-manager          # accurate config-manager coverage (isolated)
bun test --coverage tests/unit/               # full combined report (config-manager shows low — see Bun bug below)
```

### Bun coverage merge bug — `config-manager/index.ts` shows ~16% in combined run

Any test file that calls `mock.module("../cli/config-manager/index.ts", ...)` at the top level causes its worker to emit zero coverage for that module. When Bun merges workers, the zero data overwrites the real data. The actual isolated coverage is **96.15%** — run `bun run test:coverage:config-manager` to verify. This is a Bun bug; do not attempt to restructure mocks to work around it.

### Dynamic import query-string busting

When a test needs a fresh module instance per test via dynamic import, use a **single file-level** `Date.now()` value, not a new one inside each test. Bun attributes coverage by URL — per-test URLs cause only the first import to count toward coverage. Pattern: `const CACHE_BUST = Date.now();` at file scope, then reuse it in each `import(...)`.

### `process.chdir()` cleanup order

Always restore `process.cwd()` **before** deleting the temp directory in the `finally` block. Deleting the directory while still chdir'd into it leaves the process in a non-existent path, corrupting all subsequent tests that use relative paths.

```ts
} finally {
  process.chdir(ORIGINAL_CWD);               // FIRST — restore
  if (tempDir) rmSync(tempDir, { recursive: true, force: true }); // THEN — delete
}
```

### Portable path pattern

All test files must use `new URL("../../", import.meta.url).pathname` to derive `PROJECT_ROOT`. Never hardcode a machine path.

### Accepted coverage ceilings (do not try to cover these)

| File | Lines | Reason |
|---|---|---|
| `src/cli/init.ts` | 456-457 | Dead branch — `normalizeDocHistoryMode()` at line 264 guarantees a valid value before the guard fires |
| `src/cli/cli-installer.ts` | 102-112 | Dead code — `validateNonTuiArgs()` always returns `{valid: true}`; branch exists for future logic |
| `src/agents/docs-index-plan.ts` | 33 | Invariant guard — keys are sourced from `AGENT_DOCS_CONFIG` so they can never be absent from it |
| `src/cli/index.ts` | (absent) | Pure Commander.js wiring with `process.exit()` — subprocess-tested via `cli-help-text.test.ts` |

Full details and coverage snapshot: `.omo/notepads/unit-testing/learnings.md`.


## SUPPORTING TOOLS UPGRADE WORKFLOW

When upgrading Wunderkind against upstream support tooling (`oh-my-openagent`, OpenCode, `@opencode-ai/plugin`, or adopted external skill repos), follow this sequence:

1. Verify current upstream versions and release notes before touching `package.json`.
2. Classify changes into: dependency/runtime, naming/config migration, lifecycle UX (`install`/`upgrade`/`doctor`), and prompt/skill opportunity.
3. Prefer canonical upstream names in new output. Preserve legacy wording only as detection-only migration history where the hard-cut contract requires it.
4. Adapt external workflow ideas into Wunderkind-native artifacts first: `AGENTS.md`, `CONTEXT.md`, `.omo/*`, and docs-output lanes — do not copy external filesystem layouts verbatim unless the repo explicitly adopts them.
5. Ensure `wunderkind upgrade` refreshes all Wunderkind-managed native agents, commands, skills, and their installed-version markers.
6. Ensure `wunderkind doctor` can detect stale installed native assets and tell the user when an upgrade is needed.
7. Validate with `tsc --noEmit`, `bun test tests/unit/`, `bun run build`, and CLI help/doctor/upgrade checks before release metadata is touched.
8. Keep `.claude-plugin/plugin.json` version-synced with `package.json` whenever a release version changes.
