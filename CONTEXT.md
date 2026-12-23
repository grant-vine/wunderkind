# Project Context

Updated: 2026-12-23

This repository is the source for the **Wunderkind** `0.29.0` release candidate, an OpenCode/oh-my-openagent plugin that injects six retained specialist agents (marketing, design, product, engineering, security, legal) into a project while keeping Wunderkind itself as a synchronous overlay with no long-running runtime process. The separate project-memory capability stays opt-in and starts a local worker only through an explicit lifecycle command. This candidate builds on published `0.28.14` at `5dce54992d1660b1c7676862db71656a9782d939` and targets `@opencode-ai/plugin`/`@opencode-ai/sdk` `1.19.6` and `oh-my-openagent`/LazyCodex `5.1.164`.

The repository also contains the Codex edition: six custom agents, eleven plugin skills, and the nested `wunderkind codex` lifecycle. It requires LazyCodex (`omo@sisyphuslabs >=5.0.0-beta.62 <6`) as its only hard dependency, keeps third-party companions optional and non-owned, and defers Codex prompt/token optimization to a later host-native design revisit.

## Product and domain summary
- **What it is**: A retained-agent overlay for OpenCode built around orchestrator-first routing, generated native markdown agents, static skills, and project-local bootstrap artifacts.
- **Primary users**: Developers and product teams already using OpenCode and often oh-my-openagent who want opinionated, domain-specialized retained agents instead of generic coding helpers.
- **Current success criteria**: Keep install/upgrade/doctor trustworthy, preserve compatibility with current OpenCode and oh-my-openagent surfaces, and make project-local workflow/context artifacts (`AGENTS.md`, `CONTEXT.md`, `.omo/`, docs-output, and runtime prompt reports) easy to bootstrap and maintain.
- **Current release target**: Validate `oh-my-openagent@5.1.164` and OpenCode V1 plugin/SDK `1.19.6` and V2 plugin `2.6.7` for candidate `0.29.0`. Keep `release-upgrade`, `platform-compatibility`, and `supportability-review`; reject `supportability-incident`; route standard/high-capability work through `openai/gpt-6.1-sol`, routine/background work through `openai/gpt-6-luna`, marketing and creative direction through explicit GPT-6.1 Terra/high, and product, architecture, security, and legal through explicit GPT-6.1 Sol/high. Terra requires a Responses-capable host route; catalog visibility is not request-path or benchmark proof. Astra is explicit operator opt-in only. The public runtime floor is Node `>=22.12.0` or Bun `1+`; release validation uses Bun `1.4.4` and `@types/node` `26.6.12`. Ollama `0.40.16` is optional local tooling. Memory and team mode remain opt-in.

## Core workflows
- Install Wunderkind into OpenCode globally or per-project.
- Initialize a project with `wunderkind init`, which now creates or maintains `CONTEXT.md` alongside `AGENTS.md` and `.omo/`.
- Refresh native assets with `wunderkind upgrade` and verify health with `wunderkind doctor`.
- Use `/docs-index` to refresh managed docs lanes, and use `docs-with-grill` to harden context before major documentation or planning work.
- Use `wunderkind workflow-sync` only when `prdPipelineMode` is `github`; local `.omo` workflow state stays authoritative.
- Use `/wunderkind-team` and `wunderkind team-bootstrap` for explicit team-mode setup with fallback to solo `product-wunderkind` orchestration.
- Use `wunderkind migrate` only for no-clobber legacy OMO config migration into `~/.omo/omo.jsonc`; `.sisyphus/` project artifacts remain manual migration history.
- Use `.omo/` for plans, contracts, notepads, evidence, teams, and continuation state in filesystem-first workflows.

## Shared language
- **Wunderkind**: the plugin/package in this repository.
- **OMO**: `oh-my-openagent`, the upstream harness/integration layer that Wunderkind extends.
- **OpenCode**: the host application/plugin platform.
- **Managed docs lane**: a canonical file in `docs/` owned by a specific docs-eligible retained agent.
- **Native assets**: generated or shipped agent, command, and skill files installed into OpenCode-recognized directories.
- **Docs-with-grill**: the Wunderkind-native repo-aware docs grilling skill adapted from Matt Pocock's `grill-with-docs` idea.
- **Prompt optimization runtime report**: the separate, supplementary reporting surface for live prompt optimization behavior; distinct from the audit-only `token-audit` command.
- **Multi-level prompt optimization engine**: the default-off, capability-based optimization system selected by `promptOptimizationLevel` (`latest-user`, `runtime-and-tools`, `contextual`, `transcript`).
- **Latest-user level**: the lowest supported optimization level; it may touch only the latest user-authored message, preserves immutable content byte-exact, and fail-closes with whole-message passthrough.
- **supabase-architect**: the promoted `fullstack-wunderkind` route for Supabase-specific auth, RLS, Realtime, Storage, Edge Functions, branching, local dev, observability, and broader app-data composition when Supabase materially changes the design.
- **release-upgrade**: the promoted `product-wunderkind` route for release-note synthesis, version bump planning, compatibility checks, upgrade sequencing, and rollback-conscious release prep.
- **platform-compatibility**: the promoted `fullstack-wunderkind` route for host/plugin/config-chain drift, OpenCode/OMO contract changes, compatibility audits, and migration-boundary decisions.
- **supportability-review**: the promoted `fullstack-wunderkind` route for observability review, rollback readiness, on-call ownership, and launch-blocker posture.

