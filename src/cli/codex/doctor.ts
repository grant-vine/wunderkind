import { existsSync, lstatSync, readFileSync, realpathSync } from "node:fs"
import { join } from "node:path"
import { getCanonicalPackageVersion } from "../../agents/versioning.js"
import { CODEX_CAPABILITY_MANIFEST } from "../../codex/capability-manifest.js"
import { isCompatibleLazyCodexVersion } from "./registration.js"
import { getCodexCompanionReport, type CodexCompanionReport } from "./companions.js"
import { applyCodexModelPolicy, inspectCodexModelPolicy, type CodexModelPolicyReport } from "./model-policy.js"
import { resolveCodexPaths } from "./paths.js"
import { resolveCodexProjectMarker } from "./project-marker.js"
import { runCodex } from "./process.js"
import { readCodexInstallState, requireCanonicalCodexInstallState, sha256File, type CodexInstallState } from "./state.js"
import { withPolicyArchive } from "./policy-archive.js"
import { resolvePolicyUpstream } from "./policy-upstream.js"
import { PolicyTransactionError } from "./policy-transaction.js"

export interface CodexDoctorOptions { readonly json?: boolean; readonly verbose?: boolean; readonly applyModelPolicy?: boolean; readonly resetModelPolicy?: boolean }
export type CodexAgentHealth = "current" | "missing" | "stale-owned" | "modified-unowned"
export type CodexSkillHealth = "current" | "missing" | "modified"
export type CodexPluginHealth = "enabled" | "installed" | "missing" | "unavailable"
export type ReviewedUpstreamCompatibility = "supported" | "unverified" | "incompatible"

export interface CodexDoctorReport {
  readonly schemaVersion: 1
  readonly core: {
    readonly healthy: boolean; readonly state: "missing" | "invalid" | "present"
    readonly codex: { readonly status: CodexPluginHealth; readonly version?: string }
    readonly lazyCodex: { readonly status: CodexPluginHealth; readonly version?: string }
    readonly marketplace: { readonly status: CodexPluginHealth }
    readonly plugin: { readonly status: CodexPluginHealth; readonly version?: string }
    readonly agents: Readonly<Record<string, CodexAgentHealth>>
    readonly pluginManifest: CodexSkillHealth
    readonly skills: Readonly<Record<string, CodexSkillHealth>>
    readonly projectBootstrap: { readonly ready: boolean }
    readonly versions: { readonly loaded: string | undefined; readonly packaged: string; readonly latestKnown: string | null }
    readonly catalogOwnership: { readonly agents: "wunderkind-owned" | "mixed" | "unverified"; readonly skills: "wunderkind-owned" | "mixed" | "unverified" }
    readonly reviewedUpstreamCompatibility: ReviewedUpstreamCompatibility
    readonly policyRepairTrust: { readonly status: "verified" | "held"; readonly reason: string }
    readonly modelPolicyStatus: CodexModelPolicyReport["status"]
  }
  readonly optional: CodexCompanionReport | { readonly unavailable: true }
  readonly modelPolicy: CodexModelPolicyReport
  readonly remediation: readonly string[]
  readonly paths?: { readonly codexHome: string; readonly ownershipRoot: string }
}

function isRecord(value: unknown): value is Record<string, unknown> { return typeof value === "object" && value !== null && !Array.isArray(value) }
function regularFile(path: string): boolean { return existsSync(path) && !lstatSync(path).isSymbolicLink() && lstatSync(path).isFile() }
function parsedJson(stdout: string): unknown | undefined { try { return JSON.parse(stdout) } catch { return undefined } }
function matchesExistingPath(left: string, right: string): boolean { try { return realpathSync(left) === realpathSync(right) } catch { return false } }
function safeVersion(stdout: string): string {
  const value = stdout.trim()
  return /^[A-Za-z0-9._ -]+$/u.test(value) ? value : "reported"
}

