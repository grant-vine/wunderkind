import type { ArtifactContext, OpenCodeContext } from "./opencode-context.js"
import type { Plugin } from "@opencode-ai/plugin"
import type { Plugin as V2 } from "@opencode/plugin"
import { isAbsolute } from "node:path"
import { inProject, projectDirectory } from "./project-scope.js"
import { artifactDescription, artifactInput, executeArtifact } from "./artifact-tool.js"
import { spawnSync } from "node:child_process"
import { DURABLE_ARTIFACT_TOOL_NAME } from "./artifact-writer.js"
import {
  buildPromptOptimizationRuntimeReport,
  maybePersistPromptOptimizationRuntimeReport,
  readPromptOptimizationModelId,
  type PromptOptimizationRuntimeReport,
} from "./cli/prompt-optimization-runtime-reporting.js"
import { buildPromptOptimizationRuntimePublicPayload } from "./cli/prompt-optimization-runtime-public-payload.js"
import { detectCurrentConfig, readWunderkindConfig } from "./cli/config-manager/index.js"
import { MEMORY_AUTOMATIC_CAPTURE_CONTRACT } from "./cli/memory-contract.js"
import { createAutomaticCaptureAdapter } from "./memory/capture-adapter.js"
import { memoryWorkerSocketPath } from "./memory/worker-socket.js"
import { readMemoryQuery, rememberMemoryQuery } from "./memory/session-query.js"
import {
  applyWunderkindSystemTransform,
  buildCompactionContextResult,
} from "./runtime-prompt-sections.js"
import { buildV4UserPromptOptimizationSurface } from "./runtime-user-prompt-optimization.js"

const OMO_AST_GREP_SG_PATH_ENV_KEY = "OMO_AST_GREP_SG_PATH"

export interface AstGrepEnvOverrideResult {
  readonly applied: boolean
  readonly reason: "not-darwin" | "already-set" | "which-failed" | "version-probe-failed" | "configured"
  readonly binaryPath: string | null
}

function resolveAstGrepBinaryPath(): string | null {
  const result = spawnSync("which", ["ast-grep"], {
    encoding: "utf8",
    timeout: 1500,
    maxBuffer: 1024 * 32,
  })

  if (result.error || result.status !== 0) {
    return null
  }

  const binaryPath = result.stdout.trim()
  return binaryPath === "" ? null : binaryPath
}

function supportsAstGrepVersionProbe(binaryPath: string): boolean {
  const result = spawnSync(binaryPath, ["--version"], {
    encoding: "utf8",
    timeout: 1500,
    maxBuffer: 1024 * 32,
  })

  if (result.error || result.status !== 0) {
    return false
  }

  return `${result.stdout}${result.stderr}`.toLowerCase().includes("ast-grep")
}

export function applyAstGrepMacOsEnvOverride(input?: {
  readonly platform?: string
  readonly env?: Record<string, string | undefined>
  readonly resolveBinaryPath?: () => string | null
  readonly supportsVersionProbe?: (binaryPath: string) => boolean
}): AstGrepEnvOverrideResult {
  const platform = input?.platform ?? process.platform
  if (platform !== "darwin") {
    return { applied: false, reason: "not-darwin", binaryPath: null }
  }

  const env = input?.env ?? process.env
  const existingValue = env[OMO_AST_GREP_SG_PATH_ENV_KEY]
  if (typeof existingValue === "string" && existingValue.trim() !== "") {
    return { applied: false, reason: "already-set", binaryPath: existingValue }
  }

  const resolveBinaryPath = input?.resolveBinaryPath ?? resolveAstGrepBinaryPath
  const supportsVersionProbe = input?.supportsVersionProbe ?? supportsAstGrepVersionProbe

  const binaryPath = resolveBinaryPath()
  if (binaryPath === null) {
    return { applied: false, reason: "which-failed", binaryPath: null }
  }

  if (!supportsVersionProbe(binaryPath)) {
    return { applied: false, reason: "version-probe-failed", binaryPath }
  }

  env[OMO_AST_GREP_SG_PATH_ENV_KEY] = binaryPath
  return { applied: true, reason: "configured", binaryPath }
}

const NON_FULLSTACK_RETAINED_AGENTS = new Set([
  "marketing-wunderkind",
  "creative-director",
  "product-wunderkind",
  "ciso",
  "legal-counsel",
])

const SHELL_FILE_MUTATION_PATTERNS = [
  />/,
  />>/,
  /\btee\b/,
  /\bmv\b/,
  /\bcp\b/,
  /\brm\b/,
  /\btouch\b/,
  /\bmkdir\b/,
  /\btruncate\b/,
  /\bsed\b/,
  /\bawk\b/,
  /\bperl\b/,
  /\bpython\b.*\bwrite\b/,
  /\bnode\b.*\bwrite\b/,
] as const

