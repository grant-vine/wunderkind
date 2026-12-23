#!/usr/bin/env node
import { Command } from "commander"
import { runCliInstaller, runCliUpgrade } from "./cli-installer.js"
import { runDoctorWithOptions } from "./doctor.js"
import { runWorkflowSync } from "./github-issues-sync.js"
import { runInit } from "./init.js"
import { runProjectArtifactMigration } from "./migrate.js"
import { runProjectCleanup } from "./cleanup.js"
import { DEFAULT_WUNDERKIND_TEAM_NAME, runTeamBootstrap } from "./team-bootstrap.js"
import { runTokenAudit } from "./token-audit.js"
import { runTuiInstaller } from "./tui-installer.js"
import { runUninstall } from "./uninstall.js"
import { getCodexGlobalInstallReadiness, installCodexWunderkind } from "./codex/install.js"
import { runCodexProjectCleanup, runCodexProjectInit } from "./codex/project-lifecycle.js"
import { upgradeCodexWunderkind } from "./codex/upgrade.js"
import { runCodexDoctor } from "./codex/doctor.js"
import { runCodexCompanionRepair } from "./codex/companion-repair.js"
import { uninstallCodexWunderkind } from "./codex/uninstall.js"
import { addAiTracesToGitignore } from "./gitignore-manager.js"
import { detectCurrentConfig } from "./config-manager/index.js"
import type { MemoryCommandAction } from "./memory-commands.js"
import {
  PROMPT_OPTIMIZATION_COUNT_STATE_DEFINITIONS,
  PROMPT_OPTIMIZATION_RUNTIME_REPORT_ARTIFACTS,
} from "./prompt-runtime-contract.js"
import type { DocHistoryMode, InstallArgs, InstallScope, TeamBootstrapScope } from "./types.js"
import { WUNDERKIND_CANONICAL_MANIFEST } from "../agents/canonical-manifest.js"

const REGULATION_LIST = "GDPR, POPIA, CCPA, LGPD, HIPAA, PIPEDA, PDPA, APPI, SOC2, ISO27001, or any custom value"
const PROMPT_OPTIMIZATION_COUNT_STATE_HELP_TEXT = PROMPT_OPTIMIZATION_COUNT_STATE_DEFINITIONS.map(
  (state) => `${state.state} (${state.label})`,
).join(", ")
const PROMPT_OPTIMIZATION_RUNTIME_REPORTING_MODE_HELP_TEXT = "off|persist|summary"
const PROMPT_OPTIMIZATION_RUNTIME_REPORT_PATHS = PROMPT_OPTIMIZATION_RUNTIME_REPORT_ARTIFACTS.map(
  (artifact) => artifact.filePath,
)

function parseYesNoOption(flagName: string, value: string): boolean {
  const normalized = value.trim().toLowerCase()
  if (normalized === "yes" || normalized === "y" || normalized === "true") return true
  if (normalized === "no" || normalized === "n" || normalized === "false") return false
  console.error(`Error: ${flagName} must be yes|no, got: "${value}"`)
  process.exit(1)
}

function parseCodexDocHistoryMode(value: string): DocHistoryMode {
  if (value === "overwrite" || value === "append-dated" || value === "new-dated-file" || value === "overwrite-archive") return value
  console.error(`Error: --doc-history-mode must be "overwrite", "append-dated", "new-dated-file", or "overwrite-archive", got: "${value}"`)
  process.exit(1)
}

function parseCodexPrdPipelineMode(value: string): "filesystem" | "github" {
  if (value === "filesystem" || value === "github") return value
  console.error(`Error: --prd-pipeline-mode must be "filesystem" or "github", got: "${value}"`)
  process.exit(1)
}

async function runCodexCommand(action: () => number | Promise<number>): Promise<void> {
  try {
    process.exit(await action())
  } catch (error) {
    if (error instanceof Error) console.error(`Error: ${error.message}`)
    else console.error(`Error: ${String(error)}`)
    process.exit(1)
  }
}

async function runMemoryCli(action: MemoryCommandAction, options: {
  readonly filePath?: string
  readonly sourceId?: string
  readonly query?: string
  readonly factId?: string
  readonly outputPath?: string
  readonly force?: boolean
}): Promise<void> {
  const { executeMemoryCommand } = await import("./memory-commands.js")
  const detected = detectCurrentConfig()
  if (detected.memoryConfigError !== undefined) {
    console.error(`Error: ${detected.memoryConfigError}`)
    process.exit(1)
  }
  const result = await executeMemoryCommand({
    action,
    projectRoot: process.cwd(),
    memory: detected.memory,
    ...(options.filePath !== undefined ? { filePath: options.filePath } : {}),
    ...(options.sourceId !== undefined ? { sourceId: options.sourceId } : {}),
    ...(options.query !== undefined ? { query: options.query } : {}),
    ...(options.factId !== undefined ? { factId: options.factId } : {}),
    ...(options.outputPath !== undefined ? { outputPath: options.outputPath } : {}),
    ...(options.force === true ? { force: true } : {}),
  })
  if (!result.ok) {
    console.error(`Error: ${result.code}`)
    process.exit(1)
  }
  console.log(JSON.stringify(result.value))
}