function pluginHealth(value: unknown, pluginId: string): { readonly status: CodexPluginHealth; readonly version?: string } {
  if (!isRecord(value) || !Array.isArray(value["installed"]) || !Array.isArray(value["available"])) return { status: "unavailable" }
  const entry = value["installed"].find((candidate) => isRecord(candidate) && candidate["pluginId"] === pluginId)
  if (entry === undefined) return { status: "missing" }
  if (typeof entry["version"] !== "string" || typeof entry["installed"] !== "boolean" || typeof entry["enabled"] !== "boolean") return { status: "unavailable" }
  if (!entry["installed"]) return { status: "unavailable", version: entry["version"] }
  return entry["enabled"] ? { status: "enabled", version: entry["version"] } : { status: "installed", version: entry["version"] }
}

function latestKnownPluginVersion(value: unknown, pluginId: string): string | null {
  if (!isRecord(value) || !Array.isArray(value["available"])) return null
  const entry = value["available"].find((candidate) => isRecord(candidate) && candidate["pluginId"] === pluginId)
  return isRecord(entry) && typeof entry["version"] === "string" ? entry["version"] : null
}

function reviewedUpstreamCompatibility(version: string | undefined): ReviewedUpstreamCompatibility {
  if (version === "5.1.29" || version === "5.1.44" || version === "5.1.51" || version === "5.1.70" || version === "5.1.72" || version === "5.1.164") return "supported"
  if (version === undefined || isCompatibleLazyCodexVersion(version)) return "unverified"
  return "incompatible"
}

function policyRepairTrust(version: string | undefined, sourceRoot?: string): CodexDoctorReport["core"]["policyRepairTrust"] {
  if (version === undefined) return { status: "held", reason: "LazyCodex version is unavailable" }
  try {
    const upstream = resolvePolicyUpstream(sourceRoot)
    if (upstream.version !== version) return { status: "held", reason: "Installed LazyCodex version does not match the locally verified artifact graph" }
    return { status: "verified", reason: "Exact LazyCodex source graph verified for the installed version" }
  } catch (error) {
    if (error instanceof PolicyTransactionError) return { status: "held", reason: error.message }
    if (error instanceof SyntaxError) return { status: "held", reason: "LazyCodex artifact metadata is invalid" }
    if (error instanceof Error) return { status: "held", reason: "Could not verify LazyCodex artifact graph" }
    throw error
  }
}

function marketplaceHealth(value: unknown, expectedRoot: string): CodexPluginHealth {
  if (!isRecord(value) || !Array.isArray(value["marketplaces"])) return "unavailable"
  const entry = value["marketplaces"].find((candidate) => isRecord(candidate) && candidate["name"] === CODEX_CAPABILITY_MANIFEST.marketplace.id)
  if (entry === undefined) return "missing"
  const root = typeof entry["path"] === "string" ? entry["path"] : typeof entry["root"] === "string" ? entry["root"] : undefined
  return root !== undefined && matchesExistingPath(root, expectedRoot) ? "enabled" : "installed"
}

function readPayloadHashes(root: string, state: CodexInstallState | undefined): ReadonlyMap<string, string> {
  if (state === undefined || state.payloadManifestSha256 === undefined) return new Map()
  const version = state.packageVersion
  const manifest = join(root, "marketplace", "plugins", "wunderkind", version, "payload-manifest.json")
  if (!regularFile(manifest) || sha256File(manifest) !== state.payloadManifestSha256) return new Map()
  const parsed = parsedJson(readFileSync(manifest, "utf8"))
  if (!isRecord(parsed) || !Array.isArray(parsed["files"])) return new Map()
  const hashes = new Map<string, string>()
  for (const entry of parsed["files"]) {
    if (!isRecord(entry) || typeof entry["path"] !== "string" || typeof entry["sha256"] !== "string") return new Map()
    hashes.set(entry["path"], entry["sha256"])
  }
  return hashes
}

