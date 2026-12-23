import { beforeEach, describe, expect, it, mock } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, symlinkSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import type { ProjectConfig } from "../../src/cli/types.js"

const PROJECT_ROOT = new URL("../../", import.meta.url).pathname
const CONFIG_MANAGER_JS_URL = new URL("src/cli/config-manager/index.js", `file://${PROJECT_ROOT}`).href
const CONFIG_MANAGER_TS_URL = new URL("src/cli/config-manager/index.ts", `file://${PROJECT_ROOT}`).href
const INDEX_TEST_MODULE_URL = new URL(`src/index.ts?docs-injection=${Date.now()}`, `file://${PROJECT_ROOT}`).href
const DOCS_OUTPUT_SENTINEL = "<!-- wunderkind:docs-output-start -->"
const RUNTIME_CONTEXT_SENTINEL = "<!-- wunderkind:runtime-context-start -->"
const NATIVE_AGENTS_SENTINEL = "<!-- wunderkind:native-agents-start -->"
const MEMORY_CONFIG_OVERRIDE_KEY = Symbol.for("wunderkind.memoryPluginHookConfigOverride")

const mockReadWunderkindConfig = mock<() => Partial<ProjectConfig> | null>(() => null)

function readMemoryConfigOverride(): Record<string, unknown> | null {
  const value = Reflect.get(globalThis, MEMORY_CONFIG_OVERRIDE_KEY)
  if (typeof value !== "object" || value === null || Array.isArray(value)) return null
  const memory = Reflect.get(value, "memory")
  if (typeof memory !== "object" || memory === null || Array.isArray(memory)) return null
  return { memory }
}

function registerConfigManagerMock(): void {
  const factory = () => ({
    readWunderkindConfig: mockReadWunderkindConfig,
    detectCurrentConfig: () => ({ isInstalled: false, ...readMemoryConfigOverride() }),
    detectOmoInstallReadiness: () => ({
      installed: false,
      registered: false,
      loadedVersion: null,
      configPath: null,
      configSource: null,
      legacyConfigPath: null,
      staleOverrideWarning: null,
      versionSkewWarning: null,
      dualConfigWarning: null,
      freshness: null,
      freshnessSummary: { state: "not-detected", guidance: "mock guidance" },
      interactiveInstallCommand: "bunx oh-my-openagent install",
      nonTuiInstallCommand: "bunx oh-my-openagent install --no-tui --claude=yes --gemini=no --copilot=yes",
      guidance: "mock guidance",
    }),
    detectGitHubWorkflowReadiness: () => ({
      isGitRepo: false,
      hasGitHubRemote: false,
      ghInstalled: false,
      authVerified: false,
      authCheckAttempted: false,
    }),
    writeWunderkindConfig: () => ({ success: true, configPath: "/tmp/mock-config" }),
    writeNativeAgentFiles: () => ({ success: true, configPath: "/tmp/mock-agents" }),
    writeNativeCommandFiles: () => ({ success: true, configPath: "/tmp/mock-commands" }),
    writeNativeSkillFiles: () => ({ success: true, configPath: "/tmp/mock-skills" }),
    removePluginFromOpenCodeConfig: () => ({ success: true, configPath: "/tmp/mock-opencode.json", changed: true }),
    removeNativeAgentFiles: () => ({ success: true, configPath: "/tmp/mock-agents", changed: true }),
    removeNativeCommandFiles: () => ({ success: true, configPath: "/tmp/mock-commands", changed: true }),
    removeNativeSkillFiles: () => ({ success: true, configPath: "/tmp/mock-skills", changed: true }),
    removeGlobalWunderkindConfig: () => ({ success: true, configPath: "/tmp/mock-global-config", changed: true }),
    detectLegacyConfig: () => false,
    addPluginToOpenCodeConfig: () => ({ success: true, configPath: "/tmp/mock-opencode.json" }),
    getDefaultGlobalConfig: () => ({ region: "Global", industry: "", primaryRegulation: "", secondaryRegulation: "" }),
    getPromptOptimizationHookBudgetBasis: ({ promptOptimizationByteBudget }: { promptOptimizationByteBudget?: number }) =>
      typeof promptOptimizationByteBudget === "number" && Number.isSafeInteger(promptOptimizationByteBudget) && promptOptimizationByteBudget > 0
        ? "configured-bytes"
        : "budget-unavailable",
    readWunderkindConfigForScope: () => null,
    detectNativeAgentFiles: () => ({ dir: "/tmp/mock-agents", presentCount: 0, totalCount: 0, allPresent: false }),
    detectNativeAgentMarkdownVersions: () => ({ allCurrent: true, staleAgentIds: [], currentVersion: null }),
    detectNativeAssetVersion: () => ({ kind: "agents", installedVersion: null, currentVersion: null, needsUpgrade: false }),
    detectNativeCommandFiles: () => ({ dir: "/tmp/mock-commands", presentCount: 0, totalCount: 0, allPresent: false }),
    detectNativeSkillFiles: () => ({ dir: "/tmp/mock-skills", presentCount: 0, totalCount: 0, allPresent: false }),
    getNativeCommandFilePaths: () => [],
    detectOmoVersionInfo: () => ({ registered: false, loadedVersion: null, staleOverrideWarning: null }),
    summarizeOmoFreshness: () => ({ state: "not-detected", guidance: "mock guidance" }),
    detectWunderkindVersionInfo: () => ({ currentVersion: null }),
    getProjectOverrideMarker: () => ({ marker: "○", sourceLabel: "inherited default" }),
    readProjectWunderkindConfig: () => null,
    resolveOpenCodeConfigPath: () => ({ path: "/tmp/mock-opencode.json", format: "json", source: "opencode.json" }),
    resolveWunderkindTeamConfigPath: () => "/tmp/.omo/teams/wunderkind-daily-brief/config.json",
    writeWunderkindTeamConfig: () => ({ success: true, configPath: "/tmp/.omo/teams/wunderkind-daily-brief/config.json" }),
  })

  mock.module(`${PROJECT_ROOT}src/cli/config-manager/index.js`, factory)
  mock.module(`${PROJECT_ROOT}src/cli/config-manager/index.ts`, factory)
  mock.module(CONFIG_MANAGER_JS_URL, factory)
  mock.module(CONFIG_MANAGER_TS_URL, factory)
}