function maybeEmitPromptOptimizationRuntimeSummary(
  reportingMode: string | null | undefined,
  report: PromptOptimizationRuntimeReport,
  output: unknown,
): void {
  if (reportingMode !== "summary") {
    return
  }

  if (typeof output !== "object" || output === null) {
    return
  }

  const metadata = Reflect.get(output, "metadata")
  if (typeof metadata !== "function") {
    return
  }

  const publicPayload = buildPromptOptimizationRuntimePublicPayload(report)

  metadata({
    title: "Prompt optimization summary",
    metadata: publicPayload.summaryMetadata,
  })
}

function inferPermissionAgent(metadata: Record<string, unknown>): string | null {
  const directAgent = metadata["agent"]
  if (typeof directAgent === "string" && directAgent.trim() !== "") return directAgent

  const nestedAgent = metadata["agentID"]
  if (typeof nestedAgent === "string" && nestedAgent.trim() !== "") return nestedAgent

  return null
}

function shouldDenyShellMutation(pattern: string | string[] | undefined, metadata: Record<string, unknown>): boolean {
  const agent = inferPermissionAgent(metadata)
  if (!agent || !NON_FULLSTACK_RETAINED_AGENTS.has(agent)) return false

  const rawPattern = Array.isArray(pattern) ? pattern.join(" ") : (pattern ?? "")
  const normalized = rawPattern.toLowerCase()

  return SHELL_FILE_MUTATION_PATTERNS.some((regex) => regex.test(normalized))
}

function textFromParts(parts: readonly unknown[]): string | null {
  const text = parts
    .flatMap((part) => {
      if (typeof part !== "object" || part === null || Array.isArray(part)) return []
      const value = Reflect.get(part, "text")
      return typeof value === "string" ? [value] : []
    })
    .join("\n")
    .trim()
  return text === "" ? null : text
}

async function server() {
  applyAstGrepMacOsEnvOverride()

  return {
    tool: {
      [DURABLE_ARTIFACT_TOOL_NAME]: {
        description: artifactDescription,
        args: artifactInput.shape,
        async execute(args: unknown, context: ArtifactContext) {
          const { title, metadata, content } = executeArtifact(args, context.directory)
          context.metadata({ title, metadata })
          return content
        },
      },
    },
    "permission.ask": async (input: { type: string; pattern?: string | string[]; metadata: Record<string, unknown> }, output: { status: string }) => {
      if (input.type === "bash" && shouldDenyShellMutation(input.pattern, input.metadata)) {
        output.status = "deny"
      }
    },
    "experimental.session.compacting": async (_input: { sessionID: string }, output: { context: string[] }) => {
      const wunderkindConfig = readWunderkindConfig()
      const compactionResult = buildCompactionContextResult(wunderkindConfig, projectDirectory())
      output.context.push(...compactionResult.context)

      const memory = detectCurrentConfig()
      if (memory.memoryConfigError === undefined && memory.memory?.enabled && memory.memory.injectionEnabled && process.versions.bun) {
        const { appendMemoryContextToSystem } = await import("./memory/hook-integration.js")
        output.context.push(...appendMemoryContextToSystem({
          system: output.context,
          enabled: true,
          projectRoot: projectDirectory(),
          query: readMemoryQuery(_input.sessionID),
        }).slice(output.context.length))
      }

      const runtimeReport = buildPromptOptimizationRuntimeReport({
        hookPath: "experimental.session.compacting",
        modelId: readPromptOptimizationModelId(_input),
        promptOptimizationMode: wunderkindConfig?.promptOptimizationMode ?? "off",
        content: compactionResult.eligibleSections.map((section) => section.content).join("\n"),
        eligibleSections: compactionResult.eligibleSections,
        trimResult: compactionResult.trimResult,
        promptOptimizationTokenBudget: wunderkindConfig?.promptOptimizationTokenBudget,
        promptOptimizationByteBudget: wunderkindConfig?.promptOptimizationByteBudget,
      })
      maybePersistPromptOptimizationRuntimeReport({
        cwd: projectDirectory(),
        reportingMode: wunderkindConfig?.promptOptimizationReportingMode,
        report: runtimeReport,
      })
      maybeEmitPromptOptimizationRuntimeSummary(
        wunderkindConfig?.promptOptimizationReportingMode,
        runtimeReport,
        output,
      )
    },
    "experimental.chat.system.transform": async (_input: { sessionID?: string }, output: { system: string[] }) => {
      const wunderkindConfig = readWunderkindConfig()
      const v4UserPromptOptimizationSurface = buildV4UserPromptOptimizationSurface(_input, {
        promptOptimizationEnabled: wunderkindConfig?.promptOptimizationEnabled,
        promptOptimizationMode: wunderkindConfig?.promptOptimizationMode,
      })
      const transformResult = applyWunderkindSystemTransform({
        system: output.system,
        cwd: projectDirectory(),
        wunderkindConfig,
        v4UserPromptOptimizationSurface,
      })

      const memory = detectCurrentConfig()
      if (memory.memoryConfigError === undefined && memory.memory?.enabled && memory.memory.injectionEnabled && process.versions.bun) {
        const { appendMemoryContextToSystem } = await import("./memory/hook-integration.js")
        output.system.push(...appendMemoryContextToSystem({
          system: output.system,
          enabled: true,
          projectRoot: projectDirectory(),
          query: readMemoryQuery(_input.sessionID),
        }).slice(output.system.length))
      }

      const runtimeReport = buildPromptOptimizationRuntimeReport({
        hookPath: "experimental.chat.system.transform",
        modelId: readPromptOptimizationModelId(_input),
        promptOptimizationMode: wunderkindConfig?.promptOptimizationMode ?? "off",
        content: transformResult.eligibleSections.map((section) => section.content).join("\n"),
        eligibleSections: transformResult.eligibleSections,
        trimResult: transformResult.trimResult,
        v4PassthroughReason: v4UserPromptOptimizationSurface.latestUserMessagePassthroughReason,
        v4UserPromptOptimizationMeasurement:
          v4UserPromptOptimizationSurface.latestUserMessageOptimizationMeasurement ?? undefined,
        promptOptimizationTokenBudget: wunderkindConfig?.promptOptimizationTokenBudget,
        promptOptimizationByteBudget: wunderkindConfig?.promptOptimizationByteBudget,
      })
      maybePersistPromptOptimizationRuntimeReport({
        cwd: projectDirectory(),
        reportingMode: wunderkindConfig?.promptOptimizationReportingMode,
        report: runtimeReport,
      })
      maybeEmitPromptOptimizationRuntimeSummary(
        wunderkindConfig?.promptOptimizationReportingMode,
        runtimeReport,
        output,
      )
    },
    "chat.message": async (input: { sessionID: string; messageID?: string }, output: { parts: readonly unknown[] }) => {
      const memory = detectCurrentConfig()
      if (memory.memoryConfigError !== undefined || !memory.memory?.enabled) return
      const excerpt = textFromParts(output.parts)
      if (excerpt === null) return
      if (memory.memory.injectionEnabled) rememberMemoryQuery(input.sessionID, excerpt)
      if (!memory.memory.captureEnabled) return
      const capture = createAutomaticCaptureAdapter({
        enabled: true,
        declaredHook: MEMORY_AUTOMATIC_CAPTURE_CONTRACT.mode,
        socketPath: memoryWorkerSocketPath(projectDirectory()),
        enqueueTimeoutMs: memory.memory.extraction.ollama.enqueueTimeoutMs,
      })
      await capture.capture({
        eventId: input.messageID ?? input.sessionID,
        source: "opencode.chat.message",
        occurredAt: Date.now(),
        excerpt,
        sensitivity: "internal",
      }, output)
    },
  }
}