function inspectAgents(state: CodexInstallState | undefined, agentsDir: string): Readonly<Record<string, CodexAgentHealth>> {
  const result: Record<string, CodexAgentHealth> = {}
  for (const agent of CODEX_CAPABILITY_MANIFEST.agents) {
    const path = join(agentsDir, `${agent.id}.toml`)
    const records = state?.agents.filter((entry) => entry.name === agent.id) ?? []
    if (records.length !== 1 || records[0]?.path !== path || (existsSync(path) && lstatSync(path).isSymbolicLink())) {
      result[agent.id] = existsSync(path) ? "modified-unowned" : "missing"
      continue
    }
    const record = records[0]
    if (record === undefined || !regularFile(path)) { result[agent.id] = "missing"; continue }
    result[agent.id] = sha256File(path) === record.sha256 ? "current" : "stale-owned"
  }
  return result
}

function inspectSkills(root: string, state: CodexInstallState | undefined): Readonly<Record<string, CodexSkillHealth>> {
  const version = state?.packageVersion
  const hashes = readPayloadHashes(root, state)
  const result: Record<string, CodexSkillHealth> = {}
  for (const skill of CODEX_CAPABILITY_MANIFEST.skills) {
    const relativePath = `marketplace/plugins/wunderkind/${version ?? "missing"}/skills/${skill.id}/SKILL.md`
    const path = join(root, relativePath)
    const expected = hashes.get(relativePath)
    if (!regularFile(path)) result[skill.id] = "missing"
    else result[skill.id] = expected !== undefined && sha256File(path) === expected ? "current" : "modified"
  }
  return result
}

function inspectPluginManifest(root: string, state: CodexInstallState | undefined): CodexSkillHealth {
  const version = state?.packageVersion
  const relativePath = `marketplace/plugins/wunderkind/${version ?? "missing"}/.codex-plugin/plugin.json`
  const expected = readPayloadHashes(root, state).get(relativePath)
  const path = join(root, relativePath)
  if (!regularFile(path)) return "missing"
  return expected !== undefined && sha256File(path) === expected ? "current" : "modified"
}

