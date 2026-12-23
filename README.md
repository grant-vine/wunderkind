# Wunderkind

Wunderkind is a retained-agent overlay for OpenCode. It adds 6 specialist agents covering marketing, design, product, engineering, security, and legal, then anchors their work in `.omo` notepads, evidence, docs output, and lifecycle commands.

> [!NOTE]
> **Codex edition.** Wunderkind also ships a separate nested `wunderkind codex` lifecycle for Codex plus LazyCodex. It does not change the existing OpenCode product. The documented path is `npx @grant-vine/wunderkind codex <verb>`; local packed QA uses `node package/bin/wunderkind.js codex <verb>`. See [Codex edition capabilities](docs/codex-capabilities.md) for its exact six-agent, eleven-skill boundary, ownership model, and optional companion routes. Codex prompt/token optimization is deferred for a future host-native design revisit.

If doctor reports missing supporting skills for an installed Matt Pocock workflow, run `wunderkind codex repair --dry-run` to preview and `wunderkind codex repair` to install them. Repair uses a pinned upstream source, preserves existing files, and verifies that the missing dependencies have been resolved. Start a new Codex task afterward.

**Skill distribution:** OpenCode receives Wunderkind's bundled adaptations from `skills/` through the package's receipt-aware install/upgrade flow; it does not fetch Matt Pocock's latest skills. Codex has a separate eleven-skill payload. Optional Matt companions remain separate installations, and missing-only companion repair does not update an existing skill. Review upstream changes and adapt them deliberately rather than installing over Wunderkind-owned skill paths. See [the skill standard](skills/SKILL-STANDARD.md#distribution-and-upstream-review).