const program = new Command()

program
  .name("wunderkind")
  .description(
    [
      WUNDERKIND_CANONICAL_MANIFEST.package.description,
      "",
      "Adds six retained native OpenCode agents covering",
      "marketing, design, product, engineering, security, and legal — each",
      "guided by your region, industry, and data-protection defaults when configured.",
      "",
       "Also includes a default-off multi-level prompt optimization engine",
       "surfaced through config and doctor only, no public optimize command.",
       "promptOptimizationLevel is the capability-based surface selector: latest-user, runtime-and-tools, contextual, or transcript.",
       "Whenever optimization is enabled, the security-safe baseline stays on: redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift.",
       "Legacy enabled repos without a level stay on the current shipped behavior until an operator explicitly chooses one.",
       "Project memory is a separate, default-off capability: configuration never starts a worker, and capture and injection are independently enabled.",
       `Opt-in runtime reporting uses promptOptimizationReportingMode (${PROMPT_OPTIMIZATION_RUNTIME_REPORTING_MODE_HELP_TEXT}) for sanitized/redacted latest-report artifacts or summaries on the separate runtime-report surface.`,
      "Direct `wunderkind ...` is supported when the current shell already exposes it on PATH.",
      "`bunx @grant-vine/wunderkind ...` remains the safe fallback. Wunderkind does not auto-edit shell PATH.",
      "",
      "Examples:",
      "  bunx @grant-vine/wunderkind install",
      "  bunx @grant-vine/wunderkind install --no-tui",
       "  bunx @grant-vine/wunderkind install --no-tui \\",
       "    --region='South Africa' --industry=SaaS --primary-regulation=POPIA",
       "  bunx @grant-vine/wunderkind upgrade --scope=global",
       "  bunx @grant-vine/wunderkind gitignore",
    ].join("\n"),
  )
  .version(WUNDERKIND_CANONICAL_MANIFEST.package.version)
  .showHelpAfterError()

program
  .command("install")
  .description(
    [
      "Install Wunderkind into your OpenCode setup.",
      "",
      "Registers Wunderkind with OpenCode. It does not bootstrap the current repo;",
      "run `bunx @grant-vine/wunderkind init` after install when you want repo-local readiness.",
      "",
      "Runs the interactive TUI by default. Pass --no-tui for",
      "non-interactive use in CI or scripted environments.",
      "",
      "Direct `wunderkind ...` is supported when available in the current shell PATH.",
      "`bunx @grant-vine/wunderkind ...` remains the safe fallback.",
      "",
      "Upstream naming note: use oh-my-openagent for plugin entries, config basenames, and install commands.",
    ].join("\n"),
  )
  .option("--no-tui", "Run non-interactive CLI installer with optional baseline default flags")
  .option("--region <region>", "Geographic region, e.g. 'South Africa', 'United States', 'Global'")
  .option("--industry <industry>", "Industry vertical, e.g. SaaS, FinTech, eCommerce, HealthTech")
  .option(
    "--primary-regulation <regulation>",
    `Primary data-protection regulation.\n  Common values: ${REGULATION_LIST}`,
  )
  .option(
    "--secondary-regulation <regulation>",
    `Secondary regulation (optional).\n  Common values: ${REGULATION_LIST}`,
  )
  .option("--scope <scope>", "Install scope: global or project", "global")
  .addHelpText(
    "after",
    [
      "",
      "Examples:",
      "  # Interactive (default):",
      "  bunx @grant-vine/wunderkind install",
      "",
      "  # Non-interactive with inherited defaults:",
      "  bunx @grant-vine/wunderkind install --no-tui",
      "",
      "  # Non-interactive with explicit global baseline defaults:",
      "  bunx @grant-vine/wunderkind install --no-tui \\",
      "    --region='South Africa' --industry=SaaS --primary-regulation=POPIA",
      "",
      "  # EU SaaS:",
      "  bunx @grant-vine/wunderkind install --no-tui \\",
      "    --region=EU --industry=SaaS --primary-regulation=GDPR",
    ].join("\n"),
  )
  .action(async (opts: {
    tui: boolean
    scope: string
    region?: string | undefined
    industry?: string | undefined
    primaryRegulation?: string | undefined
    secondaryRegulation?: string | undefined
  }) => {
    if (opts.scope !== "global" && opts.scope !== "project") {
      console.error(`Error: --scope must be "global" or "project", got: "${opts.scope}"`)
      process.exit(1)
    }

    const args: InstallArgs = {
      tui: opts.tui,
      scope: opts.scope as InstallScope,
      region: opts.region,
      industry: opts.industry,
      primaryRegulation: opts.primaryRegulation,
      secondaryRegulation: opts.secondaryRegulation,
    }

    const exitCode = opts.tui ? await runTuiInstaller(opts.scope as InstallScope) : await runCliInstaller(args)
    process.exit(exitCode)
  })