function remediationFor(
  state: "missing" | "invalid" | "present",
  codex: { readonly status: CodexPluginHealth },
  lazyCodex: { readonly status: CodexPluginHealth; readonly version?: string },
  marketplace: { readonly status: CodexPluginHealth },
  plugin: { readonly status: CodexPluginHealth; readonly version?: string },
  agents: Readonly<Record<string, CodexAgentHealth>>,
  pluginManifest: CodexSkillHealth,
  skills: Readonly<Record<string, CodexSkillHealth>>,
  packageVersion: string | undefined,
  currentPackageVersion: string,
  modelPolicy: CodexModelPolicyReport,
): readonly string[] {
  if (state === "invalid") return ["Repair or restore `~/.wunderkind/codex/install-state.json`; do not overwrite existing `wunderkind-*` agents. Then run `wunderkind codex install`."]
  if (state === "missing") return ["Run `wunderkind codex install` only when no existing `wunderkind-*` agents need preservation; otherwise recover `~/.wunderkind/codex/install-state.json` first."]

  const remediation: string[] = []
  if (codex.status === "unavailable") remediation.push("Install Codex and ensure `codex` is on PATH, then rerun `wunderkind codex doctor`.")

  if (lazyCodex.status === "unavailable") remediation.push("Repair Codex plugin discovery for LazyCodex (`omo@sisyphuslabs`), then rerun `wunderkind codex doctor`.")
  else if (lazyCodex.status === "missing") remediation.push("Install LazyCodex (`omo@sisyphuslabs`) at version `>=5.0.0-beta.62 <6`, enable it in Codex, then rerun `wunderkind codex doctor`.")
  else if (lazyCodex.status === "installed") remediation.push("Enable LazyCodex (`omo@sisyphuslabs`) in Codex, then rerun `wunderkind codex doctor`.")
  else if (!isCompatibleLazyCodexVersion(lazyCodex.version)) remediation.push("Upgrade LazyCodex (`omo@sisyphuslabs`) to version `>=5.0.0-beta.62 <6`, then rerun `wunderkind codex doctor`.")

  if (packageVersion !== currentPackageVersion) remediation.push("Run `wunderkind codex upgrade` to refresh Wunderkind Codex assets to the current package version, then rerun `wunderkind codex doctor`.")

  if (plugin.status === "unavailable") remediation.push("Repair Codex plugin discovery for `wunderkind@grant-vine`, then rerun `wunderkind codex doctor`.")
  else if (plugin.status === "missing") remediation.push("Run `wunderkind codex install` to add `wunderkind@grant-vine`, then rerun `wunderkind codex doctor`.")
  else if (plugin.status === "installed") remediation.push("Enable `wunderkind@grant-vine` in Codex, then rerun `wunderkind codex doctor`.")
  else if (plugin.version !== packageVersion) remediation.push("Run `wunderkind codex install` to re-register the recorded Wunderkind plugin version, then rerun `wunderkind codex doctor`.")

  if (marketplace.status === "unavailable") remediation.push("Repair Codex marketplace discovery for `grant-vine`, then rerun `wunderkind codex doctor`.")
  else if (marketplace.status === "missing") remediation.push("Run `wunderkind codex install` to register the `grant-vine` marketplace, then rerun `wunderkind codex doctor`.")
  else if (marketplace.status === "installed") remediation.push("Resolve the `grant-vine` marketplace root mismatch with the Codex CLI without removing third-party plugins, then rerun `wunderkind codex install`.")

  const agentStatuses = Object.values(agents)
  if (agentStatuses.some((status) => status === "missing")) remediation.push("Restore missing hash-recorded Wunderkind agent files from a trusted package copy before running `wunderkind codex upgrade`.")
  else if (agentStatuses.some((status) => status === "stale-owned" || status === "modified-unowned")) remediation.push("Restore modified Wunderkind agent files from a trusted package copy before running `wunderkind codex upgrade`.")

  if (pluginManifest !== "current" || Object.values(skills).some((status) => status === "missing" || status === "modified")) remediation.push("Restore modified Wunderkind payload files from a trusted package copy, then rerun `wunderkind codex doctor`.")
  if (modelPolicy.status === "unsafe") remediation.push("Resolve the non-regular Codex model-policy file before applying the local GPT-6 Sol/Luna policy.")
  return remediation
}