## Important constraints
- Wunderkind remains a synchronous overlay at normal startup. Opt-in project memory may run one explicitly started, local Unix-socket worker; it has no scheduler, public listener, telemetry, or cloud sync. The standalone experimental System One adapter is not exported, not wired to memory, disabled by default, and has no production or benchmark claim.
- Compatibility should use canonical `oh-my-openagent` naming only; any legacy `oh-my-opencode` mention is migration guidance for `wunderkind migrate` into `~/.omo/omo.jsonc` and must not imply active fallback execution.
- The current source compatibility pass tracks OMO v5 stable `5.1.164`, OpenCode V1 plugin/SDK `1.19.6` and V2 plugin `2.6.7`, and the per-role model map stated above. OMO recovery/fallback/steering, its frontend skill's WCAG 2.2 AA requirement, and omo.dev accessibility/keyboard changes are host-owned. The shipped template does not assign Astra; host-resolved routing can still differ from managed defaults.
- Generated `agents/*.md` are build artifacts; `skills/` are source.
- Docs output must stay project-local and respect the configured docs path/history mode.
- The public product contract keeps prompt optimization **supplementary and default-off**; this repo's active/summary optimization settings are a local project override, not a product default.
- `token-audit` remains audit-only with no live prompt packing, no model-token truth claims, no OpenToken dependency, and no public optimize command.
- The security-safe baseline applies whenever optimization is enabled: redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift.
- The latest-user level excludes retained history, earlier user messages, SOUL overlays, and transcript-wide compaction content. Its passthrough reasons are runtime-report-only and not summary metadata guidance.
- Opt-in project memory may retain redacted facts locally. Capture and bounded context injection remain independently default-off; configuration alone never starts the worker. Team specs are created only by explicit `team-bootstrap`.
- Current resolved runtime context for this repo: region `Project Region`, industry `SaaS`, primary regulation `POPIA`, team culture `pragmatic-balanced`, org structure `flat`.

## Current repo-local operational posture
- Docs output is enabled at `./docs` with `docHistoryMode: overwrite`.
- The project-local prompt optimization override is enabled with `promptOptimizationMode: active`, `promptOptimizationReportingMode: summary`, `promptOptimizationTokenBudget: 120000`, and `promptOptimizationByteBudget: 1200`.
- `promptOptimizationLevel` is intentionally omitted in this repo-local override, so the current local posture resolves through the frozen legacy compatibility profile until an operator explicitly selects a concrete level.
- Current latest-only runtime-report artifacts live at `.wunderkind/runtime/prompt-optimization/system-transform.latest.json` and `.wunderkind/runtime/prompt-optimization/session-compacting.latest.json`.
- Current repo-head truth is exactly six agents, eleven Codex skills, and `promoted=23`, `wunderkind-specific=4`, `deprecated=1`, `public/deprecated total=28`; `release-upgrade`, `platform-compatibility`, and `supportability-review` are promoted while `supportability-incident` remains rejected in favor of `/supportability-review`, `/runbook`, and `/incident-response`. Receipt-bound freshness distinguishes owned, held/mixed, and unknown state; remote catalog freshness is unknown without owner-supported proof.

## Open questions
- Whether docs output should stay on `overwrite` for this repo long-term or move to `append-dated` for richer history.
- Whether remaining non-latest direct dependencies (`@clack/prompts`, `commander`, `typescript`, `@types/node`) should be modernized in a separate compatibility pass.
- Whether future docs should add a dedicated changelog/release-notes lane beyond README + AGENTS + managed docs outputs.
- Whether the repo should eventually add a recommendation layer on top of `token-audit` / runtime-report evidence for choosing project-local prompt-optimization budgets.