program
  .command("upgrade")
  .description(
    [
      "Refresh Wunderkind-owned native assets without resetting project-local customizations.",
      "",
      "Refreshes native agents and skills for the selected scope, plus the global native commands.",
    ].join("\n"),
  )
  .option("--no-tui", "Reserved for future interactive upgrade support")
  .option("--scope <scope>", "Upgrade scope: global or project")
  .option("--dry-run", "Show what would be refreshed without writing files")
  .option("--refresh-config", "Rewrite Wunderkind config in canonical current format")
  .option("--caveman-enabled <yes|no>", "Set project-default caveman mode during project-scope upgrade")
  .addHelpText(
    "after",
    [
      "",
      "Example:",
      "  bunx @grant-vine/wunderkind upgrade --scope=global",
      "",
       "Current behavior:",
       "  - refreshes Wunderkind native agents and skills in the requested scope",
       "  - refreshes Wunderkind native commands globally",
       "  - preserves project-local soul/docs settings unless explicit config overrides are passed",
       "  - preserves legacy enabled repos without promptOptimizationLevel on the current shipped behavior until you explicitly choose a level",
       "  - keeps hard-cut removals in place: no .sisyphus migration, no legacy oh-my-opencode config use, no retired skill aliases",
       "  - supports --dry-run and --refresh-config for safe testing",
       "  - project upgrades can set --caveman-enabled yes|no; global upgrades keep caveman session-scoped",
    ].join("\n"),
  )
  .action((opts: { scope?: string | undefined; dryRun?: boolean | undefined; refreshConfig?: boolean | undefined; cavemanEnabled?: string | undefined }) => {
    if (opts.scope !== undefined && opts.scope !== "global" && opts.scope !== "project") {
      console.error(`Error: --scope must be \"global\" or \"project\", got: \"${opts.scope}\"`)
      process.exit(1)
    }

    const cavemanEnabled = typeof opts.cavemanEnabled === "string"
      ? parseYesNoOption("--caveman-enabled", opts.cavemanEnabled)
      : undefined

    const upgradeArgs = {
      scope: (opts.scope as InstallScope | undefined) ?? "global",
      dryRun: opts.dryRun === true,
      refreshConfig: opts.refreshConfig === true,
      ...(cavemanEnabled !== undefined ? { cavemanEnabled } : {}),
    }

    runCliUpgrade(upgradeArgs).then((exitCode) => {
      process.exit(exitCode)
    })
  })

program
  .command("gitignore")
  .description(
      [
      "Add AI tooling traces to .gitignore in the current directory.",
      "",
      "Adds entries for: .wunderkind/, AGENTS.md, .omo/, .opencode/",
      "Historical .sisyphus/ directories are not managed by this command.",
      "Skips entries that are already present. Safe to run multiple times.",
      ].join("\n"),
  )
  .addHelpText(
    "after",
    [
      "",
      "Example:",
      "  bunx @grant-vine/wunderkind gitignore",
    ].join("\n"),
  )
  .action(() => {
    const result = addAiTracesToGitignore()
    if (!result.success) {
      console.error(`Error: ${result.error}`)
      process.exit(1)
    }
    if (result.added.length > 0) {
      console.log(`Added to .gitignore:`)
      for (const entry of result.added) {
        console.log(`  + ${entry}`)
      }
    }
    if (result.alreadyPresent.length > 0) {
      console.log(`Already in .gitignore:`)
      for (const entry of result.alreadyPresent) {
        console.log(`  ✓ ${entry}`)
      }
    }
    if (result.added.length === 0 && result.alreadyPresent.length > 0) {
      console.log("Nothing to add — all AI trace entries already present.")
    }
  })

const memoryProgram = program
  .command("memory")
  .description("Manage explicitly enabled project-local memory (SQLite/WAL ledger). Configuration never starts a worker; injection is separately enabled and bounded.")

