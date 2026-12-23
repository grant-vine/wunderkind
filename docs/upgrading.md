# Host upgrade and rollback runbook

This runbook accompanies the `0.29.0` release candidate built from published `0.28.14` at `5dce54992d1660b1c7676862db71656a9782d939`. It targets OpenCode `1.19.6` and `2.6.7` with OMO/LazyCodex `5.1.164`, keeping the public runtime floor at Node `>=22.12.0` or Bun `1+`. The current validation host is Bun `1.4.4`, with `@types/node` `26.6.12`; optional local Ollama host validation is `0.40.16`. Re-resolve versions and executable paths immediately before any consumer rollout.

<!-- wunderkind:upgrade-contract
{"candidate":"0.29.0","comparison":{"version":"0.28.14","commit":"5dce54992d1660b1c7676862db71656a9782d939"},"sourceCommit":"5dce54992d1660b1c7676862db71656a9782d939","openCode":{"plugin":"1.19.6","sdk":"1.19.6","v2Plugin":"2.6.7"},"omo":"5.1.164","codexPolicy":{"version":"5.1.164","trust":"verified-hash-bound-disposable-stage","artifactGraph":"exact-tarball-sri-and-12-role-executable-hashes","disposableStage":"80/80"},"runtime":{"node":">=22.12.0","bun":"1+","bunHost":"1.4.4","nodeTypes":"26.6.12"},"optionalHostTools":{"ollama":"0.40.16"},"typeSafeSdk":{"candidate":"0.7.0","active":"0.7.0","status":"local-fixture-verified"},"models":{"standard":"openai/gpt-6.1-sol","routine":"openai/gpt-6-luna","specialists":{"marketing-wunderkind":{"model":"openai/gpt-6.1-terra","codexModel":"gpt-6.1-terra","reasoning":"high"},"creative-director":{"model":"openai/gpt-6.1-terra","codexModel":"gpt-6.1-terra","reasoning":"high"},"product-wunderkind":{"model":"openai/gpt-6.1-sol","codexModel":"gpt-6.1-sol","reasoning":"high"},"fullstack-wunderkind":{"model":"openai/gpt-6.1-sol","codexModel":"gpt-6.1-sol","reasoning":"high"},"ciso":{"model":"openai/gpt-6.1-sol","codexModel":"gpt-6.1-sol","reasoning":"high"},"legal-counsel":{"model":"openai/gpt-6.1-sol","codexModel":"gpt-6.1-sol","reasoning":"high"}},"responsesRequiredFor":["marketing-wunderkind","creative-director"],"catalogAvailabilityIsBenchmarkProof":false},"astra":"opt-in","publicDeprecatedTotal":28,"rejectedRoutes":["supportability-incident"]}
-->

The managed model policy keeps Sol for orchestration, planning, high-complexity work and review, and Luna for routine/default/background work. OpenCode uses `openai/gpt-6.1-sol` and `openai/gpt-6-luna` for those tiers. Marketing and creative direction explicitly use GPT-6.1 Terra with high reasoning; product, architecture, security and legal explicitly use GPT-6.1 Sol with high reasoning. The Terra routes require host Responses API support. Catalog visibility alone does not prove that requests can use that route, and catalog availability is not benchmark evidence. Astra is operator opt-in only: retain and report an existing user-owned override. Memory and team mode are also opt-in and are never enabled by install, upgrade, init, or doctor.

The experimental `@typesafe-ai/sdk` 0.7.0 adapter uses a valid transport placeholder and a JavaScript response stream to avoid Bun's response-buffering failure. Local loopback scenarios pass on Bun 1.4.4 and 1.5.0. Keep the adapter disabled and out of the public runtime surface; these fixtures do not establish real model or hosted service behavior.

The separate [D3 decision-model review](d3-decision-model-review.md) is a bounded evaluation design only. It does not change the paused Kev comparison or authorize model downloads, local inference, a service start, provider wiring, or adoption.

## OpenCode and offline policy verification in 0.29.0