export function getCodexDoctorReport(options: CodexDoctorOptions = {}, sourceRoot?: string): CodexDoctorReport {
  const paths = resolveCodexPaths()
  const modelPolicy = inspectCodexModelPolicy(paths)
  let state: CodexInstallState | undefined
  let stateStatus: "missing" | "invalid" | "present" = "present"
  try {
    state = readCodexInstallState(paths.installState)
    if (state === undefined) stateStatus = "missing"
    else requireCanonicalCodexInstallState(paths, state)
  } catch { stateStatus = "invalid" }
  const version = runCodex(["--version"])
  const codex = version.status === 0 ? { status: "enabled" as const, version: safeVersion(version.stdout) } : { status: "unavailable" as const }
  const lazyCodexResult = runCodex(["plugin", "list", "--marketplace", "sisyphuslabs", "--json"])
  const lazyCodexPlugins = lazyCodexResult.status === 0 ? parsedJson(lazyCodexResult.stdout) : undefined
  const wunderkindResult = runCodex(["plugin", "list", "--marketplace", "grant-vine", "--available", "--json"])
  const wunderkindPlugins = wunderkindResult.status === 0 ? parsedJson(wunderkindResult.stdout) : undefined
  const marketplacesResult = runCodex(["plugin", "marketplace", "list", "--json"])
  const marketplaces = marketplacesResult.status === 0 ? parsedJson(marketplacesResult.stdout) : undefined
  const agents = inspectAgents(state, paths.agentsDir)
  const pluginManifest = inspectPluginManifest(paths.ownershipRoot, state)
  const skills = inspectSkills(paths.ownershipRoot, state)
  const lazyCodex = pluginHealth(lazyCodexPlugins, CODEX_CAPABILITY_MANIFEST.lazyCodex.pluginId)
  const plugin = pluginHealth(wunderkindPlugins, `${CODEX_CAPABILITY_MANIFEST.plugin.id}@${CODEX_CAPABILITY_MANIFEST.marketplace.id}`)
  const marketplace = { status: marketplaceHealth(marketplaces, state?.marketplace.root ?? paths.marketplaceRoot) }
  const projectBootstrap = { ready: resolveCodexProjectMarker(join(process.cwd(), ".wunderkind", "codex-project.json")).kind === "ready" }
  let optional: CodexCompanionReport | { readonly unavailable: true }
  try { optional = getCodexCompanionReport() } catch { optional = { unavailable: true } }
  const currentPackageVersion = getCanonicalPackageVersion()
  const catalogOwnership = {
    agents: stateStatus !== "present" || state === undefined
      ? "unverified" as const
      : Object.values(agents).every((status) => status === "current") ? "wunderkind-owned" as const : "mixed" as const,
    skills: stateStatus !== "present" || state === undefined || readPayloadHashes(paths.ownershipRoot, state).size === 0
      ? "unverified" as const
      : pluginManifest === "current" && Object.values(skills).every((status) => status === "current") ? "wunderkind-owned" as const : "mixed" as const,
  }
  const healthy = stateStatus === "present" && state?.packageVersion === currentPackageVersion && codex.status === "enabled" && lazyCodex.status === "enabled" && isCompatibleLazyCodexVersion(lazyCodex.version) && plugin.status === "enabled" && plugin.version === state?.plugin.version && marketplace.status === "enabled" && Object.values(agents).every((status) => status === "current") && pluginManifest === "current" && Object.values(skills).every((status) => status === "current")
  const remediation = remediationFor(stateStatus, codex, lazyCodex, marketplace, plugin, agents, pluginManifest, skills, state?.plugin.version, currentPackageVersion, modelPolicy)
  const trust = policyRepairTrust(lazyCodex.version, sourceRoot)
  const actions = [...remediation]
  if (modelPolicy.status === "drifted") {
    if (process.platform === "win32") actions.push("Keep live model-policy repair on hold pending native Windows acceptance.")
    else if (trust.status === "held") actions.push("Policy repair held. Verify a reviewed source matching the installed LazyCodex version before repair.")
    else actions.push("Review your overrides before explicitly running `wunderkind codex doctor --apply-model-policy`.")
  }
  return { schemaVersion: 1, core: { healthy, state: stateStatus, codex, lazyCodex, marketplace, plugin, agents, pluginManifest, skills, projectBootstrap, versions: { loaded: plugin.version, packaged: currentPackageVersion, latestKnown: latestKnownPluginVersion(wunderkindPlugins, `${CODEX_CAPABILITY_MANIFEST.plugin.id}@${CODEX_CAPABILITY_MANIFEST.marketplace.id}`) }, catalogOwnership, reviewedUpstreamCompatibility: reviewedUpstreamCompatibility(lazyCodex.version), policyRepairTrust: trust, modelPolicyStatus: modelPolicy.status }, optional, modelPolicy, remediation: actions, ...(options.verbose ? { paths: { codexHome: paths.codexHome, ownershipRoot: paths.ownershipRoot } } : {}) }
}

