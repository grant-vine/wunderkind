import type { AgentConfig } from "@opencode-ai/sdk"
import type { WunderkindAgentDefinition } from "./manifest.js"
import { getCanonicalPackageVersion, WUNDERKIND_AGENT_VERSION_FRONTMATTER_KEY } from "./versioning.js"
import { WUNDERKIND_CANONICAL_MANIFEST } from "./canonical-manifest.js"

function renderMultilineScalar(value: string): string {
  const normalized = value.replace(/\r\n/g, "\n").trim()
  return normalized
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n")
}

function renderPermissionBlock(permission: AgentConfig["permission"]): string[] {
  if (!permission || typeof permission !== "object" || Array.isArray(permission)) {
    return []
  }

  const entries = Object.entries(permission)
  if (entries.length === 0) return []

  return [
    "permission:",
    ...entries.map(([key, value]) => `  ${key}: ${String(value)}`),
  ]
}

export function renderNativeAgentMarkdown(definition: WunderkindAgentDefinition): string {
  const routing = WUNDERKIND_CANONICAL_MANIFEST.modelRouting.retainedSpecialists[definition.id]
  if (routing === undefined) throw new Error(`Unknown Wunderkind specialist: ${definition.id}`)
  const config = definition.factory(routing.model)
  const ownVersion = getCanonicalPackageVersion()
  const frontmatter = [
    "---",
    "description: >",
    renderMultilineScalar(`${definition.roleLabel} — ${definition.summary}`),
    // OpenCode 2 forwards unknown YAML properties in the provider request body.
    ...(ownVersion ? [`# ${WUNDERKIND_AGENT_VERSION_FRONTMATTER_KEY}: "${ownVersion}"`] : []),
    `mode: ${definition.factory.mode}`,
    `model: ${routing.model}`,
    `variant: ${routing.variant}`,
    ...(routing.variant === "none" && typeof config.temperature === "number" ? [`temperature: ${config.temperature}`] : []),
    ...renderPermissionBlock(config.permission),
    "---",
    "",
  ].join("\n")

  return `${frontmatter}${config.prompt ?? ""}`
}