**Requires [OpenCode](https://opencode.ai) and [oh-my-openagent](https://github.com/code-yeongyu/oh-my-openagent).** This package cannot be used standalone.

> [!IMPORTANT]
> Wunderkind is still pre-1.0. Keep Wunderkind and oh-my-openagent up to date together; older installs are not expected to remain compatible.

> [!WARNING]
> **Hard-cut migration release.** Older compatibility paths no longer execute. Wunderkind now uses the converged `.omo` and `oh-my-openagent` surface only.
> - `wunderkind migrate` now handles legacy OMO config migration into `~/.omo/omo.jsonc`; it is no longer the old `.sisyphus/` migration surface.
> - `.sisyphus/` is historical. Move durable artifacts manually into `.omo/notepads/` or `.omo/evidence/`.
> - `wunderkind gitignore` manages `.wunderkind/`, `AGENTS.md`, `.omo/`, and `.opencode/` only.
> - Legacy `oh-my-opencode` config files and legacy OpenCode `config.json` / `config.jsonc` files are detected for warnings only. They are not active config sources.
> - The retired `design-an-interface` skill is documentation and detection-only. Use `improve-codebase-architecture` or route directly to `fullstack-wunderkind` for new work.
>
> The automated code-cleanup product surface has also been fully removed from the Wunderkind product contract. If you are upgrading from an older version that included this feature, the following surfaces have changed:
> - The `init` flag that enabled the cleanup tool no longer exists. Passing it will fail as an unknown flag.
> - The corresponding config key is no longer written or read. Existing config files that contain it are silently tolerated — the key is ignored on read and will not be written back.
> - The managed gitignore entry for the cleanup tool's working directory is no longer added by `wunderkind gitignore`.
> - The first-trigger fallback message that referenced the cleanup tool has been removed from all agent prompts.
> - The `code-health` skill is now an audit/reporting tool only — it does not install or invoke any automated cleanup tool.

---

## What's new in 0.28.2

Wunderkind `0.28.2` makes the no-Astra-by-default policy observable and repairable on a local Codex/LazyCodex installation.

- `wunderkind codex doctor` detects configured Astra assignments and any Sol/Luna policy drift without changing local files
- `wunderkind codex doctor --apply-model-policy` explicitly writes the local Sol/Luna model policy, so it can be rerun after a LazyCodex upgrade that changes role files
- update the supported beta baseline to `@opencode-ai/plugin@1.18.32`, `@opencode-ai/sdk@1.18.32`, and `oh-my-openagent@5.0.0-beta.86`

## Current compatibility baseline

The `0.29.0` release targets OpenCode `1.19.6` and `2.6.7` with OMO/LazyCodex `5.1.164`, from published `0.28.14` at `5dce54992d1660b1c7676862db71656a9782d939`. The public CLI floor remains Node `>=22.12.0` or Bun `1+`; current worktree validation uses Bun `1.4.4` and `@types/node` `26.6.12`. Ollama `0.40.16` is an optional local host tool, not a package dependency. Four retained specialists use GPT-6.1 Sol/high; marketing and creative direction use GPT-6.1 Terra/high and require a Responses-capable host route. Model catalog visibility does not prove request-path availability, quality, or benchmark performance. Sol/Luna category defaults remain in place and Astra stays operator opt-in. Review [the host upgrade and rollout runbook](docs/upgrading.md) before changing a consumer installation.

## What's new in 0.29.0

- OpenCode 1.19.6 loads the V1 `server` entry point. OpenCode 2.6.7 uses `setup`. Direct programmatic callers should use `plugin.server()`. V1 hosts before 1.18.29 lack object entry points.
- OpenCode SDKs and OMO are development fixtures. The CLI no longer installs their dependency trees. Both hosts still require their own compatible installations.
- Codex doctor can verify a separately supplied, exact source archive via `WUNDERKIND_POLICY_ARCHIVE`. For LazyCodex 5.1.164 use `oh-my-opencode@5.1.164`, the implementation behind the wrapper. On 5.1.70 or 5.1.72 use the matching `oh-my-openagent` archive. See [verification and recovery](https://github.com/grant-vine/wunderkind/blob/v0.29.0/docs/upgrading.md). Live Windows repair stays on hold.
- The TDD and ubiquitous-language skills include updated guidance on boundary mocks and canonical terms. Existing companion installations remain user-owned.

## What's new in 0.28.14

- Codex doctor identifies versioned Astra model names and shows inspected model and reasoning settings, including durable overrides. Unknown agents and unverified runtime routing remain explicit; this is not a cost or usage measurement.
- Model-policy repair trust, user-owned overrides and the native Windows acceptance hold are unchanged.

## What's new in 0.28.13

- Updates the paired OpenCode 1.x plugin and SDK to 1.19.6 and refreshes discovery guidance in the bundled grill-me skill.
- Keeps model routing and the reviewed LazyCodex 5.1.72 policy graph unchanged. Later LazyCodex graphs remain unverified and held for policy repair.
- OpenCode 2 compatibility requires a separate plugin and client migration. Native Windows policy repair remains on hold until the documented Windows gate has passed and its evidence has been reviewed.

## What's new in 0.28.12

- Aligns Windows disposable test/CLI envelopes to 90 seconds while retaining the product's 45-second installer and 15-second sync deadlines.
- Adds opt-in phase/subprocess timings and verifies injected conflicts are reached, preventing an unrelated staging failure from satisfying a conflict test.
- Gates both exact reviewed LazyCodex 5.1.70 (historical regression) and 5.1.72 (current package) with retained transcripts. See the [Windows test handoff](docs/windows-policy-gate.md). Native Windows acceptance is pending; live repair remains held.

## What's new in 0.28.11

- Fixes Windows drive-path handling in Codex model-policy source/cache/staged manifests and the isolated installer runner, preserving exact artifact trust, role provenance, ownership receipts and rollback guards.
- Adds Windows path/traversal regressions, disposable policy transaction tests, a real CLI policy-action smoke with fixture host metadata, and a SHA-512-pinned PowerShell gate for LazyCodex 5.1.70.
- Documents the separate upstream LazyCodex `codex.cmd` launcher issue, telemetry opt-out, hook review, and [safe Windows recovery](docs/windows-policy-repair.md). Native Windows execution is deferred to the operator's remote machine; macOS checks do not establish it passed.

## What's new in 0.28.10

- Reviews OMO/LazyCodex `5.1.72` and verifies its exact policy-repair graph with 53 disposable tamper/rollback/override scenarios. Other supported dependencies remain current; TypeSafe `0.7.0` remains held.
- Adds [Windows Codex onboarding](docs/windows-codex-setup.md), including native Windows versus WSL discovery, separate Matt companion installation, and fresh-task verification. Native Windows execution still requires validation on the target machine.
- Refreshes setup, compatibility, and release skills for environment boundaries and host-owned remote-session schema/rollback changes. Matt's reviewed upstream revision is unchanged; edited Vercel companions remain preserved.
- Keeps the six agents, eleven Codex skills, model defaults, and 28 public/deprecated OpenCode routes unchanged. Remote services and local decision-model experiments are not enabled by this release.

## What's new in 0.28.9

- Targets OMO/LazyCodex `5.1.70`, Clack `1.9.0` and Commander `15.1.0`; OpenCode plugin/SDK remains `1.19.5`. The exact reviewed installer graph passes disposable tamper/rollback checks.
- Advances managed standard/high Sol defaults to `openai/gpt-6.1-sol` (`gpt-6.1-sol` in Codex). Terra remains the marketing/creative default, Luna remains the routine tier, and operator overrides and Astra opt-in are preserved.
- Fixes setup-skill YAML discovery and verifies every bundled skill's machine-consumed frontmatter. Clack's accessible spinner mode is available through `ACCESSIBLE=true`.
- Refreshes [local decision-model availability](docs/d3-decision-model-review.md): Tev1 0.8B, Strands Decider 2B and D3 Edge are candidates, with D3 context limits explicitly unresolved. No model is enabled or downloaded by this release.
- Updates release/experiment skills to distinguish published tags from merged branches and protocol smoke from a held-out quality comparison. The six-agent/eleven-Codex-skill/28-route inventory is unchanged.

## What's new in 0.28.8


- Reviews bundled skills alongside the Terra upgrade: WCAG 2.2 AA and real interaction checks, available host tools, project-token preservation, scoped discovery questions, fresh-context architecture exploration, and Bun-native typechecks.
- Makes distribution explicit: OpenCode gets bundled Wunderkind adaptations; Codex has a separate eleven-skill payload and optional third-party companions. Missing-only Matt companion repair does not update existing skills.
- Keeps the same six agents, eleven Codex skills, model policy and 28 public/deprecated routes. This follow-up builds on published `0.28.7` at `7b7dfb59700ec5886c5f3bcd22cc9db50248ee22`.

## What's new in 0.28.7

- Targets OpenCode plugin/SDK `1.19.5` and OMO/LazyCodex `5.1.51`; validates on Bun `1.4.4`, updates Node type definitions to `26.6.6`, and verifies the hash-bound 5.1.51 Codex policy-repair stage.
- Sets marketing and creative-direction specialists to GPT-6.1 Terra/high, with the other four retained specialists on GPT-6.1 Sol/high. Terra requires a Responses-capable route; host model catalog presence alone is not proof that this route is available.
- Treats OMO `5.1.51` recovery, task fallback/steering, and upstream frontend WCAG 2.2 AA/keyboard work as host changes. The creative direction role can apply relevant accessibility guidance; this candidate does not claim those host changes as Wunderkind implementation or add upstream skills.
- Keeps the six-agent, eleven-Codex-skill, and 28-route surfaces unchanged. Memory and team mode remain opt-in. TypeSafe SDK `0.7.0` still fails on Bun `1.4.4` with `Body already used`; retain the experimental adapter's SDK `0.6.0` pin and disabled status.
- The [D3 decision-model review](docs/d3-decision-model-review.md) defines a future bounded evaluation only; it does not authorize downloads, inference, provider wiring, or adoption.

## What's new in 0.28.6

- Updated OpenCode plugin/SDK and OMO pins, with exact artifact trust for the reviewed 5.1.44 Codex policy repair path.
- Doctor reports version compatibility separately from policy repair trust and checks retained specialist model settings.
- Six Codex agent prompts and two workflow skills have updated guidance. The 0.28.5 companion repair remains available.
- The experimental TypeSafe adapter keeps SDK 0.6.0 while the Bun response reader issue in 0.7.0 remains unresolved.

## What's new in 0.28.5

- `wunderkind codex repair` installs known missing supporting skills for detected Matt Pocock workflows from a pinned upstream source, preserves existing files, and verifies the result.
- Doctor identifies unresolved companion skill dependencies and points to the built-in repair command; `--dry-run` previews without network access or writes.
- Codex catalog discovery handles larger plugin listings without hiding companion diagnostics behind a subprocess buffer overflow.
- The six-agent, eleven-Codex-skill inventory, dependency baseline, and ordinary upgrade ownership boundaries remain unchanged.

## What's new in 0.28.4

- Reviewed stable-v5 dependencies and LazyCodex policy provenance for OMO `5.1.29`.
- Receipt-bound native asset refresh and uninstall preserve edited, linked, and unverified files.
- Doctor distinguishes loaded, packaged, and latest-known versions, ownership, and model-policy drift.
- Experimental local Kev adapter validation remains disabled by default and outside the public runtime API. Astra, memory, and team mode remain explicit opt-in.

- Managed routing defaults to `openai/gpt-6-sol` for standard/high-capability work and `openai/gpt-6-luna` for routine/background work. Astra is explicit operator opt-in and is never invoked by rollout smoke tests.
- The surface remains exactly six retained agents, eleven Codex skills, and 28 OpenCode public/deprecated routes (`23 + 4 + 1`). `supportability-incident` remains rejected; use `/supportability-review`, `/runbook`, or `/incident-response`.
- Memory, teams, and the standalone System One adapter remain opt-in/experimental. The adapter is not exported or wired to memory, is disabled by default, and has no production safety or published benchmark parity claim.
- Native asset freshness and ownership are receipt-bound. Edited, linked, malformed, missing, mixed, or unknown state is held and reported; a current marker alone is not proof. Unknown remote catalog freshness is a hold, not “latest”.

## What's new in 0.28.1

Wunderkind `0.28.1` realigns its managed OMO template to the current GPT-6 cost tiers.

- standard/high-capability work uses `openai/gpt-6-sol`
- routine/background work uses `openai/gpt-6-luna`
- Astra is not emitted by any Wunderkind category; an operator must add it in a user-owned OMO override

## What's new in 0.28.0

Wunderkind `0.28.0` adds opt-in, project-local hybrid memory. Normal startup remains process-free; an explicitly enabled local worker is optional.

- store redacted, attributable project facts in a local SQLite/WAL ledger with explicit retention, deletion, tombstones, and raw-excerpt-free exports
- expose explicit `memory start`, `memory stop`, `capture`, `recall`, `forget`, `rebuild`, and `export` lifecycle controls; configuration alone does not start a worker
- use bounded prompt-derived retrieval only when separately enabled; all provider, storage, and worker faults leave normal chat unchanged
- keep Ollama loopback-only, Jev/Kev eval-only, and all cloud/provider installation out of the package
- use Wunderkind's then-supported `openai/gpt-5.6-sol`/`openai/gpt-5.6-luna` managed routing; it is superseded by the GPT-6 policy in `0.28.1`

## What's new in 0.27.9

Wunderkind `0.27.9` moves the LazyCodex/OMO support contract onto the v5 beta stream and switches npm release publishing to trusted publishing.

- require LazyCodex (`omo@sisyphuslabs >=5.0.0-beta.62 <6`) as the hard Codex dependency
- bump OpenCode plugin and SDK pins to `@opencode-ai/plugin@1.18.31` and `@opencode-ai/sdk@1.18.31`
- pin `oh-my-openagent@5.0.0-beta.62` for the beta-channel OMO stream
- route standard/high OpenCode work through supported `openai/gpt-5.6-sol` while keeping Astra explicit opt-in in Wunderkind's managed template; the installed OMO bundle may differ
- keep the six Codex agents, eleven Codex skills, and 28 public/deprecated route inventory unchanged

## What's new in 0.27.3

Wunderkind `0.27.3` refines the conservative Codex lean-response convention for the shipped Codex edition.

- default Wunderkind Codex agents to concise answers unless detail is required by risk, evidence, or an explicit user request
- add lean-response guidance to Codex project bootstrap output without adding prompt rewriting, transcript rewriting, or tool-output compaction
- keep full Codex prompt/token optimization deferred to a later host-native design pass

## What's new in 0.27.1

Wunderkind `0.27.1` is a documentation and CLI-copy patch for the newly shipped Codex edition.

- replace stale unreleased/local Codex edition wording with published `0.27.x` guidance
- keep the public `npx @grant-vine/wunderkind codex <verb>` path explicit while retaining packed QA wording for maintainers
- update the nested `wunderkind codex` command description to describe the shipped Codex edition

## What's new in 0.27.0

Wunderkind `0.27.0` adds the Codex-native edition as a separate nested lifecycle while preserving the existing OpenCode edition.

- add `wunderkind codex install`, `upgrade`, `doctor`, `uninstall`, `init`, and `cleanup`
- ship exactly six Codex custom agents and eleven Wunderkind Codex skills
- require LazyCodex (`omo@sisyphuslabs >=4.19.4 <5`) as the only hard Codex dependency
- keep companion integrations advisory and non-owned
- defer Codex prompt/token optimization to a future host-native design pass

## What's new in 0.26.3

- add the promoted `supportability-review` route under `fullstack-wunderkind`
- keep the stable dependency baseline at `@opencode-ai/plugin@1.18.18`, `@opencode-ai/sdk@1.18.18`, and `oh-my-openagent@4.19.4`
- refresh repo truth surfaces and generated native agents for the `0.26.3` release cut without changing the stable dependency baseline

## Historical beta compatibility wave (0.27.9)

At the time of the 0.27.9 beta wave, this repository targeted OpenCode `1.18.32` plus `oh-my-openagent` `5.0.0-beta.86`.

- OMO v5 beta is in scope for this wave.
- Wunderkind's managed OMO template uses `openai/gpt-6-sol` for standard/high-capability work and `openai/gpt-6-luna` for routine/background work. It emits no Astra category. `wunderkind codex doctor` detects local Codex/LazyCodex drift, and its explicit `--apply-model-policy` action restores the Sol/Luna mapping after an upstream harness update.
- Add the promoted `release-upgrade` route under `product-wunderkind`.
- Add the promoted `platform-compatibility` route under `fullstack-wunderkind`.
- Add the promoted `supportability-review` route under `fullstack-wunderkind`.
- Reject `supportability-incident` as a standalone skill; overlap avoidance is intentional, so keep that work routed through `/supportability-review`, `/runbook`, and `/incident-response`.
- Freeze the target public inventory for this wave at `promoted=23`, `wunderkind-specific=4`, `deprecated=1`, and `public/deprecated total=28`.

## What's new in 0.26.2

Wunderkind `0.26.2` is a narrow bugfix release for `workflow-sync`. It fixes GitHub remote parsing so repository names containing dots, such as `grant-vine/autofind.ai`, keep the full repo slug during readiness and `--apply` flows.

- fix dotted GitHub repository names in `workflow-sync --apply` remote parsing
- add regression coverage for dotted GitHub repo slugs in readiness analysis

## What's new in 0.26.1

Wunderkind `0.26.1` is a narrow upstream patch alignment. It updates the OpenCode plugin and SDK pins to `@opencode-ai/plugin@1.18.18` and `@opencode-ai/sdk@1.18.18`, keeps `oh-my-openagent@4.19.4`, and preserves the existing provider/model-routing contract unchanged.

- bump OpenCode plugin and SDK pins to `1.18.18`
- keep OMO pinned at `oh-my-openagent@4.19.4`
- preserve the 0.26.x skill inventory and no provider/model-routing-change posture

## What's new in 0.26.0

Wunderkind `0.26.0` aligns the stable upstream dependency baseline with `@opencode-ai/plugin@1.18.16`, `@opencode-ai/sdk@1.18.16`, and `oh-my-openagent@4.19.4`. It adds the promoted `release-upgrade` and `platform-compatibility` routes, keeps `supportability-incident` intentionally rejected as a standalone skill in favor of existing runbook and incident-response surfaces, and refreshes the bucketed public skill inventory to `promoted=22`, `wunderkind-specific=4`, `deprecated=1`, and `public/deprecated total=27`.

- bump OpenCode plugin and SDK pins to `1.18.16`, and direct OMO to `4.19.4`
- add `release-upgrade` for release-note synthesis, version bump planning, compatibility checks, upgrade sequencing, and rollback-conscious release prep
- add `platform-compatibility` for host/plugin/config-chain drift, OpenCode/OMO contract changes, compatibility audits, and migration-boundary decisions
- keep `supportability-incident` intentionally rejected as a standalone skill; route that work through `/runbook` and `/incident-response`
- update repo truth surfaces for the 22 promoted skills and 27 public/deprecated routes

## What's new in 0.25.3

Wunderkind `0.25.3` aligns the upstream dependency baseline with `@opencode-ai/plugin@1.18.10`, `@opencode-ai/sdk@1.18.10`, and `oh-my-openagent@4.19.3`. It keeps `wunderkind migrate` focused on no-clobber legacy OMO config migration into `~/.omo/omo.jsonc`, adds the promoted `supabase-architect` route, and refreshes the bucketed public skill inventory to `promoted=20`, `wunderkind-specific=4`, `deprecated=1`, and `public/deprecated total=25`.

- bump OpenCode plugin and SDK pins to `1.18.10`, and direct OMO to `4.19.3`
- add `supabase-architect` for Supabase auth, RLS, Realtime, Storage, Edge Functions, branching, local dev, observability, and broader app-data composition when Supabase materially changes architecture
- preserve the hard-cut `.omo` posture while keeping `wunderkind migrate` scoped to legacy OMO config merges into `~/.omo/omo.jsonc`
- update repo truth surfaces for the 20 promoted skills and 25 public/deprecated routes

## What's new in 0.25.2

Wunderkind `0.25.2` turns `wunderkind migrate` into a real legacy OMO config migration command. It keeps the hard-cut `.omo` posture for project artifacts, but now gives operators the upstream-style fix path for leftover `oh-my-opencode` config files by merging them into `~/.omo/omo.jsonc` without clobbering existing unified config values.

- make `wunderkind migrate` perform no-clobber legacy OMO config migration with `--dry-run` and `--json`
- align doctor, installer, warning copy, CLI help, and tests around the upstream-style `Legacy OMO configuration remains` guidance
- refresh package, manifest, and managed docs surfaces for the `0.25.2` release cut

## What's new in 0.25.1

Wunderkind `0.25.1` adds repo-local answer-quality evidence on top of the existing prompt-optimization preservation and efficacy coverage. It keeps the product contract conservative: the new suite is an internal regression surface for this repository, and the README now stores the latest verified findings snapshot for future release work.

- add a repo-local prompt answer-quality regression suite covering the current `latest-user`, `runtime-and-tools`, `contextual`, and `transcript` seams
- keep one straightforward internal command (`bun run test:prompt-answer-quality`) plus an opt-in provider-command lane for live repo checks
- record the latest verified benchmark-pack, efficacy-harness, and answer-quality results in the README as release-prep evidence rather than a public benchmark claim

## What's new in 0.25.0

Wunderkind `0.25.0` ships the completed prompt-optimization expansion as one default-off multi-level prompt optimization engine. It keeps `token-audit` audit-only, preserves the conservative latest-user boundary as the lowest supported level, and now includes the verified runtime-owned trimming, tool-output compaction, contextual compression, and transcript compression paths behind the cumulative `promptOptimizationLevel` model.

- document one capability-based `promptOptimizationLevel` model: `latest-user`, `runtime-and-tools`, `contextual`, and `transcript`
- ship the completed level-fixture and runtime-report verification coverage that freezes the operator-facing behavior of those cumulative levels
- keep the security-safe baseline on whenever optimization is enabled: redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift
- preserve audit-only `token-audit`, explicit exclusions, and runtime-report-only passthrough visibility while updating fixtures, docs, help text, and operator guidance around the final level-based system

## What's new in 0.24.0

Wunderkind `0.24.0` documents the final prompt-optimization contract as one default-off multi-level prompt optimization engine. It keeps `token-audit` audit-only, preserves the conservative latest-user boundary as the lowest supported level, and makes the cumulative `promptOptimizationLevel` model the operator-facing way to reason about broader runtime-owned trimming, tool-output compaction, contextual compression, and transcript compression.

- document one capability-based `promptOptimizationLevel` model: `latest-user`, `runtime-and-tools`, `contextual`, and `transcript`
- keep the security-safe baseline on whenever optimization is enabled: redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift
- preserve audit-only `token-audit`, explicit exclusions, and runtime-report-only passthrough visibility while updating fixtures, docs, help text, and operator guidance around the final level-based system

> [!WARNING]
> **Breaking change (pre-v1):** operator docs now describe prompt optimization as one multi-level engine instead of a standalone V4/latest-user-only feature wave. Legacy enabled repos that omit `promptOptimizationLevel` stay on the read-time compatibility profile until an operator explicitly selects a concrete level. Wunderkind does not auto-materialize that level during ordinary init/upgrade/refresh flows. Project memory is a separate default-off capability.

## What's new in 0.23.8

Wunderkind `0.23.8` is a PATH-supportability patch. It keeps the bunx-first operator story intact while making direct `wunderkind ...` invocation explicitly diagnosable across help text, install messaging, `doctor`, and README guidance.

- report whether direct `wunderkind` invocation is currently available in the shell PATH
- keep `bunx @grant-vine/wunderkind ...` as the canonical safe fallback when direct invocation is unavailable
- preserve the explicit contract that Wunderkind does not auto-edit shell PATH, shell rc files, or symlinks

## What's new in 0.23.7

Wunderkind `0.23.7` is an operator-story clarity patch. It keeps the existing product contract intact while making the install-versus-init split explicit across README guidance, CLI help, installer/init runtime copy, and `doctor`, and it makes the audit-only `token-audit` versus runtime prompt-optimization posture split easier to follow.

- clarify that `bunx @grant-vine/wunderkind install` registers Wunderkind with OpenCode, while `bunx @grant-vine/wunderkind init` bootstraps repo-local readiness afterward
- make `doctor` surface project readiness separately from install status and keep runtime prompt-optimization posture and latest-report artifact status on `doctor --verbose`
- preserve the audit-only `token-audit` contract and keep the supplementary prompt-optimization engine config-driven with no new public command

## What's new in 0.23.6

Wunderkind `0.23.6` is a command-guidance consistency patch. It makes `bunx @grant-vine/wunderkind ...` the canonical way public docs and runtime help tell operators to run Wunderkind commands, while preserving the separate `bun install @grant-vine/wunderkind` package-refresh path where `doctor` reports it explicitly.

- align README command examples, init/doctor/install messaging, and shipped command assets around a bunx-first invocation story
- preserve the lifecycle-vs-package-refresh split so `doctor` still distinguishes `bunx @grant-vine/wunderkind upgrade ...` from `bun install @grant-vine/wunderkind`

## What's new in 0.23.5

Wunderkind `0.23.5` is a docs-and-release-hygiene patch. It keeps the shipped runtime contract intact while refreshing the maintainer context, managed docs lanes, and local prompt-optimization guidance around the current `0.23.x` retained-agent workflow.

- refresh `AGENTS.md`, `CONTEXT.md`, and the managed docs lane around the current workflow surfaces
- document the separate supplementary prompt-optimization runtime-report surface more clearly without changing the public `token-audit` contract
- align active `.omo` guidance with the current `.omo`-first workflow and canonical `oh-my-openagent` naming

## What's new in 0.23.4

Wunderkind `0.23.4` is a small upstream-alignment release. It bumps the inherited OpenCode SDK surface to `@opencode-ai/plugin@1.18.7` and `@opencode-ai/sdk@1.18.7`, lifts the direct `oh-my-openagent` dependency to `4.19.2`, and refreshes the repo’s compatibility references for that patch wave.

- align `@opencode-ai/plugin` and `@opencode-ai/sdk` together at `1.18.7`
- lift the direct `oh-my-openagent` dependency to `4.19.2`
- keep native-asset freshness, doctor guidance, and manifest sync surfaces aligned with the current upstream wave
- preserve the existing audit-only `token-audit` contract, the no public optimize command posture, and the supplementary prompt-optimization runtime-report behavior unchanged

### Clean upgrade path for existing installs

If you are upgrading an existing deployment, use this order:

1. Refresh the installed package in the relevant config directory:
   - global install: `cd ~/.config/opencode && bun install @grant-vine/wunderkind`
   - project install: `cd <project> && bun install @grant-vine/wunderkind`
2. Refresh native assets:
   - global install: `bunx @grant-vine/wunderkind upgrade --scope=global`
   - project install: `bunx @grant-vine/wunderkind upgrade --scope=project`
   - both scopes: `bunx @grant-vine/wunderkind upgrade --scope=project && bunx @grant-vine/wunderkind upgrade --scope=global`
3. Verify the install with `bunx @grant-vine/wunderkind doctor --verbose`

`wunderkind doctor` prints both the lifecycle command and the package-refresh command for the detected install scope, so operators do not have to reconstruct the upgrade sequence manually.

---

## CLI

Wunderkind provides a tiered CLI for installation, project setup, and health checks.

### Invocation contract

- `bunx @grant-vine/wunderkind ...` is the canonical safe fallback in docs and operator guidance.
- Direct `wunderkind ...` invocation is supported when the current shell already exposes `wunderkind` on PATH.
- `bunx @grant-vine/wunderkind doctor` reports whether direct invocation is currently available.
- Wunderkind does not auto-edit shell PATH, shell rc files, or symlinks.

| Command | Purpose | Modifies |
|---|---|---|
| `wunderkind install` | Registers Wunderkind with OpenCode; does not bootstrap the current repo | OpenCode config + native agents/skills (+ shared native commands) |
| `wunderkind upgrade` | Refreshes Wunderkind-owned native assets | Native agents/skills + shared native commands |
| `wunderkind init` | Bootstraps repo-local readiness after install; does not register with OpenCode | `.wunderkind/`, `AGENTS.md`, `CONTEXT.md`, `.omo/`, docs README |
| `wunderkind team-bootstrap` | Creates the canonical Wunderkind upstream team spec | `.omo/teams/<name>/config.json` |
| `wunderkind workflow-sync` | Explicitly projects a local `.omo` plan into GitHub Issues | GitHub Issues + `.wunderkind/workflows/github-issues/` |
| `wunderkind token-audit` | Reports deterministic prompt-surface size metrics for Wunderkind-owned assets | None |
| `wunderkind migrate` | Migrates legacy `oh-my-opencode` config into `~/.omo/omo.jsonc` with no-clobber merge semantics | Legacy OMO config + `~/.omo/omo.jsonc` |
| `wunderkind cleanup` | Removes project-local Wunderkind wiring and state | project OpenCode config + `.wunderkind/` |
| `wunderkind doctor` | Read-only diagnostics | None |
| `wunderkind uninstall` | Safely removes Wunderkind plugin wiring | OpenCode plugin config (+ global Wunderkind config when applicable) |
| `wunderkind gitignore` | Adds AI traces to `.gitignore` | `.gitignore` |

---

## Install vs Init

Wunderkind distinguishes between **installing** the plugin and **initializing** a project:

1. **Install** (`wunderkind install`): Registers `@grant-vine/wunderkind` with OpenCode. This makes the agents available to your AI assistant. It does **not** bootstrap the current repo.
2. **Init** (`wunderkind init`): Bootstraps repo-local readiness after install. It prepares the current directory for high-context agent work by creating or updating the `.wunderkind/` configuration directory, the `AGENTS.md` project knowledge base, the compact shared `CONTEXT.md` lane, optional project-local SOUL files, and optional documentation output folders. It does **not** replace registration.

In practice: run `bunx @grant-vine/wunderkind install` first, then run `bunx @grant-vine/wunderkind init` inside each repo you want Wunderkind to prepare.

---

## Install

### Have Your Agent Install This

Copy this prompt to your AI assistant (Claude, Copilot, Cursor, etc.):

```
Please install and configure @grant-vine/wunderkind by following the instructions at:
https://raw.githubusercontent.com/grant-vine/wunderkind/main/docs/guide/installation.md
```

For agents that can run shell commands directly:

```bash
curl -s https://raw.githubusercontent.com/grant-vine/wunderkind/main/docs/guide/installation.md
```

The guide contains all flags for non-interactive install so the agent can run a single command without prompts.

---

### Interactive TUI (recommended)

```bash
bunx @grant-vine/wunderkind install
```

The TUI will guide you through:
1. Checking for oh-my-openagent first, then auto-running `bunx oh-my-openagent install` when the upstream CLI is available and OMO is missing.
2. Selecting the install scope (Global vs Project).
3. Reviewing any detected existing configuration.
4. Optionally initializing the current project immediately.
5. Optionally adding AI tooling traces to `.gitignore` during that init handoff.

> Note: upstream now prefers `oh-my-openagent` for plugin entries, OMO config basenames, and public install commands. Legacy `oh-my-opencode` config files are ignored by the converged Wunderkind flow and are reported only as migration warnings.

### Non-interactive install

For CI/CD or scripted environments, use the `install` command with the `--no-tui` flag.

This still registers Wunderkind with OpenCode only. If you also want the current repository bootstrapped, run `bunx @grant-vine/wunderkind init` afterward in that repo.

If your current shell already exposes `wunderkind` on PATH, direct `wunderkind ...` invocation is supported. If it does not, keep using `bunx @grant-vine/wunderkind ...`. Wunderkind does not auto-edit shell PATH.

> **oh-my-openagent must already be installed** before running non-interactive mode. If it isn't, install it first:
> ```bash
> bunx oh-my-openagent install --no-tui --claude=yes --gemini=no --copilot=yes
> ```
> Wunderkind now performs this OMO readiness check up front during non-interactive `install` and `upgrade`, and exits early with the upstream install command when OMO is missing.
>
> See the [oh-my-openagent docs](https://github.com/code-yeongyu/oh-my-openagent) for all available options.

```bash
bunx @grant-vine/wunderkind install --no-tui --scope=global
```

Or provide explicit shared defaults during install:

```bash
bunx @grant-vine/wunderkind install --no-tui \
  --scope=global \
  --region="South Africa" \
  --industry=SaaS \
  --primary-regulation=POPIA
```

To install at the project scope with inherited defaults:

```bash
bunx @grant-vine/wunderkind install --no-tui --scope=project
```

Or install at the project scope with explicit project-local baseline overrides:

```bash
bunx @grant-vine/wunderkind install --no-tui \
  --scope=project \
  --region="United States" \
  --industry=FinTech \
  --primary-regulation=CCPA
```

> Running `wunderkind` with no subcommand now shows help and exits. Installation must be explicit via `bunx @grant-vine/wunderkind install`.

---

## Upgrade

Wunderkind exposes an explicit upgrade lifecycle command:

```bash
bunx @grant-vine/wunderkind upgrade --scope=global

# project-scope caveman default refresh
bunx @grant-vine/wunderkind upgrade --scope=project --caveman-enabled=yes
```

Current upgrade behavior:
- refreshes Wunderkind native agents and native skills in the requested scope
- refreshes Wunderkind's shipped native command assets globally (e.g. `/docs-index`, `/dream`)
- prunes retired Wunderkind-owned packaged skill directories during refresh so deprecated routes do not remain active on disk
- rewrites Wunderkind-managed native-asset version markers so `doctor` can detect stale installed files
- embeds a Wunderkind version value in generated native agent markdown so `doctor` can compare installed agent files too
- preserves project-local soul/docs settings unless you explicitly opt into config refresh behavior
- preserves the hard-cut posture for project artifacts: it does not migrate `.sisyphus/`, but it now does migrate legacy `oh-my-opencode` config into `~/.omo/omo.jsonc`, and it does not reactivate retired skill aliases
- supports `--dry-run` and `--refresh-config` for safe testing
- project-scope upgrades can also set `--caveman-enabled yes|no`; global upgrades keep caveman session-scoped and chat-activated

Older installs require `bunx @grant-vine/wunderkind upgrade` to receive the `/dream` command. `bunx @grant-vine/wunderkind doctor` will surface missing or stale command assets.

### What `doctor` tells operators

`bunx @grant-vine/wunderkind doctor` is the clean post-upgrade verification surface for this release. It reports:

- whether native agents, commands, and skills are stale relative to the currently installed Wunderkind package
- whether generated native agent markdown versions drift from the current package version
- the recommended `bunx @grant-vine/wunderkind upgrade --scope=...` lifecycle command for the detected install scope
- the direct package refresh command (`bun install @grant-vine/wunderkind`) for the detected global and/or project install location

This keeps the lifecycle concept explicit without overloading `install`.

---

## Init

Initialize the current directory as a Wunderkind project to enable advanced features like Documentation Output and agent context persistence.

`init` is the repo-local bootstrap step that follows install. It prepares the current repo for Wunderkind, but it does not register Wunderkind with OpenCode and does not replace `bunx @grant-vine/wunderkind install`.

```bash
bunx @grant-vine/wunderkind init [options]
```

### Options

| Option | Description | Default |
|---|---|---|
| `--docs-path <path>` | Relative path for agent docs output | `./docs` |
| `--docs-history-mode <mode>` | Update style: `append-dated` (default), `overwrite`, `new-dated-file`, `overwrite-archive` | `append-dated` |
| `--docs-enabled <yes\|no>` | Enable or disable documentation output | `no` |
| `--no-tui` | Skip interactive prompts | (false) |
| `--caveman-enabled <yes\|no>` | Enable project-default caveman mode during non-interactive init | (not set) |

Interactive `bunx @grant-vine/wunderkind init` always asks for team culture, org structure, and docs-output settings. It can also optionally create project-local SOUL files for any retained persona. Those SOUL questions are now select-first with an explicit custom-answer fallback, show a compact persona banner before each persona block, and prefill current project-local SOUL answers when you rerun `init` on an already configured project. Baseline market/regulation values are inherited unless you intentionally override them in project config.

Wave 2 also lets `init` set the PRD/planning workflow mode for the project:
- `filesystem` — PRDs, plans, issues, triage notes, RFCs, and glossary artifacts live in `.omo/`
- `github` — GitHub-backed workflows can be used when `gh` is installed and the repo is GitHub-ready; use `bunx @grant-vine/wunderkind workflow-sync` for explicit GitHub Issues projection

If `prdPipelineMode` is absent in an older project config, Wunderkind treats it as `filesystem`.

`init` remains advisory only for GitHub mode. It does not create issues or sync state automatically.

## Workflow Sync

Use `bunx @grant-vine/wunderkind workflow-sync` when `prdPipelineMode` is `github` and you want to project a local `.omo` workflow plan into GitHub Issues.

```bash
bunx @grant-vine/wunderkind workflow-sync --plan ./.omo/plans/my-plan.md
bunx @grant-vine/wunderkind workflow-sync --plan ./.omo/plans/my-plan.md --apply
bunx @grant-vine/wunderkind workflow-sync --all
bunx @grant-vine/wunderkind workflow-sync --all --apply
```

- provide exactly one of `--plan <path>` or `--all`
- default mode is **dry-run**; it reports what would be created or updated
- `--apply` is required before Wunderkind writes GitHub Issues or local workflow state
- local workflow state remains authoritative
- machine-local sync state is stored under `.wunderkind/workflows/github-issues/`
- v1 fails closed on missing local bindings or detected drift instead of blindly recreating issues

## Wunderkind Team Mode

Use `bunx @grant-vine/wunderkind team-bootstrap` to create the canonical upstream-shaped team spec consumed by `/wunderkind-team`.

```bash
bunx @grant-vine/wunderkind team-bootstrap --scope=project --name=wunderkind-daily-brief
bunx @grant-vine/wunderkind team-bootstrap --scope=user --name=wunderkind-daily-brief
bunx @grant-vine/wunderkind team-bootstrap --scope=project --dry-run
```

- project scope writes `<project>/.omo/teams/wunderkind-daily-brief/config.json`
- user scope writes `~/.omo/teams/wunderkind-daily-brief/config.json`
- `/wunderkind-team` checks only canonical `oh-my-openagent.jsonc` / `oh-my-openagent.json` config paths and the upstream `team_mode.enabled` key
- the command starts with `What do you want to do today?`
- fallback behavior is explicit: disabled team mode, a missing team spec, or unavailable team tools continues as solo `product-wunderkind` orchestration instead of inventing unsupported retained-agent team members

## Token Audit

Use `bunx @grant-vine/wunderkind token-audit` to inspect deterministic prompt-surface size metrics for Wunderkind-owned assets.

```bash
bunx @grant-vine/wunderkind token-audit
bunx @grant-vine/wunderkind token-audit --surface commands --format json
```

- default surface is `agents`
- supported surfaces are `agents`, `commands`, `skills`, and `all`
- supported formats are `table` and `json`
- v1 is read-only and reporting-only
- prompt-runtime v1 is `audit-only`: no live prompt packing, no model-token truth claims, and no OpenToken dependency
- any supplementary, config-driven prompt optimization engine remains separate from `wunderkind token-audit` and surfaces through config and doctor rather than a new public optimize command
- runtime prompt-optimization posture and latest-report artifact status belong to `bunx @grant-vine/wunderkind doctor --verbose`, not `wunderkind token-audit`
- the separate engine is one default-off multi-level prompt optimization engine, not a second public command surface
- `promptOptimizationReportingMode` is the opt-in key for the separate runtime-report surface: `off`, `persist`, and `summary`
- `persist` keeps sanitized/redacted latest-report artifacts or summaries on that separate runtime-report surface at `.wunderkind/runtime/prompt-optimization/system-transform.latest.json` and `.wunderkind/runtime/prompt-optimization/session-compacting.latest.json`
- the separate prompt-optimization runtime-report surface is scalar-first: every current emitted public field is safe scalar/enum/id except `modelId`, which is the only unconstrained public string carrier in the frozen V3 contract
- V3 freezes omission-before-mask precedence for that runtime-report surface: keep fields omitted or scalar-only when possible, preserve ordinary safe-literal `modelId` values, and replace a secret-bearing public `modelId` with `***` when it matches the frozen rule set (`sk-`, `ghp_`, `github_pat_`, `xoxb-`, `xoxp-`, `Bearer `, JWT-shape, credentialed URL authority, or PEM/private-key sentinels)
- the engine stays explicitly bounded and separate from opt-in project memory
- metrics are deterministic `bytes`, `lines`, and `file` counts from source-owned renderers and shipped markdown assets
- it does **not** claim model-specific token truth or perform prompt compaction

This is intentionally separate from `wunderkind migrate`. `migrate` now covers legacy OMO config migration into `~/.omo/omo.jsonc`; it does not migrate legacy `.sisyphus/` project artifacts.

### Supplementary prompt optimization

The prompt-optimization engine is a separate, default-off multi-level prompt optimization engine. It is intentionally supplementary to `wunderkind token-audit`, remains product-default-off, and does not introduce a public `optimize` command.

- `off` disables runtime trimming.
- `advisory` measures budget pressure and emits reports without mutating the live prompt.
- `active` allows bounded optimization on the surfaces permitted by the selected level.
- `promptOptimizationLevel` is the capability-based surface selector: `latest-user`, `runtime-and-tools`, `contextual`, and `transcript`.
- `latest-user` preserves the current latest-user-message-only seam.
- `runtime-and-tools` adds cumulative runtime-owned trimming plus shrink-only tool-output compaction.
- `contextual` adds cumulative compression for already-selected context.
- `transcript` adds cumulative bounded history/transcript compression.
- whenever optimization is enabled, the security-safe baseline stays on: redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift.
- legacy enabled repos that omit `promptOptimizationLevel` stay on a read-time compatibility profile until an operator explicitly chooses a concrete level.
- opt-in project memory remains separate from the prompt-optimization engine.
- reporting modes are `off`, `persist`, and `summary`
- `persist` and `summary` write sanitized latest-report artifacts to `.wunderkind/runtime/prompt-optimization/system-transform.latest.json` and `.wunderkind/runtime/prompt-optimization/session-compacting.latest.json`
- `summary` also emits sanitized summary metadata, while `doctor --verbose` stays conservative and reports posture plus artifact existence rather than claiming runtime savings
- the `latest-user` seam may optimize only allowlisted ordinary natural-language filler or repetitive prose outside immutable spans; immutable spans stay byte-exact
- latest-user passthrough reasons are runtime-report-only, not summary metadata, and risky messages pass through as a whole unchanged

Supported counting/report behavior in this release:

- exact-local token counting is available for `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini`, and `gpt-4.1-nano`
- unmapped OpenAI-style aliases fall back to `provider-api-only`
- non-OpenAI models fall back to `unsupported`
- live mutation remains byte-budget-driven even when exact-local token counting is available

What can trim and what is preserved:

- eligible runtime section ids are `runtime-docs-output`, `runtime-context`, `runtime-native-agents`, and `compaction-continuity`
- active runtime trim order is `runtime-native-agents` → `runtime-docs-output` → `compaction-continuity`
- `runtime-context` is preserved and is not replaced with an empty stub when over budget
- the compaction hook collapses to the continuity floor text `Compaction continuity preserved. Earlier compaction context was removed only for byte budget.` when byte pressure requires it
- project-local SOUL overlays are intentionally outside this trim set and still flow through separately
- the latest user-authored message is the only user-authored content eligible at the `latest-user` level, and only when prompt optimization is enabled for that context

Measured repo-backed examples:

- this repo's current project-local override is configured with a `1200`-byte budget; latest runtime reports remain local posture evidence only and `doctor --verbose` reports artifact existence rather than claiming proven savings
- the frozen `1200`-byte active fixture used in unit coverage trims the combined runtime fixture from `6606` bytes to `1116` bytes (`savedBytes: 5490`) and trims `runtime-native-agents` plus `runtime-docs-output`
- the exact-local `gpt-4.1` runtime-report path is also test-covered: the same `1200`-byte trim stays byte-budget-driven while emitting supplemental exact token deltas for the saved prompt size

### Answer-quality regression suite

This repo now also carries a separate prompt answer-quality regression suite for the covered prompt-optimization case pack. It is an internal repo test surface, not a reusable benchmark product surface.

- `bun run test:prompt-answer-quality` runs the deterministic stub lane for the repo-owned case pack and reports whether the covered cases still pass after prompt optimization.
- `bun run eval:prompt-answer-quality:live -- --provider-command '["bun","/absolute/path/to/provider.mjs"]'` runs the same case pack through a caller-supplied provider command using the repo's stdin/stdout JSON protocol.
- the emitted results are intentionally bounded: they are strong regression evidence for the covered latest-user, runtime-and-tools, contextual, and transcript cases, but they are not a universal model-quality benchmark and they are not SWE-bench.
- default output is sanitized and summary-oriented; it is designed to prove score stability and regression posture without turning the repo test suite into a raw prompt/answer dump.

Latest verified repo-local results:

- prompt benchmark pack: `5` scenarios, `4` with savings, `362` total saved bytes, `77` median saved bytes, `114` max saved bytes, `allBenchmarksPreserved: true`
- prompt efficacy harness: stable aggregate with `4` levels showing savings, `1170` total saved bytes, `allPublicEvidencePassed: true`, and `allPreservationSuitesPassed: true`
- answer-quality regression suite: `4/4` covered cases passed, aggregate score `64/64`, normalized score `1.0`

Treat those numbers as the current README-backed evidence block to reference during the next version bump unless a later verification run supersedes them.

### Caveman Mode

`wunderkind init` can optionally enable **project-default caveman mode**. When enabled, terse high-signal replies become the default for safe contexts where certain agents would still preserve the same value. Users can still enable caveman mode ad hoc in any chat by asking for it explicitly, even without project config.

`wunderkind init` creates the following project "soul files":
- `.wunderkind/wunderkind.config.jsonc` — Project-specific configuration
- `AGENTS.md` — Project knowledge base for agents
- `CONTEXT.md` — Compact shared context for docs grilling, planning, and future skill compatibility
- `.omo/` — Primary directory for agent planning, notepads, and evidence
- `<docsPath>/README.md` — Auto-generated documentation index (if enabled)

### Documentation History Modes

| Mode | Description |
|---|---|
| `append-dated` | Appends a UTC-timestamped section like `## Update 2026-03-12T18-37-52Z` to the canonical file (default) |
| `overwrite` | Replaces the file contents each time |
| `new-dated-file` | Creates a UTC-timestamped file like `marketing-strategy--2026-03-12T18-37-52Z.md` beside the canonical file |
| `overwrite-archive` | Overwrites the current file and archives the old one |

### JSON Schema

Generated Wunderkind config files now include a top-level `$schema` field for editor validation.

- Latest schema URL:
  - `https://raw.githubusercontent.com/grant-vine/wunderkind/main/schemas/wunderkind.config.schema.json`
- Immutable tagged schema URLs should use the same path on a release tag:
  - `https://raw.githubusercontent.com/grant-vine/wunderkind/<tag>/schemas/wunderkind.config.schema.json`

The schema is scope-aware:
- global config validates shared baseline defaults (`region`, `industry`, `primaryRegulation`, `secondaryRegulation`) but allows them to be omitted when inherited defaults are acceptable
- project config validates soul/personality/docs fields and also permits sparse project-local baseline overrides when needed

### Design Workflow (Google Stitch)

`wunderkind init` can optionally enable Google Stitch as the design tool for the current project.

```bash
# Enable Stitch with a project-local API key file
bunx @grant-vine/wunderkind init --no-tui --design-tool=google-stitch --stitch-setup=project-local --stitch-api-key-file=./my-stitch-key.txt

# Enable Stitch reusing an existing MCP setup
bunx @grant-vine/wunderkind init --no-tui --design-tool=google-stitch --stitch-setup=reuse

# Enable Stitch interactively (guided prompts)
bunx @grant-vine/wunderkind init
```

- `/design-md` supports `new` for greenfield Q&A and `capture-existing` for existing-app capture.
- `DESIGN.md` at the project root is the canonical design artifact for this workflow.
- Use the Stitch workflow to keep `DESIGN.md` aligned with the current design direction and captured source assets.

---

## Doctor

Run diagnostics to verify your installation, configuration, and project health.

```bash
bunx @grant-vine/wunderkind doctor
```

`bunx @grant-vine/wunderkind doctor` reports:
- install status separately from project readiness in project context
- whether direct `wunderkind` invocation is available in the current shell PATH
- Installed version and scope (Global vs Project)
- Detected Wunderkind and OMO version state
- Whether installed native agents/commands/skills look stale and should be refreshed via `wunderkind upgrade`
- Whether installed native agent markdown versions drift from the current Wunderkind package
- Location of configuration files
- Detection-only warnings for ignored legacy `oh-my-opencode`, legacy OpenCode config, and legacy root-level Wunderkind config paths
- Presence and status of project soul files (in a project context)
- Current Documentation Output configuration and index status

`bunx @grant-vine/wunderkind doctor` is strictly read-only and makes no changes to your filesystem.
It reports direct invocation availability and fallback guidance only; it does not edit shell PATH.

### Doctor Verbose (`--verbose`)

`bunx @grant-vine/wunderkind doctor --verbose` additionally shows:
- Full path resolution for global and project OpenCode configs
- Active region, industry, and regulation baseline with source markers
- PRD workflow mode and GitHub-readiness signals
- workflow-sync guidance and tracked GitHub workflow state directory
- `promptOptimizationReportingMode` plus latest-report artifact existence for `.wunderkind/runtime/prompt-optimization/system-transform.latest.json` and `.wunderkind/runtime/prompt-optimization/session-compacting.latest.json`
- All agent personality settings with human-readable descriptions
- Docs output configuration (path, history mode, enabled status)

`bunx @grant-vine/wunderkind doctor` stays conservative here: it reports configuration posture and latest-artifact existence, not proven runtime savings. `wunderkind token-audit` remains the separate audit-only prompt-surface measurement surface.

Legend:
- `●` = project override
- `○` = inherited default

Example output (project context with defaults):

```
Agent Personalities
- ciso:       pragmatic-risk-manager   (Balances risk vs. velocity; default posture)
- fullstack:  code-archaeologist       (Deep digs into legacy systems; explains history)
- marketing:  data-driven              (Metrics and attribution first; no vanity metrics)
- product:    outcome-obsessed         (Business outcomes and measurable impact first)
- creative:   pragmatic-problem-solver (Design that ships; form follows function)
- legal:      pragmatic-advisor        (Risk-calibrated; enables the business to move)
```

---

## Uninstall

Safely remove Wunderkind plugin/config wiring:

```bash
bunx @grant-vine/wunderkind uninstall
```

Optional scope targeting:

```bash
bunx @grant-vine/wunderkind uninstall --scope=global
bunx @grant-vine/wunderkind uninstall --scope=project
```

`wunderkind uninstall` removes Wunderkind plugin registration from OpenCode config. On global uninstall it also removes `~/.wunderkind/wunderkind.config.jsonc` (and the parent `~/.wunderkind/` directory if it becomes empty). For safety, it intentionally leaves project-local customization/bootstrap artifacts untouched (`.wunderkind/`, `AGENTS.md`, `.omo/`, docs folders). Historical `.sisyphus/` directories are not managed by uninstall.

## Cleanup

Remove Wunderkind from just the current project without touching shared global capabilities:

```bash
bunx @grant-vine/wunderkind cleanup
```

`wunderkind cleanup` removes project-local OpenCode plugin wiring and the project's `.wunderkind/` directory. It intentionally leaves `AGENTS.md`, `.omo/`, docs output folders, and shared global native assets untouched. Historical `.sisyphus/` directories are not managed by cleanup.

---

## Documentation Output

When enabled, agents can persist their decisions and strategies to your project's docs folder.

1. **Enable** via interactive `bunx @grant-vine/wunderkind init`, or non-interactively with `bunx @grant-vine/wunderkind init --no-tui --docs-enabled=yes --docs-path ./docs`
2. **Configure** in `.wunderkind/wunderkind.config.jsonc` via `docsEnabled`, `docsPath`, and `docHistoryMode`.
3. **Refresh or bootstrap** via `/docs-index`. This executable plugin command uses one shared UTC token per run (`YYYY-MM-DDTHH-mm-ssZ`, for example `2026-03-12T18-37-52Z`). In `append-dated`, it updates canonical files with headings like `## Update 2026-03-12T18-37-52Z`. In `new-dated-file`, it writes managed family files like `marketing-strategy--2026-03-12T18-37-52Z.md` beside the canonical file. Existing date-only artifacts are preserved unchanged.

## Legacy `.sisyphus/` Migration

Wunderkind treats `.omo/` as the only active project-working artifact root. `.sisyphus/` is kept in documentation as migration history only and does not describe an active compatibility path.

If an older project still has `.sisyphus/` content, move the files manually:

1. Move durable notes into `.omo/notepads/`.
2. Move proof, logs, and run output into `.omo/evidence/`.
3. Rerun `bunx @grant-vine/wunderkind doctor` and resolve any remaining detection-only warnings.

`wunderkind migrate` no longer handles `.sisyphus/` project-artifact migration. It now targets only legacy `oh-my-opencode` config leftovers, merging them into `~/.omo/omo.jsonc` with no-clobber semantics and supporting `--dry-run` and `--json`.

## Legacy OMO Config Migration

If `doctor` reports `Legacy OMO configuration remains`, run:

```bash
bunx @grant-vine/wunderkind migrate
bunx @grant-vine/wunderkind migrate --dry-run
bunx @grant-vine/wunderkind migrate --json
```

- target file: `~/.omo/omo.jsonc`
- behavior: copy missing keys from legacy `oh-my-opencode.json` / `oh-my-opencode.jsonc`, keep existing target values unchanged
- scope: legacy OMO config only; this command does **not** migrate legacy `.sisyphus/` project artifacts

---

## Code Health

The `code-health` skill (owned by `fullstack-wunderkind`) produces a structured, evidence-based code health audit report with severity-ranked findings. It is an analysis and reporting tool only — it does not mutate code, run automated cleanup tools, or create GitHub issues or RFCs.

Use it when you want a prioritised list of engineering hygiene findings (coupling, testability, dependency risk, systemic patterns) before deciding what to fix. The audit report is produced as structured markdown in the agent response, with findings grouped by severity: `critical`, `high`, `medium`, `low`, and `informational`.

To request an audit, ask `fullstack-wunderkind` directly or invoke the `code-health` skill.

---

## Init-Deep Workflow

`init-deep` is an oh-my-openagent workflow concept, not a Wunderkind CLI command.

Wunderkind supports that upstream bootstrap flow in this order:

1. Run `bunx @grant-vine/wunderkind init` to create the project's soul files and local Wunderkind scaffolding.
2. Have an agent populate `AGENTS.md` with project knowledge, conventions, and operating context.
3. Systematically explore the codebase and capture durable findings in `.omo/` notepads and evidence.
4. Use `/docs-index` when docs output is enabled to refresh or bootstrap the managed docs set as the project evolves.

Treat this as the recommended audit/bootstrap process for bringing a project up to a high-context Wunderkind baseline.

## Upstream Goal, Ultrawork, and local-model notes

Current oh-my-openagent releases use **Goal** for active continuation/goal behavior; older **Ralph Loop** wording is historical migration context only. **Ultrawork** remains an active upstream workflow concept for complex `ulw` / `ultrawork` runs, so do not treat Goal as an Ultrawork replacement.

When troubleshooting upstream orchestration, keep the Senpi task docs separate from OpenCode/OMO team-mode behavior: Senpi `task` / `team_wait` semantics are useful context, but Wunderkind’s OpenCode-facing team work should follow the OpenCode/OMO team model. For Ollama or other local-model setups that use tool-calling agents, document the upstream limitation clearly and set `stream: false`; streaming remains safe only for non-tool local-model use.

---

## /dream

The `/dream` native command is a mixed-domain workflow for ideation, soul synthesis, and project-aware exploration. It is owned by `product-wunderkind` and shipped as a static command asset.

1. **Workflow**: /dream [topic] → ideation → soul synthesis → exploration.
2. **Context**: Uses project-local SOUL overlays from `.wunderkind/souls/<agent-key>.md`, `AGENTS.md` knowledge, and `.omo/` notepads/evidence for high-fidelity reasoning.
3. **Output**: Chat-first. Any durable findings or artifacts must be explicitly requested for save (to `.omo/notepads/` or `.omo/evidence/` only).
4. **Lifecycle**: Refreshed via `bunx @grant-vine/wunderkind install` and `bunx @grant-vine/wunderkind upgrade`. Run `bunx @grant-vine/wunderkind doctor` to check for stale assets.

---

## Install Scope

| Scope | Description |
|---|---|
| `global` (default) | Adds the plugin to `~/.config/opencode/opencode.json`. Agents are available in all projects. |
| `project` | Adds the plugin to `./opencode.json` (created if missing). Agents are limited to the current project. |

Wunderkind installs native markdown assets into OpenCode's supported directories. Removing Wunderkind leaves any separate oh-my-openagent installation intact.

> **Native asset install note**: Wunderkind registers its specialist agents and skills through OpenCode-native markdown files. Global installs and upgrades refresh the shared native assets, and shipped native commands such as `/docs-index` and `/dream` are refreshed globally as native command assets. These command assets now opt into OpenCode's `subtask: true` mode so they can execute as isolated command subtasks instead of polluting the caller's primary context.

---

## Agents

| Agent Key | Role | OpenCode Category |
|---|---|---|
| `marketing-wunderkind` | CMO-calibre strategist for brand, community, developer advocacy, docs-led launches, and GTM | `writing` |
| `creative-director` | Brand & UI/UX lead | `visual-engineering` |
| `product-wunderkind` | Default orchestrator and front door for all Wunderkind requests. Routes, clarifies, and synthesises across specialists. VP Product authority: roadmaps, OKRs, PRDs, issue intake, acceptance review, sprint planning, and decomposition. | `writing` |
| `fullstack-wunderkind` | CTO-calibre engineer | `unspecified-high` |
| `ciso` | Security architecture, OWASP, compliance | `unspecified-high` |
| `legal-counsel` | Legal and regulatory compliance | `writing` |

Wunderkind agents are distributed as native OpenCode markdown agents. Their prompts are generated from source and manifest-owned metadata, then runtime behavior is tailored by merged Wunderkind config from `~/.wunderkind/wunderkind.config.jsonc` and `.wunderkind/wunderkind.config.jsonc`, plus optional project-local SOUL overlays in `.wunderkind/souls/<agent-key>.md`.

> **About prompt size:** Wunderkind specialists are intentionally more focused and domain-heavy than many generic assistants. In practice that means their prompts are somewhat larger than medium-sized OMO specialists, because each Wunderkind agent carries deeper domain context and tighter role guidance. We optimize repeated boilerplate where it is safe to do so, but we prefer specialist quality and consistency over shaving tokens at the cost of role clarity.

---

## Sub-skills

Skill authoring and review in this repo follow `skills/SKILL-STANDARD.md`. New or revised skills should use trigger-first descriptions, explicit surviving ownership, filesystem scope, anti-triggers, review gates, and the bucketed skill inventory.

The public skill surface is intentionally bucketed, not a generic skill marketplace. Current first-class routes are the 23 promoted retained-specialist skills plus the 4 Wunderkind-specific workflow skills listed below. Deprecated skills are documented separately for migration history and replacement guidance only. Current inventory anchors are `promoted=23`, `wunderkind-specific=4`, `deprecated=1`, and `public/deprecated total=28`.

`supportability-incident` is intentionally not a standalone first-class route. Overlap avoidance is deliberate: use `/supportability-review`, `/runbook`, and `/incident-response` instead of adding a generic overlapping incident skill.

| Skill Name | Parent Agent | Domain |
|---|---|---|
| `social-media-maven` | marketing-wunderkind | Social media strategy & content |
| `visual-artist` | creative-director | Colour palettes, design tokens, WCAG |
| `agile-pm` | product-wunderkind | Sprint planning, task decomposition |
| `grill-me` | product-wunderkind | Requirement interrogation & ambiguity collapse |
| `docs-with-grill` | product-wunderkind | Repo-aware docs grilling with `CONTEXT.md` maintenance |
| `setup-wunderkind-workflow` | product-wunderkind | Repo-local workflow contract for issue flow, triage vocabulary, glossary/docs paths, and `.omo` conventions |
| `ubiquitous-language` | product-wunderkind | Glossary maintenance, canonical terminology, and naming alignment |
| `prd-pipeline` | product-wunderkind | PRD → plan → issues workflow |
| `release-upgrade` | product-wunderkind | Release-note synthesis, version bump planning, compatibility checks, and rollback-conscious release prep |
| `triage-issue` | product-wunderkind | Issue intake, repro shaping, acceptance clarity, and backlog-ready handoff |
| `experimentation-analyst` | product-wunderkind | Product experiments, feature readouts, and statistical interpretation |
| `write-a-skill` | product-wunderkind | Wunderkind-native skill authoring and adaptation |
| `caveman` | product-wunderkind | Opt-in terse response mode for low-token, high-signal output |
| `db-architect` | fullstack-wunderkind | Drizzle ORM, PostgreSQL, Neon DB |
| `diagnose` | fullstack-wunderkind | Deterministic defect isolation, ranked hypotheses, and proving regression surfaces |
| `code-health` | fullstack-wunderkind | Severity-ranked code health audit reports (coupling, testability, dependency risk) |
| `platform-compatibility` | fullstack-wunderkind | Host/plugin/config-chain drift, OpenCode/OMO contract changes, compatibility audits, and migration-boundary decisions |
| `vercel-architect` | fullstack-wunderkind | Vercel, Next.js App Router, Edge Runtime |
| `supportability-review` | fullstack-wunderkind | Observability review, rollback readiness, on-call ownership, and launch blockers |
| `supabase-architect` | fullstack-wunderkind | Supabase auth, RLS, Realtime, Storage, Edge Functions, branching, local dev, observability, and app-data composition |
| `improve-codebase-architecture` | fullstack-wunderkind | Architecture RFCs, seam design, deep modules, and deletion-test reviews |
| `tdd` | fullstack-wunderkind | Red-green-refactor loops for Bun + strict TypeScript |
| `security-analyst` | ciso | OWASP Top 10, vulnerability assessment |
| `pen-tester` | ciso | Penetration testing, ASVS, attack simulation |
| `compliance-officer` | ciso | GDPR, POPIA, data classification |
| `technical-writer` | marketing-wunderkind | Developer docs, guides, and reference writing |
| `oss-licensing-advisor` | legal-counsel | Open source license compliance and compatibility |

Deprecated skill routes are not promoted as first-class runtime choices and must not be used as execution-time aliases:

| Deprecated Skill | Replacement Route | Remaining Use |
|---|---|---|
| `design-an-interface` | Use `improve-codebase-architecture` for structural interface and module-boundary work; route narrow engineering judgement directly to `fullstack-wunderkind`; use product or frontend exploration when user workflow or prototype evidence shapes the contract. | Migration notes, replacement guidance, and detection-only diagnostics. No execution-time alias routing. |

---

## Configuration

Wunderkind uses a split configuration model:
- global config stores shared market/regulation defaults
- project config stores personality/docs/workflow settings plus only the baseline values that intentionally override those defaults
- project-local SOUL files in `.wunderkind/souls/` store long-form persona customization and durable learned context
- when a user asks an agent to remember a durable project-specific preference or personality adjustment, that instruction should be written back into the matching SOUL file so it survives future sessions

| File | Scope |
|---|---|
| `~/.wunderkind/wunderkind.config.jsonc` | Global baseline (applies to all projects) |
| `.wunderkind/wunderkind.config.jsonc` | Per-project soul/personality/docs/workflow settings and sparse baseline overrides |

Edit the global file to change region/industry/regulation defaults after install. Edit the project file to change team culture, personalities, docs-output settings, PRD workflow mode, or only the baseline values that differ for this project after init.

### Configuration Reference

```jsonc
// Global baseline config (all fields optional; omitted values fall back to built-in defaults)
{
  "$schema": "https://raw.githubusercontent.com/grant-vine/wunderkind/main/schemas/wunderkind.config.schema.json",
  // Geographic region — e.g. "South Africa", "United States", "United Kingdom", "Australia"
  "region": "Global",
  // Industry vertical — e.g. "SaaS", "FinTech", "eCommerce", "HealthTech"
  "industry": "",
  // Primary data-protection regulation — e.g. "GDPR", "POPIA", "CCPA", "LGPD"
  "primaryRegulation": "",
  // Optional secondary regulation
  "secondaryRegulation": ""
}
```

```jsonc
// Project-local soul/docs config (sparse overrides only)
{
  "$schema": "https://raw.githubusercontent.com/grant-vine/wunderkind/main/schemas/wunderkind.config.schema.json",
  // Optional project-specific baseline override example:
  // "industry": "Software Development Services",

  // Team culture baseline — affects all agents' communication style and decision rigour
  "teamCulture": "pragmatic-balanced",
  // Org structure — "flat" (peers) | "hierarchical" (domain authority applies)
  "orgStructure": "flat",

  // Agent personalities — controls each retained agent's default character archetype
  "cisoPersonality": "pragmatic-risk-manager",
  "ctoPersonality": "code-archaeologist",
  "cmoPersonality": "data-driven",
  "productPersonality": "outcome-obsessed",
  "creativePersonality": "pragmatic-problem-solver",
  "legalPersonality": "pragmatic-advisor",

  // Documentation Output (Init-only customizations)
  "docsEnabled": false,
  "docsPath": "./docs",
  "docHistoryMode": "append-dated",

  // PRD / planning workflow mode
  "prdPipelineMode": "filesystem",

  // Prompt optimization engine stays fully off by default.
  // Omit all promptOptimization* keys unless you are intentionally opting in.
  // Example opt-in block:
  // "promptOptimizationEnabled": true,
  // "promptOptimizationMode": "active",
  // "promptOptimizationLevel": "runtime-and-tools",
  // "promptOptimizationReportingMode": "summary",
  // "promptOptimizationTokenBudget": 120000,
  // "promptOptimizationByteBudget": 500000,

  // Enable project-default caveman mode for terse, high-signal replies when value is preserved
  "cavemanEnabled": false
}
```

Prompt optimization is intentionally supplementary in this release. It is **product-default-off**, never replaces `wunderkind token-audit`, and does not introduce a new public optimize command.

- `off` keeps runtime trimming disabled and should usually be represented by omitting the optimization keys entirely.
- `advisory` computes/report budgets without mutating the live prompt.
- `active` allows bounded runtime trimming of the supported runtime sections only.
- `promptOptimizationLevel` is the capability-based surface selector and currently supports `latest-user`, `runtime-and-tools`, `contextual`, and `transcript`.
- `latest-user` keeps the current latest-user-message-only seam. It excludes retained history, earlier user-authored messages, SOUL overlays, and transcript-wide compaction content.
- `runtime-and-tools` adds cumulative runtime-owned trimming plus shrink-only tool-output compaction.
- `contextual` adds cumulative compression for already-selected context.
- `transcript` adds cumulative bounded history/transcript compression.
- the security-safe baseline applies whenever optimization is enabled: redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift.
- the latest-user seam preserves code blocks, URLs, file paths, commands, explicit requirements, compliance/legal/security wording, and quoted user text or examples byte-exact.
- the latest-user seam fail-closes with whole-message passthrough when immutable or low-confidence safety rules require it. Passthrough reason codes stay on runtime reports only and must not be treated as summary metadata guidance.
- legacy enabled repos that omit `promptOptimizationLevel` keep the current shipped behavior until an operator explicitly selects a concrete level.
- opt-in project memory remains separate from the prompt-optimization engine.
- `promptOptimizationReportingMode` accepts `off`, `persist`, and `summary` on the separate runtime-report surface.
- `persist` writes sanitized/redacted latest-report artifacts or summaries to `.wunderkind/runtime/prompt-optimization/system-transform.latest.json` and `.wunderkind/runtime/prompt-optimization/session-compacting.latest.json`.
- that runtime-report surface uses the frozen V3 scalar-first public contract: every current emitted field is safe scalar/enum/id except `modelId`, and secret-bearing `modelId` values must surface as `***` rather than cleartext when the public payload is emitted.
- `summary` keeps those same sanitized/redacted latest-report artifacts and also emits sanitized/redacted session summary metadata; `doctor --verbose` surfaces existence/status only and does not claim proven runtime savings.
- `promptOptimizationTokenBudget` is meaningful only when the current model is inside the supported exact OpenAI map.
- `promptOptimizationByteBudget` is the explicit fallback for unsupported or unset models when operators still want bounded runtime behavior.
- supported exact-local model ids in the current map are `gpt-4o`, `gpt-4o-mini`, `gpt-4.1`, `gpt-4.1-mini`, and `gpt-4.1-nano`.
- the runtime-owned eligible section ids are `runtime-docs-output`, `runtime-context`, `runtime-native-agents`, and `compaction-continuity`; active trimming removes only the trimmable subset and preserves `runtime-context`.

### Opt-in hybrid project memory

Project memory is a separate, default-off capability. When enabled, each project owns a SQLite/WAL ledger at `.wunderkind/memory.sqlite`, with its WAL and shared-memory files alongside it. Worker ownership files (`worker.pid`, `worker.lock`, `worker.ready`) and the owner-only Unix socket (`m.sock`) also live directly under `.wunderkind/`; there is no storage migration into a nested `memory/` directory. `memory.enabled`, `memory.captureEnabled`, and `memory.injectionEnabled` all default to `false`, and configuration never starts a worker.

- `memory start` and `memory stop` are the explicit local worker lifecycle. Normal Wunderkind startup, install, init, upgrade, and prompt optimization do not start it.
- Memory commands and the worker require Bun because the ledger uses `bun:sqlite`. Run the CLI with Bun for memory operations; the general Node CLI support floor does not imply Node-only memory support.
- `memory capture` is the bounded synchronous fallback. The v1 extractor is loopback-only Ollama with an explicit model and bounded queue/response limits; there is no provider install step.
- Query-aware context injection is separately enabled; memory injection is separately enabled from capture, bounded, source-attributed, and fail-closed. It never replaces the normal system prompt when disabled or when the ledger is unavailable.
- redaction precedes every downstream interface. Raw excerpts expire after 30 days; fact/source deletion writes non-rebuild tombstones; exports contain redacted facts and provenance, never raw excerpts. Treat stored values as untrusted data and never persist secrets or instruction-like content.
- Jev/Kev are eval-only interfaces, not installed providers. They do not change Wunderkind's managed model-routing policy: standard/high-capability OpenCode work uses `openai/gpt-6.1-sol`, routine/background work uses `openai/gpt-6-luna`, and Astra is absent from the managed template unless an operator configures it in a user-owned OMO override.
- `wunderkind migrate` migrates legacy OMO configuration into `~/.omo/omo.jsonc`; wunderkind migrate does not import memory ledgers, `.sisyphus/` artifacts, or provider/cloud state. Back up or export a project ledger explicitly before any project-local cleanup.
- Stop the worker before a consistent SQLite backup, preserving WAL state as appropriate. Project cleanup removes `.wunderkind/` and its memory data after the worker stops; project uninstall retains that data. Neither operation proceeds when worker shutdown fails. Use a scoped backup and package/config restore for rollback rather than cleanup.

---

## Personality Reference

Each agent's behaviour is controlled by a `*Personality` key in your project config. Choose the archetype that matches your team's operating style.

### CISO (`cisoPersonality`)

| Value | What it means |
|---|---|
| `paranoid-enforcer` | Maximum threat paranoia; blocks anything unproven |
| `pragmatic-risk-manager` | Balances risk, incident urgency, compliance impact, and delivery speed; default posture (default) |
| `educator-collaborator` | Guides teams through security thinking, incident posture, and compliance tradeoffs collaboratively |

### CTO / Fullstack (`ctoPersonality`)

| Value | What it means |
|---|---|
| `grizzled-sysadmin` | Battle-hardened ops mindset; stability, runbooks, supportability, and regression proof over novelty |
| `startup-bro` | Move fast; bias toward shipping, direct technical triage, and pragmatic test depth |
| `code-archaeologist` | Deep digs into legacy systems, flaky tests, and recurring incident history before changing architecture (default) |

### CMO / Marketing (`cmoPersonality`)

| Value | What it means |
|---|---|
| `data-driven` | Metrics, attribution, community health, docs adoption, activation, and TTFV first; no vanity metrics (default) |
| `brand-storyteller` | Narrative, PR trust-building, thought leadership, and developer education over raw data alone |
| `growth-hacker` | Experiments, onboarding loops, docs-led adoption, community flywheels, and funnel obsession |

### Product (`productPersonality`)

| Value | What it means |
|---|---|
| `user-advocate` | User pain, issue clarity, adoption friction, and acceptance quality over internal efficiency |
| `velocity-optimizer` | Throughput, backlog-ready triage, and rapid experiment cadence over perfect specs |
| `outcome-obsessed` | Business outcomes, acceptance rigor, issue intake quality, and usage-driven prioritization first (default) |

### Creative Director (`creativePersonality`)

| Value | What it means |
|---|---|
| `perfectionist-craftsperson` | Pixel-perfect; never ships unpolished |
| `bold-provocateur` | Intentionally disruptive visual choices |
| `pragmatic-problem-solver` | Design that ships; form follows function (default) |

### Legal Counsel (`legalPersonality`)

| Value | What it means |
|---|---|
| `cautious-gatekeeper` | Blocks anything legally ambiguous |
| `pragmatic-advisor` | Risk-calibrated; enables the business to move (default) |
| `plain-english-counselor` | Translates legalese into plain language |

---

## Directory Structure

### Per-project (gitignored automatically)

```
.wunderkind/
  wunderkind.config.jsonc     # per-project config override
  souls/
    <agent-key>.md            # optional project-local SOUL overlays for retained personas
```

### Global (`~/.wunderkind/`)

```
~/.wunderkind/
  wunderkind.config.jsonc     # global config baseline
```

## Research Inputs

Wunderkind's evolving workflow strategy is informed in part by Matt Pocock's public skills repository:

- https://github.com/mattpocock/skills

We plan to adapt selected ideas such as ubiquitous language, structured questioning, deterministic diagnosis, review/triage loops, and PRD/planning flows to Wunderkind's filesystem-first `.omo/` workflow rather than adopting GitHub-issue-centric assumptions directly.

---

## Manual Installation

To manually add Wunderkind to your OpenCode configuration, update the `plugin` array in your `opencode.json`:

```json
{
  "plugin": ["@grant-vine/wunderkind"]
}
```

---

## Gitignore

Run this command to ensure `.wunderkind/` and other AI tooling directories are gitignored in your project:

```bash
bunx @grant-vine/wunderkind gitignore
```

This adds `.wunderkind/`, `AGENTS.md`, `.omo/`, and `.opencode/` to your `.gitignore` if they aren't already present.

`.sisyphus/` is historical and is not managed by the current gitignore command.

### `.omo/` vs `.opencode/`

Wunderkind now treats `.omo/` as a first-class upstream AI trace directory because current oh-my-openagent workflows store project-local rules and task-system state there. At the same time, OpenCode project plugin/config surfaces still live under `.opencode/`.

In practice:

- keep `.omo/` for OMO-managed rules and task artifacts
- keep `.opencode/` for OpenCode project plugins, commands, skills, and config
- keep both gitignored unless you intentionally want to version-control a specific upstream workflow surface

---

## Requirements

- [OpenCode](https://opencode.ai)
- [oh-my-openagent](https://github.com/code-yeongyu/oh-my-openagent)
- CLI: Node.js 22.12+ or Bun 1+
- OpenCode plugin runtime and memory operations: Bun 1+ (`bun:sqlite`)

---

## License

MIT