async function setup(ctx: OpenCodeContext) {
  const hooks = await server()
  async function withSession<T>(sessionID: string, run: () => T): Promise<T> {
    const session = await ctx.session.get({ sessionID })
    const directory = session.location.directory
    if (!isAbsolute(directory)) throw new Error("OpenCode session has no absolute project directory")
    return inProject(directory, run)
  }

  await ctx.tool.transform((editor) => {
    editor.add({
      name: DURABLE_ARTIFACT_TOOL_NAME,
      description: artifactDescription,
      input: {
        type: "object",
        properties: { relativePath: { type: "string", minLength: 1 }, content: { type: "string" } },
        required: ["relativePath", "content"],
        additionalProperties: false,
      },
      async execute(input, context) {
        return withSession(context.sessionID, () => {
          const { content, metadata } = executeArtifact(input, projectDirectory())
          return { content, metadata }
        })
      },
    })
  })
  await ctx.permission.hook("evaluate", (event) => {
    const metadata = { ...event.metadata }
    if (event.agent) metadata.agent = event.agent.replace(/^wunderkind:/u, "")
    if ((event.action === "bash" || event.action === "shell") && shouldDenyShellMutation([...event.resources], metadata)) {
      event.effect = "deny"
    }
  })
  await ctx.session.hook("context", async (event) => {
    const system = event.system.map((part) => part.text)
    const initial = system.length
    const input = { sessionID: event.sessionID, modelId: event.model.id, messages: event.messages }
    await withSession(event.sessionID, () => hooks["experimental.chat.system.transform"](input, { system }))
    for (const text of system.slice(initial)) event.system.push({ type: "text", text })
    if (input.messages !== event.messages) event.messages = input.messages
  })
  await ctx.session.hook("compaction", async (event) => {
    const context: string[] = []
    const input = { sessionID: event.sessionID, modelId: event.model.id }
    await withSession(event.sessionID, () => hooks["experimental.session.compacting"](input, { context }))
    for (const text of context) event.system.push({ type: "text", text })
  })
  await ctx.session.hook("prompt", async (event) => {
    await withSession(event.sessionID, () => hooks["chat.message"](event, { parts: [{ text: event.prompt.text }] }))
  })
}

const WunderkindPlugin = { id: "wunderkind", server, setup } satisfies V2.Plugin & { server: Plugin }
export { WunderkindPlugin as default }
