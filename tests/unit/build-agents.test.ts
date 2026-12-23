import { describe, expect, it } from "bun:test"
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parse } from "yaml"
import { WUNDERKIND_CANONICAL_MANIFEST } from "../../src/agents/canonical-manifest.js"
import { WUNDERKIND_AGENT_DEFINITIONS } from "../../src/agents/manifest.js"
import { renderNativeAgentMarkdown } from "../../src/agents/render-markdown.js"
import { RETAINED_AGENT_SLASH_COMMANDS, renderGeneratedRetainedNativeCommandMarkdown, getGeneratedRetainedNativeCommands } from "../../src/agents/slash-commands.js"

const AGENTS_DIR = fileURLToPath(new URL("../../agents/", import.meta.url))
const PACKAGE_JSON_PATH = fileURLToPath(new URL("../../package.json", import.meta.url))
const PACKAGE_VERSION = JSON.parse(readFileSync(PACKAGE_JSON_PATH, "utf-8")).version as string
const RUNTIME_SENTINELS = [
  "<!-- wunderkind:docs-output-start -->",
  "<!-- wunderkind:runtime-context-start -->",
  "<!-- wunderkind:native-agents-start -->",
  "<!-- wunderkind:soul-runtime-start:",
] as const

function renderAgentMarkdown(agentId: (typeof WUNDERKIND_AGENT_DEFINITIONS)[number]["id"]): string {
  const definition = WUNDERKIND_AGENT_DEFINITIONS.find((item) => item.id === agentId)

  if (definition === undefined) {
    throw new Error(`Expected agent definition for ${agentId}`)
  }

  return renderNativeAgentMarkdown(definition)
}