memoryProgram.command("status").description("Show opt-in state, worker status, and ledger counts without contacting a provider.").option("--format <format>", "Output format: json", "json").action((opts: { format: string }) => {
  if (opts.format !== "json") {
    console.error('Error: --format must be "json"')
    process.exit(1)
  }
  void runMemoryCli("status", {})
})
memoryProgram.command("start").description("Explicitly start the same-user local worker; no normal startup path starts it.").action(() => void runMemoryCli("start", {}))
memoryProgram.command("stop").description("Stop the project-local worker.").action(() => void runMemoryCli("stop", {}))
memoryProgram.command("capture").description("Capture through the bounded synchronous fallback and redaction boundary.").requiredOption("--file <path>").option("--source-id <id>").action((opts: { file: string; sourceId?: string }) => void runMemoryCli("capture", { filePath: opts.file, ...(opts.sourceId !== undefined ? { sourceId: opts.sourceId } : {}) }))
memoryProgram.command("recall").description("Recall bounded, query-aware facts from the local ledger.").requiredOption("--query <text>").option("--format <format>", "Output format: json", "json").action((opts: { query: string; format: string }) => {
  if (opts.format !== "json") {
    console.error('Error: --format must be "json"')
    process.exit(1)
  }
  void runMemoryCli("recall", { query: opts.query })
})
memoryProgram.command("rebuild").description("Rebuild the redacted local markdown view.").command("views").action(() => void runMemoryCli("rebuild", {}))
const forgetProgram = memoryProgram.command("forget")
forgetProgram.command("fact").requiredOption("--id <fact-id>").action((opts: { id: string }) => void runMemoryCli("forget-fact", { factId: opts.id }))
forgetProgram.command("source").requiredOption("--id <source-id>").action((opts: { id: string }) => void runMemoryCli("forget-source", { sourceId: opts.id }))
memoryProgram.command("export").description("Export redacted facts and provenance without raw excerpts.").requiredOption("--output <path>").option("--force").action((opts: { output: string; force?: boolean }) => void runMemoryCli("export", { outputPath: opts.output, force: opts.force === true }))

program
  .command("init")
  .description(
    [
      "Initialize Wunderkind in the current project folder.",
      "",
      "Bootstraps repo-local readiness after install.",
      "It does not register Wunderkind with OpenCode and does not replace `bunx @grant-vine/wunderkind install`.",
      "Bootstraps project-local config, optional retained-persona SOUL files, and project artifact lanes (.omo/, AGENTS.md, docs README).",
      "Uses .omo/ as the primary project-working directory. If legacy .sisyphus/ artifacts still exist, move any needed files into .omo/ manually.",
      "Project-local config stays sparse and only stores values that intentionally override inherited defaults.",
      "Init also configures the PRD/planning workflow mode for this project.",
      "Requires Wunderkind to already be installed via `bunx @grant-vine/wunderkind install`.",
    ].join("\n"),
  )
  .option("--no-tui", "Run non-interactive project bootstrap")
  .option("--docs-enabled <yes|no>", "Enable docs output during init")
  .option("--docs-path <path>", "Docs output path (relative to current project)")
  .option("--doc-history-mode <mode>", "Doc history mode: overwrite | append-dated | new-dated-file | overwrite-archive")
  .option("--design-tool <none|google-stitch>", "Design workflow tool (none, google-stitch)", "none")
  .option("--design-path <path>", "Path for DESIGN.md file", "./DESIGN.md")
  .option("--stitch-setup <reuse|project-local|skip>", "Stitch MCP setup mode (reuse, project-local, skip)")
  .option("--stitch-api-key-file <path>", "Path to file containing Stitch API key")
  .option("--caveman-enabled <yes|no>", "Enable project-default caveman mode during init")
  .addHelpText(
    "after",
    [
      "",
      "Example:",
      "  bunx @grant-vine/wunderkind init --no-tui --docs-enabled=yes --docs-path=./docs",
      "",
      "PRD workflow modes:",
      "  - filesystem: writes PRDs/plans/issues into .omo/",
      "  - github: expects gh plus a GitHub-backed repo; doctor reports readiness",
    ].join("\n"),
  )
  .action(async (opts: {
    tui: boolean
    docsEnabled?: string | undefined
    docsPath?: string | undefined
    docHistoryMode?: string | undefined
    designTool?: string | undefined
    designPath?: string | undefined
    stitchSetup?: string | undefined
    stitchApiKeyFile?: string | undefined
    cavemanEnabled?: string | undefined
  }) => {
    let docsEnabled: boolean | undefined
    if (typeof opts.docsEnabled === "string") {
      const normalized = opts.docsEnabled.trim().toLowerCase()
      if (normalized === "yes" || normalized === "y" || normalized === "true") {
        docsEnabled = true
      } else if (normalized === "no" || normalized === "n" || normalized === "false") {
        docsEnabled = false
      } else {
        console.error(`Error: --docs-enabled must be yes|no, got: "${opts.docsEnabled}"`)
        process.exit(1)
      }
    }

    const cavemanEnabled = typeof opts.cavemanEnabled === "string"
      ? parseYesNoOption("--caveman-enabled", opts.cavemanEnabled)
      : undefined

    if (typeof opts.designTool === "string" && opts.designTool !== "none" && opts.designTool !== "google-stitch") {
      console.error(`Error: --design-tool must be "none" or "google-stitch", got: "${opts.designTool}"`)
      process.exit(1)
    }

    if (
      typeof opts.stitchSetup === "string"
      && opts.stitchSetup !== "reuse"
      && opts.stitchSetup !== "project-local"
      && opts.stitchSetup !== "skip"
    ) {
      console.error(
        `Error: --stitch-setup must be "reuse", "project-local", or "skip", got: "${opts.stitchSetup}"`,
      )
      process.exit(1)
    }

    const initOptions: {
      noTui: boolean
      docsEnabled?: boolean
      docsPath?: string
      docHistoryMode?: DocHistoryMode
      designTool?: string
      designPath?: string
      stitchSetup?: string
      stitchApiKeyFile?: string
      cavemanEnabled?: boolean
    } = {
      noTui: !opts.tui,
    }

    if (docsEnabled !== undefined) initOptions.docsEnabled = docsEnabled
    if (opts.docsPath !== undefined) initOptions.docsPath = opts.docsPath
    if (opts.docHistoryMode !== undefined) initOptions.docHistoryMode = opts.docHistoryMode as DocHistoryMode
    if (opts.designTool !== undefined) initOptions.designTool = opts.designTool
    if (opts.designPath !== undefined) initOptions.designPath = opts.designPath
    if (opts.stitchSetup !== undefined) initOptions.stitchSetup = opts.stitchSetup
    if (opts.stitchApiKeyFile !== undefined) initOptions.stitchApiKeyFile = opts.stitchApiKeyFile
    if (cavemanEnabled !== undefined) initOptions.cavemanEnabled = cavemanEnabled

    const exitCode = await runInit(initOptions)
    process.exit(exitCode)
  })