export function runCodexDoctor(options: CodexDoctorOptions = {}): number {
  if (options.resetModelPolicy === true && options.applyModelPolicy !== true) throw new Error("--reset-model-policy requires --apply-model-policy")
  const report = withPolicyArchive(process.env.WUNDERKIND_POLICY_ARCHIVE, (sourceRoot) => {
    if (options.applyModelPolicy === true) {
      const result = runCodex(["plugin", "list", "--marketplace", "sisyphuslabs", "--json"])
      const plugin = pluginHealth(result.status === 0 ? parsedJson(result.stdout) : undefined, CODEX_CAPABILITY_MANIFEST.lazyCodex.pluginId)
      if (plugin.status !== "enabled" || !plugin.version) throw new PolicyTransactionError("Policy repair requires an enabled, identified LazyCodex installation")
      applyCodexModelPolicy(resolveCodexPaths(), {
        expectedVersion: plugin.version,
        ...(sourceRoot === undefined ? {} : { sourceRoot }),
        ...(options.resetModelPolicy === true ? { resetManagedKeys: true } : {}),
      })
    }
    return getCodexDoctorReport(options, sourceRoot)
  })
  if (options.json === true) console.log(JSON.stringify(report))
  else {
    console.log(`Codex core health: ${report.core.healthy ? "healthy" : "needs attention"}`)
    console.log(`Codex: ${report.core.codex.status}${report.core.codex.version === undefined ? "" : ` (${report.core.codex.version})`}`)
    console.log(`LazyCodex: ${report.core.lazyCodex.status}${report.core.lazyCodex.version === undefined ? "" : ` (${report.core.lazyCodex.version})`}`)
    console.log(`Marketplace/plugin: ${report.core.marketplace.status}/${report.core.plugin.status}`)
    console.log(`Versions: loaded=${report.core.versions.loaded ?? "unknown"}; packaged=${report.core.versions.packaged}; latest-known=${report.core.versions.latestKnown ?? "unknown (offline/unverified)"}`)
    console.log(`Catalog ownership: agents=${report.core.catalogOwnership.agents}; skills=${report.core.catalogOwnership.skills}`)
    console.log(`Reviewed upstream compatibility: ${report.core.reviewedUpstreamCompatibility}`)
    console.log(`Policy repair trust: ${report.core.policyRepairTrust.status} (${report.core.policyRepairTrust.reason})`)
    console.log(`Model policy status: ${report.core.modelPolicyStatus}`)
    const modelPolicyDetail = report.modelPolicy.astraAssignments.length > 0 ? `; Astra configured for ${report.modelPolicy.astraAssignments.join(", ")}` : ""
    console.log(`Model policy: ${report.modelPolicy.status}${modelPolicyDetail}`)
    console.log("Configured models (file values only; runtime routing, availability and cost are not verified):")
    for (const assignment of report.modelPolicy.configuredModels) console.log(`- ${assignment.role}: ${assignment.model ?? "custom, missing or unrecognized"}; reasoning=${assignment.reasoning ?? "unknown"}`)
    if (report.modelPolicy.unknownAssignments.length > 0) console.log(`Uninspected custom agents: ${report.modelPolicy.unknownAssignments.join(", ")}`)
    for (const [name, status] of Object.entries(report.core.agents)) console.log(`- agent ${name}: ${status}`)
    console.log(`- plugin manifest: ${report.core.pluginManifest}`)
    for (const [name, status] of Object.entries(report.core.skills)) console.log(`- skill ${name}: ${status}`)
    console.log(`Project bootstrap: ${report.core.projectBootstrap.ready ? "ready" : "not attached"}`)
    for (const action of report.remediation) console.log(action)
    if ("unavailable" in report.optional) console.log("Optional companions: unavailable (advisory; doctor makes no changes).")
    else {
      console.log(`Optional companions: Matt ${report.optional.matt}; Supabase ${report.optional.supabasePack}; Vercel ${report.optional.vercelPack}; plugins ${Object.entries(report.optional.plugins).map(([id, status]) => `${id}=${status}`).join(", ")}. Advisory only; doctor makes no changes.`)
      for (const dependency of report.optional.missingSkillDependencies) console.log(`- ${dependency.skill}: missing supporting skills ${dependency.missingSkills.join(", ")}`)
      if (report.optional.missingSkillDependencies.length > 0) console.log("Run `wunderkind codex repair --dry-run` to preview, then `wunderkind codex repair` to install known missing supporting skills. Existing files are preserved; companions remain optional.")
    }
  }
  return report.core.healthy && report.modelPolicy.status !== "unsafe" && report.modelPolicy.status !== "drifted" ? 0 : 1
}