The default export follows the [dual-host contract](https://opencode.ai/docs/build/plugins/migrate-v1/). Use OpenCode 1.19.6 or 2.6.7 for the tested configurations. Preserve the original host and its configuration separately before trying V2. V1 and V2 share discovery locations. The installer respects existing `plugin` and `plugins` registrations. It holds ambiguous files. V2 uses the session directory for artifacts and project settings. Its prompt hook runs before admission. Automatic memory remains opt-in, with SQLite injection available under Bun.

Wunderkind no longer pulls in a host or installer dependency tree. Doctor distinguishes compatible versions from locally verified policy sources. A missing source holds repair and leaves ordinary diagnostics available. To check an existing installation, run `wunderkind codex doctor --json` and read `core.lazyCodex.version`. Never choose the latest archive on behalf of a different installed version.

| Installed LazyCodex | npm package to pack with scripts disabled |
| --- | --- |
| 5.1.70 | `oh-my-openagent@5.1.70` |
| 5.1.72 | `oh-my-openagent@5.1.72` |
| 5.1.164 | `oh-my-opencode@5.1.164` |

For example, this read-only check is for 5.1.164 on macOS. It downloads a source archive to a private directory without installing it. Use a physical absolute path with no symlinks.

```sh
source_dir="$(mktemp -d)"
archive="$(npm pack --silent --ignore-scripts --pack-destination "$source_dir" oh-my-opencode@5.1.164)"
WUNDERKIND_POLICY_ARCHIVE="$(cd "$source_dir" && pwd -P)/$archive" wunderkind codex doctor --json
```

Archive bytes must match the pinned SHA-512 digest before extraction with system `tar`. The installer graph includes twelve role hashes and eight supporting files. Both 5.1.72 and 5.1.164 passed 80 local macOS tests each. Explicit policy repair additionally requires an enabled matching host, intact provenance, unchanged receipts and no concurrent edits. Review any user-defined overrides first. Keep live Windows repair on hold until [native acceptance](windows-policy-gate.md). For upgrades, run `wunderkind upgrade --scope=global --dry-run` and check doctor before refreshing owned files. Never edit plugin caches or delete receipts to clear a hold. To roll back, select the previous package and its original host with the private pre-upgrade backup described below. Preserve files modified since backup.

OMO 5.1.70 introduced upstream session/task startup recovery, child fallback and queued-steer delivery fixes, a frontend skill that asks design work to report WCAG 2.2 AA results, and keyboard/accessibility improvements on omo.dev. These are OMO-owned changes, not Wunderkind implementation. The creative-director role can apply relevant accessibility guidance to Wunderkind work; this release does not copy upstream skills or claim OMO website fixes. See the [5.1.70 upstream release notes](https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.70).

## Resolve the installed hosts

The 0.28.11 Windows policy-path fix retained the 5.1.72 source dependency and exact artifact graph. The [current disposable gate](windows-policy-gate.md) checks 5.1.70, 5.1.72 and 5.1.164. See [Windows policy repair](windows-policy-repair.md) for the separate upstream doctor-launcher defect, telemetry opt-out and ownership-preserving recovery. Keep live Windows policy repair on hold until native acceptance passes.

### November 16 refresh

The 0.28.11 pass targets OMO/LazyCodex 5.1.72. Registry review found the other supported direct dependencies current; TypeSafe 0.7.0 stays held. Matt's upstream is unchanged at `5863806dd4e15c63174bee4e7515a4256792ecfa`. The two edited Vercel companions remain held rather than overwritten by a blanket update. See [Windows setup](windows-codex-setup.md) for environment-specific onboarding and the remote-machine prompt.

The exact OMO archive integrity is `sha512-APsLZX2BcVs8V0QmcSX8SDvBBg8jtRvnXdZ+ozDq23vK+tpwEsBk1Z0nYdXaDhnzSF9qSnUqUcOuU+dlTCmckQ==`. The policy graph's changed installer adds session-wake configuration schema and release metadata; twelve role prompts remain unchanged. The actual disposable installer, tamper, rollback and override suites pass 80/80 cases. This is macOS evidence, not native Windows proof.

OMO's 5.1.72 release adds waking offline sessions and remote delivery fixes. Those belong to the separate upstream runtime, need the documented engine/device-service versions, and can migrate the gateway store to schema 13, which older builds refuse. Do not promise rollback of that store or enable remote services as part of Wunderkind install/upgrade. Review the [5.1.72 release](https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.72) before explicitly using remote wake. Earlier recovery/frontend features described below were already present in 5.1.70.

### November 14 review notes

OMO5.1.70 also carries later skill-consistency corrections, writable architect-task guidance, trust/device-service fixes and thread delivery/alias recovery. These remain upstream capabilities; Wunderkind does not enable remote devices, change account credentials or copy their runtime into its overlay. Review [the current release](https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.70) before using those features. A writable architect task must be marked advisory-only when the request is analysis without edits.

Clack1.9.0 adds an accessible spinner mode; use `ACCESSIBLE=true` for static append-only installer progress. Commander15.1.0 retains the Node22.12 floor and fixes argument/help handling. The current source pass validates both dependencies rather than importing development-only OpenCode2.x hooks into the1.19.5 plugin. Bun1.4.4 remains current; the TypeSafe0.7 hold is unchanged, not a new successful compatibility claim.

Homebrew Node26.13.1 and Ollama0.40.16 were updated through their owner; old kegs were retained. The app-owned Codex channel stays under its own updater, which reported busy and therefore did not establish freshness. Two separately managed Vercel companion folders still differ from their lockfile tree hashes and are preserved, even though the skill manager advertises updates. A package version alone cannot authorize overwriting those differences.

The existing legacy runner unit scenario requires an archived ignored replay fixture. Local validation restored its original652,079 bytes with SHA256 `11c6896e16c99180a0bcf146bcd2239a440ac60cb5a047735b97cc21966a189b`; the source runner and fixture contract were not changed, and the corpus is not added to the package or committed. This is a known fresh-checkout testing limitation, not evidence of a resumed model benchmark. New local decision-model work should use portable synthetic protocol fixtures rather than inherit that campaign dependency.

Record absolute executable paths and versions before mutation:

```sh
command -v codex; codex --version
command -v opencode; opencode --version
command -v bun; bun --version
command -v node; node --version
codex plugin list --json
ollama --version  # only when optional local Ollama tooling is used
```

The last command is an installed-state receipt, not proof of remote freshness. If it reports a failed remote request or no owner-supported catalog comparison exists, record catalog freshness as `unknown` and hold the update. A package listing or registry version alone never proves the active cache, payload, or host process resolved the candidate.

`omo-ai@5.1.29` is a separate native `omo` binary with a Node `>=24` engine declaration. It is not a Wunderkind dependency and must not be used to raise the public Node floor. The standalone System One adapter is experimental, not exported or memory-wired, disabled by default, and has no production or published benchmark claim. Its evaluation runner is only valid with the Task 14 Python Kev render/tokenizer preflight and a literal `--token-preflight` path.

## Private pre-mutation backup

Use a private backup outside the repository. The reviewed receipt used `~/.wunderkind/backups/stack-20261010`, mode `700`, with files and manifest mode `600`; do not copy its contents into project evidence or logs. Capture exact existence, bytes, modes, SHA-256, and executable identities for:

- `~/.codex/config.toml`, `~/.codex/agents/`, and relevant Codex state/receipts
- `~/.agents/.skill-lock.json` and `~/.agents/skills/`
- `~/.config/opencode/opencode.json` or `.jsonc`
- `~/.omo/omo.jsonc`
- marketplace/plugin registration and the active payload/cache identity

Create-only means an existing backup is never overwritten or recaptured. This disposable fixture exercises the restore path without reading or writing the real home directory:

```sh
set -eu
fixture_home=$(mktemp -d "${TMPDIR:-/tmp}/wunderkind-rollback.XXXXXX")
trap 'rm -rf "$fixture_home"' EXIT
export HOME="$fixture_home/home"
backup="$HOME/.wunderkind/backups/stack-20261010"
umask 077
mkdir -p "$HOME/.config/opencode" "$HOME/.wunderkind/owned" "$HOME/.wunderkind/backups"
printf '%s\n' '{"plugins":["wunderkind"]}' > "$HOME/.config/opencode/opencode.json"
printf '%s\n' 'owned-payload-v1' > "$HOME/.wunderkind/owned/agent.md"
chmod 600 "$HOME/.config/opencode/opencode.json"
chmod 640 "$HOME/.wunderkind/owned/agent.md"
mkdir "$backup"
chmod 700 "$backup"
cp -p "$HOME/.config/opencode/opencode.json" "$backup/opencode.json"
cp -p "$HOME/.wunderkind/owned/agent.md" "$backup/agent.md"
printf '%s\n' "$(shasum -a 256 "$HOME/.config/opencode/opencode.json")" > "$backup/manifest.sha256"
printf '%s\n' "$(shasum -a 256 "$HOME/.wunderkind/owned/agent.md")" >> "$backup/manifest.sha256"
chmod 600 "$backup/manifest.sha256"
printf '%s\n' '{"plugins":[]}' > "$HOME/.config/opencode/opencode.json"
printf '%s\n' 'edited-payload' > "$HOME/.wunderkind/owned/agent.md"
cp -p "$backup/opencode.json" "$HOME/.config/opencode/opencode.json"
cp -p "$backup/agent.md" "$HOME/.wunderkind/owned/agent.md"
cmp "$backup/opencode.json" "$HOME/.config/opencode/opencode.json"
cmp "$backup/agent.md" "$HOME/.wunderkind/owned/agent.md"
test "$(shasum -a 256 "$HOME/.config/opencode/opencode.json" | awk '{print $1}')" = "$(awk 'NR == 1 {print $1}' "$backup/manifest.sha256")"
test "$(shasum -a 256 "$HOME/.wunderkind/owned/agent.md" | awk '{print $1}')" = "$(awk 'NR == 2 {print $1}' "$backup/manifest.sha256")"
test "$(stat -f '%Lp' "$backup/opencode.json")" = "$(stat -f '%Lp' "$HOME/.config/opencode/opencode.json")"
test "$(stat -f '%Lp' "$backup/agent.md")" = "$(stat -f '%Lp' "$HOME/.wunderkind/owned/agent.md")"
if mkdir "$backup" 2>/dev/null; then
  printf '%s\n' 'collision was not rejected' >&2
  exit 1
fi
printf '%s\n' 'PASS temporary-home restore: hashes, modes, and collision rejection'
```

If `mkdir` reports that the path already exists, stop and compare the immutable manifest to the same untouched baseline. A collision, missing source, source mutation, or post-mutation retry is a hold; retain the original backup. Never reveal secrets in an evidence receipt.

## Upgrade ownership and freshness

Native agents, commands, and skills are refreshed only when a trusted receipt covers the exact package, asset kind, relative path, and unchanged live hash. A current marker alone is not authorization. The lifecycle preserves edited, linked, missing, malformed, mixed, held, and ownership-unknown content; it reports the hold and returns a recovery-oriented non-zero result where mutation cannot be trusted. Deprecated routes remain excluded from discovery and installation. The `design-an-interface` directory is retired only when exact receipt ownership and byte equality prove it is Wunderkind-owned; unreceipted or edited content survives.

Codex payload changes use the same ownership boundary. An operator edit becomes user-owned; an absent or invalid receipt is unverified. Optional companions are advisory and non-owned. Do not manually edit downloaded caches, delete broad cache roots, or overwrite a user's custom config.

## Staged rollout

For a separately authorized rollout, first capture `git status --porcelain=v1 --untracked-files=all`, source identity, installed versions, and all receipts. Then use supported owner operations for OpenCode, OMO, Codex, and companion tools. Re-run `doctor --verbose` and `wunderkind codex doctor --json` after each mutation, after restart, and after a repeated upgrade. A zero exit is not a complete success claim when the report contains `HOLD`, `unknown`, `mixed`, or unverified ownership.

The original pre-write evidence did not prove an owner-supported prior-payload rollback for the OpenCode Homebrew/tap binary, Codex app catalog, app-managed Codex channel, or Bun. That historical gap remains a gap: it must not be retroclaimed as pre-write proof or as full restoration. Subsequent exact-owner evidence did prove a narrower OpenCode operation: the retained `wunderkind/task19-incident-recovery` tap and `opencode@1.18.34` keg supported rollback to OpenCode `1.18.34`, followed by supported relink to `1.18.35`; those owner artifacts remain required for the proof.

The incident library state remains held separately. Preexisting `libngtcp2 1.25.0` is currently absent because restoring it would also upgrade unrelated `pkgconf`; restore is held pending an exact owner operation that does not cross that boundary. `libnghttp3` prior ownership/version is unknown and it is also absent. The app catalog's prior payload, channel, and Node fan-out remain unknown; Bun's original pre-incident bytes remain unknown, with only the official post-baseline observation available. Treat these as `HOLD`/`unknown`, not as restored state, and do not use private backups or catalog files to manufacture rollback proof.

## Scoped rollback

If startup, cache resolution, model selection, or data behavior regresses:

1. Stop only hosts/workers started by the rollout. Stop a memory worker before any SQLite backup and preserve WAL state; do not copy only a live database file.
2. Re-check the live target bytes against the operation receipt. Restore only files whose bytes still match the recorded rollout output. On a concurrent edit, stop, preserve the edit, and write a recovery note rather than overwriting it.
3. Restore configs and owned payloads from the private hash-bound backup, then compare SHA-256 and modes independently. Restore the known-good source/package through supported host operations; do not patch catalog caches or use cleanup/uninstall as rollback shortcuts.
4. Restart the relevant host and repeat version, active-path, ownership, model-policy, and doctor checks. Report catalog/binary/app rollback as `HOLD` unless the owner-supported prior-payload operation itself succeeds.

The old beta stream (`oh-my-openagent@5.0.0-beta.*`, including `5.0.0-beta.86`) is rollback history, not the current target. The original released package `0.27.9` remains the comparison artifact; package/plugin version `0.28.5` is published through the authorized tag-triggered GitHub Actions workflow.

## Evidence contract

For every rollout or rollback attempt, retain the exact command, working directory, executable path/version, exit code, receipt/hash, and binary assertion in the current `.omo/evidence/` task lane. Keep private backup contents outside that lane. Distinguish `PASS`, `HOLD`, `unknown`, and `not_applicable`; never turn an unavailable catalog proof or a stale success string into a success claim.