describe("build-agents script", () => {
  it("gives every native specialist explicit model and reasoning settings", () => {
    for (const definition of WUNDERKIND_AGENT_DEFINITIONS) {
      const markdown = renderNativeAgentMarkdown(definition)
      const frontmatter: unknown = parse(markdown.split("---")[1] ?? "")
      if (typeof frontmatter !== "object" || frontmatter === null) throw new Error("Expected agent frontmatter")
      const expected = WUNDERKIND_CANONICAL_MANIFEST.modelRouting.retainedSpecialists[definition.id]
      expect([Reflect.get(frontmatter, "model"), Reflect.get(frontmatter, "variant")]).toEqual([expected?.model, expected?.variant])
    }
  })
  it("regenerates every shipped agent markdown file from the manifest", async () => {
    const backups = new Map<string, string>()
    const messages: string[] = []
    const originalLog = console.log

    for (const definition of WUNDERKIND_AGENT_DEFINITIONS) {
      const filePath = join(AGENTS_DIR, `${definition.id}.md`)
      if (existsSync(filePath)) {
        backups.set(filePath, readFileSync(filePath, "utf-8"))
      }
    }

    console.log = (...args: unknown[]) => {
      messages.push(args.map((arg) => String(arg)).join(" "))
    }

    try {
      await import(`../../src/build-agents.ts?build-agents-test=${Date.now()}`)

      expect(messages.some((message) => message.includes("Generated agents/marketing-wunderkind.md"))).toBe(true)
      expect(messages.some((message) => message.includes(`Generated ${WUNDERKIND_AGENT_DEFINITIONS.length} agent files`))).toBe(true)

      for (const definition of WUNDERKIND_AGENT_DEFINITIONS) {
        const filePath = join(AGENTS_DIR, `${definition.id}.md`)
        expect(existsSync(filePath)).toBe(true)
        expect(readFileSync(filePath, "utf-8")).toBe(renderNativeAgentMarkdown(definition))
      }
    } finally {
      console.log = originalLog

      for (const [filePath, content] of backups) {
        writeFileSync(filePath, content, "utf-8")
      }
    }
  })

  it("keeps high-signal generated prompt surfaces in the expected markdown shape", () => {
    const marketing = renderAgentMarkdown("marketing-wunderkind")
    const ciso = renderAgentMarkdown("ciso")
    const fullstack = renderAgentMarkdown("fullstack-wunderkind")

    expect(marketing).toContain("---\ndescription: >")
    expect(marketing).toContain(`# wunderkind_version: "${PACKAGE_VERSION}"`)
    expect(parse(marketing.split("---")[1]!)).not.toHaveProperty("wunderkind_version")
    expect(marketing).toContain("mode: all")
    expect(marketing).toContain("# Marketing Wunderkind — Soul")
    expect(marketing).toContain("## SOUL Maintenance (.wunderkind/souls/)")
    expect(marketing).toContain("SOUL files are read-only")
    expect(marketing).toContain("Every slash command must support a `--help` form.")
    expect(marketing).toContain("write: deny")
    expect(marketing).toContain("edit: deny")
    expect(marketing).toContain("apply_patch: deny")
    expect(marketing).toContain("bounded durable-artifact writer")
    expect(marketing).toContain(".omo/evidence/")
    expect(marketing).not.toContain("append via shell")
    expect(marketing).toContain("task: deny")
    expect(ciso).toContain("# CISO — Soul")
    expect(ciso).toContain("72 hours")
    expect(ciso).toContain("write: deny")
    expect(ciso).toContain("edit: deny")
    expect(ciso).toContain("apply_patch: deny")
    expect(ciso).toContain("bounded durable-artifact writer")
    expect(ciso).not.toContain("append via shell")
    expect(fullstack).toContain("# Fullstack Wunderkind — Soul")
    expect(fullstack).not.toContain("write: deny")
    expect(fullstack).not.toContain("edit: deny")
    expect(fullstack).not.toContain("apply_patch: deny")
    expect(fullstack).not.toContain("task: deny")
  })

  it("renders all registered slash commands into generated markdown via a compact eager index", () => {
    for (const [agentId, registry] of Object.entries(RETAINED_AGENT_SLASH_COMMANDS)) {
      const definition = WUNDERKIND_AGENT_DEFINITIONS.find((item) => item.id === agentId)
      if (!definition) {
        throw new Error(`Expected agent definition for ${agentId}`)
      }
      const markdown = renderNativeAgentMarkdown(definition)
      expect(markdown).toContain("Every slash command must support a `--help` form.")

      for (const command of registry.commands) {
        expect(markdown).toContain(command.command)
        expect(markdown).not.toContain(`### \`${command.command}\``)
      }
    }
  })

  it("renders retained native command markdown as subtask commands", () => {
    for (const command of getGeneratedRetainedNativeCommands()) {
      const markdown = renderGeneratedRetainedNativeCommandMarkdown(command)
      expect(markdown).toContain("subtask: true")
    }
  })

  it("keeps generated agent and retained command markdown free of runtime-owned sentinels", () => {
    for (const definition of WUNDERKIND_AGENT_DEFINITIONS) {
      const markdown = renderNativeAgentMarkdown(definition)

      for (const sentinel of RUNTIME_SENTINELS) {
        expect(markdown).not.toContain(sentinel)
      }
    }

    for (const command of getGeneratedRetainedNativeCommands()) {
      const markdown = renderGeneratedRetainedNativeCommandMarkdown(command)

      for (const sentinel of RUNTIME_SENTINELS) {
        expect(markdown).not.toContain(sentinel)
      }
    }
  })

  it("tracks delegation contract coverage in generated agent markdown", () => {
    const TASK_CAPABLE = ["product-wunderkind", "fullstack-wunderkind", "ciso"] as const
    const TASK_DENIED = ["marketing-wunderkind", "creative-director", "legal-counsel"] as const

    for (const agent of TASK_CAPABLE) {
      const markdown = readFileSync(join(AGENTS_DIR, `${agent}.md`), "utf-8")
      expect(markdown).toContain("## Delegation Contract")
    }

    for (const agent of TASK_DENIED) {
      const markdown = readFileSync(join(AGENTS_DIR, `${agent}.md`), "utf-8")
      expect(markdown).not.toContain("## Delegation Contract")
    }
  })
})