program
  .command("team-bootstrap")
  .description(
    [
      "Create the canonical Wunderkind upstream team spec in project or user scope.",
      "",
      "This is the explicit bootstrap flow for .omo/teams state. Install, init, upgrade, cleanup, and uninstall do not create or mutate team specs automatically.",
    ].join("\n"),
  )
  .option("--scope <scope>", "Bootstrap scope: project or user", "project")
  .option("--name <name>", "Team spec name", DEFAULT_WUNDERKIND_TEAM_NAME)
  .option("--dry-run", "Show the target path and team members without writing files")
  .addHelpText(
    "after",
    [
      "",
      "Examples:",
      `  bunx @grant-vine/wunderkind team-bootstrap --scope=project --name=${DEFAULT_WUNDERKIND_TEAM_NAME}`,
      `  bunx @grant-vine/wunderkind team-bootstrap --scope=user --name=${DEFAULT_WUNDERKIND_TEAM_NAME}`,
      `  bunx @grant-vine/wunderkind team-bootstrap --scope=project --dry-run`,
      "",
      "Behavior:",
      "  - project scope writes to <project>/.omo/teams/{name}/config.json",
      "  - user scope writes to ~/.omo/teams/{name}/config.json",
      "  - writes canonical upstream-compatible member kinds only",
      '  - preserves the frozen intake opener: "What do you want to do today?"',
      "  - creates the canonical team spec consumed by /wunderkind-team when upstream team mode is enabled",
      "  - /wunderkind-team checks only oh-my-openagent.jsonc/.json and the upstream team_mode.enabled key before deciding whether to fall back",
    ].join("\n"),
  )
  .action(async (opts: { scope?: string | undefined; name?: string | undefined; dryRun?: boolean | undefined }) => {
    if (opts.scope !== undefined && opts.scope !== "project" && opts.scope !== "user") {
      console.error(`Error: --scope must be "project" or "user", got: "${opts.scope}"`)
      process.exit(1)
    }

    const exitCode = await runTeamBootstrap({
      scope: (opts.scope as TeamBootstrapScope | undefined) ?? "project",
      name: opts.name ?? DEFAULT_WUNDERKIND_TEAM_NAME,
      dryRun: opts.dryRun === true,
    })
    process.exit(exitCode)
  })

program
  .command("workflow-sync")
  .description(
    [
      "Synchronize a local .omo workflow plan into GitHub Issues.",
      "",
      "Dry-run by default. Pass --apply to create or update GitHub Issues and persist local workflow state.",
    ].join("\n"),
  )
  .option("--plan <path>", "Path to the local .omo workflow plan to synchronize")
  .option("--all", "Synchronize every direct-child .omo/plans/*.md workflow plan in lexicographic order")
  .option("--apply", "Create or update GitHub Issues and write local workflow state")
  .addHelpText(
    "after",
    [
      "",
      "Examples:",
      "  bunx @grant-vine/wunderkind workflow-sync --plan ./.omo/plans/my-plan.md",
      "  bunx @grant-vine/wunderkind workflow-sync --plan ./.omo/plans/my-plan.md --apply",
      "  bunx @grant-vine/wunderkind workflow-sync --all",
      "  bunx @grant-vine/wunderkind workflow-sync --all --apply",
      "",
      "Behavior:",
      "  - provide exactly one of --plan <path> or --all",
      "  - intended for projects using the GitHub PRD workflow mode and requires GitHub readiness",
      "  - keeps local workflow state authoritative",
      "  - stores machine-local sync state under .wunderkind/workflows/github-issues/",
      "  - refuses blind recreation when local or remote drift is detected",
    ].join("\n"),
  )
  .action(async (opts: { plan?: string | undefined; all?: boolean | undefined; apply?: boolean | undefined }) => {
    const workflowSyncOptions: { plan?: string; all?: boolean; apply: boolean } = {
      apply: opts.apply === true,
      ...(opts.plan !== undefined ? { plan: opts.plan } : {}),
      ...(opts.all === true ? { all: true } : {}),
    }

    const exitCode = await runWorkflowSync(workflowSyncOptions)
    process.exit(exitCode)
  })

