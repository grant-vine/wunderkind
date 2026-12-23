import { existsSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { WUNDERKIND_CANONICAL_MANIFEST } from "./canonical-manifest.js"

export const WUNDERKIND_AGENT_VERSION_FRONTMATTER_KEY = WUNDERKIND_CANONICAL_MANIFEST.package.agentVersionFrontmatterKey

function readJsonVersion(filePath: string): string | null {
  try {
    const parsed = JSON.parse(readFileSync(filePath, "utf-8")) as unknown
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null
    const version = (parsed as Record<string, unknown>).version
    return typeof version === "string" ? version : null
  } catch {
    return null
  }
}

function readFrontmatterValue(markdown: string, key: string): string | null {
  const normalized = markdown.replace(/\r\n/g, "\n")
  if (!normalized.startsWith("---\n")) return null

  const frontmatterEnd = normalized.indexOf("\n---\n", 4)
  if (frontmatterEnd === -1) return null

  const frontmatter = normalized.slice(4, frontmatterEnd)
  const prefix = key === WUNDERKIND_AGENT_VERSION_FRONTMATTER_KEY ? "(?:# )?" : ""
  const match = frontmatter.match(new RegExp(String.raw`^${prefix}${key}:\s*(?:"([^"]+)"|'([^']+)'|([^\n]+))\s*$`, "m"))

  return match?.[1] ?? match?.[2] ?? match?.[3]?.trim() ?? null
}

export function readOwnPackageVersion(): string | null {
  return readJsonVersion(fileURLToPath(new URL("../../package.json", import.meta.url)))
}

export function readNativeAgentModelSettings(markdown: string): { readonly model: string | null; readonly variant: string | null } {
  return { model: readFrontmatterValue(markdown, "model"), variant: readFrontmatterValue(markdown, "variant") }
}

export function getCanonicalPackageVersion(): string {
  return WUNDERKIND_CANONICAL_MANIFEST.package.version
}

export function readWunderkindAgentMarkdownVersion(filePath: string): string | null {
  if (!existsSync(filePath)) return null

  try {
    const markdown = readFileSync(filePath, "utf-8")
    return readFrontmatterValue(markdown, WUNDERKIND_AGENT_VERSION_FRONTMATTER_KEY)
  } catch {
    return null
  }
}