type TestOutput = {
  system: string[]
}

function hasDocsSection(system: string[]): boolean {
  return system.some((entry) => entry.includes("## Documentation Output"))
}

function countSentinel(system: string[]): number {
  return system.reduce((count, entry) => count + (entry.includes(DOCS_OUTPUT_SENTINEL) ? 1 : 0), 0)
}

function countSystemEntriesWithMarker(system: string[], marker: string): number {
  return system.reduce((count, entry) => count + (entry.includes(marker) ? 1 : 0), 0)
}

type PluginModule = { default: { server: (...args: unknown[]) => Promise<{ "experimental.chat.system.transform"?: (input: unknown, output: TestOutput) => Promise<void> }> } }

let cachedTransform: ((input: unknown, output: TestOutput) => Promise<void>) | null = null

async function ensureTransform(): Promise<void> {
  if (cachedTransform) {
    return
  }

  registerConfigManagerMock()
  const mod = (await import(INDEX_TEST_MODULE_URL)) as PluginModule
  const pluginResult = await mod.default.server({})
  const transform = pluginResult["experimental.chat.system.transform"]
  if (!transform) {
    throw new Error("Expected experimental.chat.system.transform to exist")
  }
  cachedTransform = transform
}

describe("runtime docs-output system injection", () => {
  beforeEach(async () => {
    await ensureTransform()
    mockReadWunderkindConfig.mockClear()
    mockReadWunderkindConfig.mockImplementation(() => null)
  })

  it("does not inject docs section when docsEnabled is false", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({ docsEnabled: false }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    expect(hasDocsSection(output.system)).toBe(false)
    expect(countSentinel(output.system)).toBe(0)
  })

  it("under active mode trims only runtime-owned injected seams and keeps existing surface bytes stable", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      region: "Project Region",
      industry: "SaaS",
      primaryRegulation: "POPIA",
      teamCulture: "pragmatic-balanced",
      orgStructure: "flat",
      docsEnabled: true,
      docsPath: "./docs/output",
      docHistoryMode: "append-dated",
      promptOptimizationEnabled: true,
      promptOptimizationMode: "active",
      promptOptimizationByteBudget: 1200,
    }))
    const existingSurface = "# Existing System Surface\nPreserve me exactly."
    const output: TestOutput = { system: [existingSurface] }

    await cachedTransform!({}, output)

    expect(output.system[0]).toBe(existingSurface)
    expect(output.system.some((entry) => entry.includes("## Wunderkind Resolved Runtime Context"))).toBe(true)
    expect(output.system.some((entry) => entry.includes(RUNTIME_CONTEXT_SENTINEL))).toBe(true)
    expect(output.system.some((entry) => entry.includes("## Documentation Output"))).toBe(false)
    expect(output.system.some((entry) => entry.includes(DOCS_OUTPUT_SENTINEL))).toBe(false)
    expect(output.system.some((entry) => entry.includes("## Wunderkind Native Agents"))).toBe(false)
    expect(output.system.some((entry) => entry.includes(NATIVE_AGENTS_SENTINEL))).toBe(false)
  })

  it("injects docs section with UTC timestamp contract and history mode semantics", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      docsEnabled: true,
      docsPath: "./docs/output",
      docHistoryMode: "append-dated",
    }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    expect(hasDocsSection(output.system)).toBe(true)
    expect(output.system.some((entry) => entry.includes(DOCS_OUTPUT_SENTINEL))).toBe(true)
    expect(output.system.some((entry) => entry.includes("docs/output"))).toBe(true)
    expect(output.system.some((entry) => entry.includes("append-dated"))).toBe(true)
    expect(output.system.some((entry) => entry.includes("Eligible Wunderkind docs targets:"))).toBe(true)
    expect(output.system.some((entry) => entry.includes("docs scope: current project root only"))).toBe(true)
    expect(output.system.some((entry) => entry.includes("managed home files"))).toBe(true)
    
    // Assert presence of UTC timestamp contract wording
    const docsContent = output.system.find((entry) => entry.includes("## Documentation Output")) ?? ""
    expect(docsContent).toMatch(/shared UTC timestamp contract/i)
    expect(docsContent).toMatch(/YYYY-MM-DDTHH-mm-ssZ/i)
    expect(docsContent).toMatch(/2026-03-12T18-37-52Z/)
    expect(docsContent).toMatch(/## Update <UTC_TOKEN>/)
    expect(docsContent).toMatch(/## Update <UTC_TOKEN> \(2\)/)
    expect(docsContent).toMatch(/<basename>--<UTC_TOKEN>\.md/)
    expect(docsContent).toMatch(/<basename>--<UTC_TOKEN>--2\.md/)
    expect(docsContent).toMatch(/managed family members/)
    
    // Assert absence of vague wording
    expect(docsContent).not.toMatch(/refresh or bootstrap/)
    expect(docsContent).not.toMatch(/explicit completion result/)
  })

  it("injects native agent guidance that points durable saves to the artifact writer", async () => {
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    const nativeAgentsContent = output.system.find((entry) => entry.includes("## Wunderkind Native Agents")) ?? ""
    expect(nativeAgentsContent).toContain("Use normal `Write`/`Edit` for ordinary repo files")
    expect(nativeAgentsContent).toContain("append-only Wunderkind memory lanes")
    expect(nativeAgentsContent).toContain("wunderkind_write_artifact")
  })

  it("does not duplicate docs section when transform runs twice", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      docsEnabled: true,
      docsPath: "./docs",
      docHistoryMode: "overwrite",
    }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)
    await cachedTransform!({}, output)

    expect(countSentinel(output.system)).toBe(1)
    expect(output.system.filter((entry) => entry.includes("## Documentation Output")).length).toBe(1)
  })

  it("does not duplicate resolved runtime context when transform runs twice", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      region: "Project Region",
      industry: "SaaS",
      primaryRegulation: "POPIA",
      teamCulture: "pragmatic-balanced",
      orgStructure: "flat",
    }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)
    await cachedTransform!({}, output)

    expect(countSystemEntriesWithMarker(output.system, RUNTIME_CONTEXT_SENTINEL)).toBe(1)
    expect(output.system.filter((entry) => entry.includes("## Wunderkind Resolved Runtime Context")).length).toBe(1)
  })

  it("does not duplicate native agent routing guidance when transform runs twice", async () => {
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)
    await cachedTransform!({}, output)

    expect(countSystemEntriesWithMarker(output.system, NATIVE_AGENTS_SENTINEL)).toBe(1)
    expect(output.system.filter((entry) => entry.includes("## Wunderkind Native Agents")).length).toBe(1)
  })

  it("injects a docs-output warning when docsPath conflicts with reserved DESIGN.md", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      docsEnabled: true,
      docsPath: "./DESIGN.md/subdir",
      docHistoryMode: "append-dated",
    }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    const docsContent = output.system.find((entry) => entry.includes("## Documentation Output")) ?? ""
    expect(docsContent).toContain("### Docs Output Warning")
    expect(docsContent).toContain("./DESIGN.md/subdir")
    expect(docsContent).toContain("is invalid for docs-output")
    expect(docsContent).toContain("Normal docs-output writes should be redirected to a non-conflicting directory")
    expect(docsContent).toContain("docs-output invalid: configured docsPath conflicts with reserved design-md path DESIGN.md")
  })

  it("injects a docs-output warning when docsPath is an absolute path", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      docsEnabled: true,
      docsPath: "/tmp/docs",
      docHistoryMode: "append-dated",
    }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    const docsContent = output.system.find((entry) => entry.includes("## Documentation Output")) ?? ""
    expect(docsContent).toContain("### Docs Output Warning")
    expect(docsContent).toContain("/tmp/docs")
    expect(docsContent).toContain("docsPath must be a relative path")
    expect(docsContent).toContain("docs-output invalid: configured docsPath is invalid")
  })

  it("injects a docs-output warning when docsPath traverses parent directories", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      docsEnabled: true,
      docsPath: "../outside-docs",
      docHistoryMode: "append-dated",
    }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    const docsContent = output.system.find((entry) => entry.includes("## Documentation Output")) ?? ""
    expect(docsContent).toContain("### Docs Output Warning")
    expect(docsContent).toContain("../outside-docs")
    expect(docsContent).toContain("docsPath must not traverse parent directories")
    expect(docsContent).toContain("docs-output invalid: configured docsPath is invalid")
  })

  it("injects a docs-output warning when docsPath resolves to the project root", async () => {
    mockReadWunderkindConfig.mockImplementation(() => ({
      docsEnabled: true,
      docsPath: ".",
      docHistoryMode: "append-dated",
    }))
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    const docsContent = output.system.find((entry) => entry.includes("## Documentation Output")) ?? ""
    expect(docsContent).toContain("### Docs Output Warning")
    expect(docsContent).toContain("docsPath must resolve inside the current project root")
    expect(docsContent).toContain("docs-output invalid: configured docsPath is invalid")
  })

  it("injects a docs-output warning when docsPath points at a symlinked lane", async () => {
    const sandbox = mkdtempSync(join(tmpdir(), "wk-docs-injection-symlink-"))
    const originalCwd = process.cwd()
    mkdirSync(join(sandbox, "real-docs"), { recursive: true })
    symlinkSync(join(sandbox, "real-docs"), join(sandbox, "linked-docs"), "dir")

    try {
      process.chdir(sandbox)
      mockReadWunderkindConfig.mockImplementation(() => ({
        docsEnabled: true,
        docsPath: "./linked-docs",
        docHistoryMode: "append-dated",
      }))
      const output: TestOutput = { system: [] }

      await cachedTransform!({}, output)

      const docsContent = output.system.find((entry) => entry.includes("## Documentation Output")) ?? ""
      expect(docsContent).toContain("### Docs Output Warning")
      expect(docsContent).toContain("./linked-docs")
      expect(docsContent).toContain("docs-output lane must not include symlinked segments")
      expect(docsContent).toContain("docs-output invalid: configured docsPath is invalid")
    } finally {
      process.chdir(originalCwd)
      rmSync(sandbox, { recursive: true, force: true })
    }
  })

  it("does not inject docs section when config is null", async () => {
    mockReadWunderkindConfig.mockImplementation(() => null)
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    expect(hasDocsSection(output.system)).toBe(false)
    expect(countSentinel(output.system)).toBe(0)
  })

  it("does not inject docs section for an uninitialized project even if runtime has packaged defaults", async () => {
    mockReadWunderkindConfig.mockImplementation(() => null)
    const output: TestOutput = { system: [] }

    await cachedTransform!({}, output)

    expect(hasDocsSection(output.system)).toBe(false)
    expect(countSentinel(output.system)).toBe(0)
  })
})