program
  .command("token-audit")
  .description(
    [
      "Report deterministic prompt-surface size metrics for Wunderkind-owned assets.",
      "",
      "Read-only by design. Reports bytes, lines, and file counts from source-owned renderers and shipped markdown assets.",
    ].join("\n"),
  )
  .option("--surface <surface>", "Surface to audit: agents, commands, skills, or all", "agents")
  .option("--format <format>", "Output format: table or json", "table")
  .addHelpText(
    "after",
    [
      "",
      "Examples:",
      "  bunx @grant-vine/wunderkind token-audit",
      "  bunx @grant-vine/wunderkind token-audit --surface commands --format json",
      "",
      "Behavior:",
      "  - reads source-owned renderers and shipped markdown assets only",
      "  - does not mutate prompts, native assets, or project files",
       "  - prompt-runtime v1 is audit-only: no live prompt packing and no model-token truth claims",
       "  - runtime prompt-optimization posture and runtime-report artifact status stay on doctor --verbose",
       "  - the separate multi-level prompt optimization engine stays config-driven and separate from this audit-only report",
       "  - latest-user, runtime-and-tools, contextual, and transcript stay on that separate engine rather than token-audit",
       "  - latest-user passthrough reasons are runtime-report-only, not summary metadata guidance",
       "  - project memory is separately opt-in and does not change this audit-only surface",
       `  - supplementary prompt optimization count states stay frozen: ${PROMPT_OPTIMIZATION_COUNT_STATE_HELP_TEXT}`,
      "  - phase-1 hook-effective budget basis stays configured-bytes or budget-unavailable only",
      "  - reports deterministic bytes, lines, and file counts rather than model-specific token truth",
    ].join("\n"),
  )
  .action(async (opts: { surface?: string | undefined; format?: string | undefined }) => {
    const surface = opts.surface ?? "agents"
    const format = opts.format ?? "table"

    if (surface !== "agents" && surface !== "commands" && surface !== "skills" && surface !== "all") {
      console.error(`Error: --surface must be "agents", "commands", "skills", or "all", got: "${surface}"`)
      process.exit(1)
    }

    if (format !== "table" && format !== "json") {
      console.error(`Error: --format must be "table" or "json", got: "${format}"`)
      process.exit(1)
    }

    const exitCode = await runTokenAudit({
      surface,
      format,
    })
    process.exit(exitCode)
  })

program
  .command("migrate")
  .description(
    [
      "Migrate legacy OMO config into the unified ~/.omo/omo.jsonc chain.",
      "",
      "Migrates leftover legacy oh-my-openagent.json[c] and oh-my-opencode.json[c] files with no-clobber merge semantics.",
      "Project artifacts stay manual-only and are not touched by this command.",
    ].join("\n"),
  )
  .option("--dry-run", "Preview the migration into ~/.omo/omo.jsonc without writing files")
  .option("--json", "Print machine-readable migration output")
  .addHelpText(
    "after",
    [
      "",
      "Behavior:",
      "  bunx @grant-vine/wunderkind migrate",
      "  bunx @grant-vine/wunderkind migrate --dry-run",
      "  bunx @grant-vine/wunderkind migrate --json",
      "",
      "Use this when doctor reports 'Legacy OMO configuration remains'.",
      "It migrates only legacy OMO config into ~/.omo/omo.jsonc and never moves project artifacts.",
    ].join("\n"),
  )
  .action(async (opts: { dryRun?: boolean | undefined; json?: boolean | undefined }) => {
    const exitCode = await runProjectArtifactMigration({ dryRun: opts.dryRun === true, json: opts.json === true })
    process.exit(exitCode)
  })

program
  .command("cleanup")
  .description(
    [
      "Remove Wunderkind project-local registration and state from the current project.",
      "",
      "Removes project-local OpenCode plugin wiring and the .wunderkind/ directory.",
      "Leaves AGENTS.md, .omo/, docs output, and shared global capabilities untouched.",
    ].join("\n"),
  )
  .action(async () => {
    const exitCode = await runProjectCleanup()
    process.exit(exitCode)
  })

program
  .command("doctor")
  .description("Run read-only diagnostics for Wunderkind install and current project context.")
  .option("-v, --verbose", "Enable verbose diagnostic output")
  .addHelpText(
    "after",
    [
      "",
      "Behavior:",
      "  - distinguishes install status from project readiness in project context",
      "  - remains read-only; reports configuration posture and artifact existence only",
       "  - token-audit remains separate and audit-only",
       "  - runtime prompt-optimization posture and latest-report artifact status belong here via --verbose, not token-audit",
        "  - the multi-level prompt optimization engine stays default-off and separate from token-audit",
        "  - promptOptimizationLevel is the capability-based surface selector: latest-user, runtime-and-tools, contextual, or transcript",
        "  - legacy enabled repos without a level stay on the current shipped behavior until operators explicitly choose one",
        "  - when enabled, the security-safe baseline applies: redacted reporting, preserve/fallback enforcement, and no protected-content persistence drift",
        "  - project memory remains separately opt-in and does not change this audit-only surface",
        "  - latest-user passthrough reason visibility is runtime-report-only, not summary metadata guidance",
       `  - --verbose surfaces promptOptimizationReportingMode (${PROMPT_OPTIMIZATION_RUNTIME_REPORTING_MODE_HELP_TEXT}) for the separate runtime-report surface`,
      `  - --verbose checks sanitized/redacted latest-report artifact status for ${PROMPT_OPTIMIZATION_RUNTIME_REPORT_PATHS[0]}`,
      `    and ${PROMPT_OPTIMIZATION_RUNTIME_REPORT_PATHS[1]}`,
      "  - reports whether direct `wunderkind` invocation is available in the current shell PATH",
      "  - `bunx @grant-vine/wunderkind ...` remains the safe fallback and Wunderkind does not edit shell PATH",
      "  - latest-report artifact presence is configuration posture, not a proven runtime savings report",
    ].join("\n"),
  )
  .action(async (opts: { verbose?: boolean | undefined }) => {
    const exitCode = await runDoctorWithOptions({ verbose: opts.verbose === true })
    process.exit(exitCode)
  })

program
  .command("uninstall")
  .description(
    [
      "Safely remove Wunderkind plugin wiring from OpenCode config.",
      "",
      "Removes plugin registration and, on global uninstall, deletes Wunderkind's shared global capabilities and global config file.",
      "Optionally removes project-local Google Stitch MCP wiring when Wunderkind owns or reused the project entry.",
      "Leaves project-local customizations and bootstrap artifacts untouched.",
    ].join("\n"),
  )
  .option("--scope <scope>", "Uninstall scope: global or project")
  .option("--remove-mcp <ask|yes|no>", "Project-scope Stitch MCP removal mode: ask, yes, or no")
  .action(async (opts: { scope?: string | undefined; removeMcp?: string | undefined }) => {
    if (opts.scope !== undefined && opts.scope !== "global" && opts.scope !== "project") {
      console.error(`Error: --scope must be \"global\" or \"project\", got: \"${opts.scope}\"`)
      process.exit(1)
    }

    if (opts.removeMcp !== undefined && opts.removeMcp !== "ask" && opts.removeMcp !== "yes" && opts.removeMcp !== "no") {
      console.error(`Error: --remove-mcp must be "ask", "yes", or "no", got: "${opts.removeMcp}"`)
      process.exit(1)
    }

    const uninstallOptions: { scope?: InstallScope; removeMcp?: "ask" | "yes" | "no" } = {}
    if (opts.scope !== undefined) {
      uninstallOptions.scope = opts.scope as InstallScope
    }
    if (opts.removeMcp !== undefined) {
      uninstallOptions.removeMcp = opts.removeMcp
    }
    const exitCode = await runUninstall(uninstallOptions)
    process.exit(exitCode)
  })

const codexProgram = program
  .command("codex")
  .description(
    [
      "Manage the Wunderkind Codex edition.",
      "",
      "Requires Codex plus enabled LazyCodex (omo@sisyphuslabs >=5.0.0-beta.62 <6).",
      "The existing top-level commands continue to manage the OpenCode edition.",
    ].join("\n"),
  )
  .addHelpText(
    "after",
    [
      "",
      "Lifecycle:",
      "  1. wunderkind codex install",
      "  2. wunderkind codex init",
      "  3. start a new Codex task so custom agents and skills are loaded",
      "",
      "After upgrade, start a new Codex task before using refreshed agents or skills.",
    ].join("\n"),
  )

codexProgram
  .command("install")
  .description("Install the hash-owned Wunderkind Codex plugin, marketplace payload, and six custom agents.")
  .addHelpText("after", "\nRequires Codex on PATH and enabled LazyCodex. Start a new Codex task after success.")
  .action(() => runCodexCommand(() => {
    const result = installCodexWunderkind()
    console.log(`Installed Wunderkind Codex ${result.packageVersion} with ${result.agentPaths.length} custom agents.`)
    console.log("Start a new Codex task to load Wunderkind custom agents and skills.")
    return 0
  }))

codexProgram
  .command("upgrade")
  .description("Refresh only hash-owned Wunderkind Codex payloads and custom agents.")
  .addHelpText("after", "\nPreserves modified or unowned files. Start a new Codex task after success.")
  .action(() => runCodexCommand(() => {
    const result = upgradeCodexWunderkind()
    console.log(result.upgraded ? `Upgraded Wunderkind Codex to ${result.packageVersion}.` : `Wunderkind Codex is already current at ${result.packageVersion}.`)
    console.log("Start a new Codex task to load refreshed Wunderkind custom agents and skills.")
    return 0
  }))

codexProgram
  .command("doctor")
  .description("Run diagnostics for the Wunderkind Codex installation and optional companions.")
  .option("--json", "Print the versioned machine-readable report")
  .option("-v, --verbose", "Include sanitized installation path detail")
  .option("--apply-model-policy", "Seed absent durable Sol/Luna keys and repair trusted managed roles; preserve operator overrides")
  .addHelpText("after", "\nFor offline verification set WUNDERKIND_POLICY_ARCHIVE to the absolute path of a reviewed npm tarball matching installed LazyCodex. No automatic downloads. Live Windows repair remains on hold.")
  .option("--reset-model-policy", "Reclaim removed Wunderkind-managed keys (requires --apply-model-policy)")
  .action((opts: { json?: boolean | undefined; verbose?: boolean | undefined; applyModelPolicy?: boolean | undefined; resetModelPolicy?: boolean | undefined }) => runCodexCommand(
    () => runCodexDoctor({ json: opts.json === true, verbose: opts.verbose === true, applyModelPolicy: opts.applyModelPolicy === true, resetModelPolicy: opts.resetModelPolicy === true }),
  ))

codexProgram
  .command("repair")
  .description("Install known missing Matt Pocock supporting skills without overwriting existing files.")
  .option("--dry-run", "Preview missing supporting skills without downloading or writing files")
  .option("--json", "Print the machine-readable repair result")
  .addHelpText("after", "\nUses a pinned upstream source. Installs only missing codebase-design, grilling, or domain-modeling dependencies into the active Codex skills directory. Start a new Codex task after repair.")
  .action((opts: { dryRun?: boolean; json?: boolean }) => runCodexCommand(
    () => runCodexCompanionRepair({ dryRun: opts.dryRun === true, json: opts.json === true }),
  ))

codexProgram
  .command("uninstall")
  .description("Remove only hash-owned Wunderkind Codex agents, payloads, and registration.")
  .addHelpText("after", "\nPreserves modified agents, LazyCodex, and all optional companion assets.")
  .action(() => runCodexCommand(() => {
    const result = uninstallCodexWunderkind()
    console.log(`Removed ${result.removedAgents.length} Codex agents; preserved ${result.preservedAgents.length} modified agents.`)
    if (result.recoveryRequired === true) console.error("Recovery required: retained Wunderkind-owned artifacts remain. Restore or remove only the reported modified files, then retry uninstall.")
    return result.recoveryRequired === true ? 1 : 0
  }))

codexProgram
  .command("init")
  .description("Attach the current project to a healthy Wunderkind Codex installation.")
  .option("--docs-enabled <yes|no>", "Enable docs output during project attachment")
  .option("--docs-path <path>", "Docs output path relative to the current project")
  .option("--doc-history-mode <mode>", "Doc history mode: overwrite | append-dated | new-dated-file | overwrite-archive")
  .option("--prd-pipeline-mode <mode>", "PRD pipeline mode: filesystem | github")
  .action((opts: { docsEnabled?: string | undefined; docsPath?: string | undefined; docHistoryMode?: string | undefined; prdPipelineMode?: string | undefined }) => runCodexCommand(() => {
    const docsEnabled = opts.docsEnabled === undefined ? undefined : parseYesNoOption("--docs-enabled", opts.docsEnabled)
    const docHistoryMode = opts.docHistoryMode === undefined ? undefined : parseCodexDocHistoryMode(opts.docHistoryMode)
    const prdPipelineMode = opts.prdPipelineMode === undefined ? undefined : parseCodexPrdPipelineMode(opts.prdPipelineMode)
    return runCodexProjectInit({
      globalInstall: getCodexGlobalInstallReadiness(),
      packageVersion: WUNDERKIND_CANONICAL_MANIFEST.package.version,
      ...(docsEnabled !== undefined ? { docsEnabled } : {}),
      ...(opts.docsPath !== undefined ? { docsPath: opts.docsPath } : {}),
      ...(docHistoryMode !== undefined ? { docHistoryMode } : {}),
      ...(prdPipelineMode !== undefined ? { prdPipelineMode } : {}),
    })
  }))

codexProgram
  .command("cleanup")
  .description("Remove only hash-owned Codex project attachment files from the current project.")
  .addHelpText("after", "\nPreserves shared Wunderkind config, AGENTS.md, CONTEXT.md, .omo/, docs output, OpenCode state, and companions.")
  .action(() => runCodexCommand(() => runCodexProjectCleanup()))

if (process.argv.length <= 2) {
  program.outputHelp()
  process.exit(1)
}

program.parse()
