import { describe, expect, it } from "bun:test"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { z } from "zod"
import plugin from "../../src/index.js"
import type { OpenCodeContext } from "../../src/opencode-context.js"
import { withPolicyArchive } from "../../src/cli/codex/policy-archive.js"

type Editor = Parameters<Parameters<OpenCodeContext["tool"]["transform"]>[0]>[0]
type Tool = Parameters<Editor["add"]>[0]

describe("dual OpenCode entrypoint", () => {
  it("publishes the same constraints and validates raw V1 calls before writes", async () => {
    const tool = (await plugin.server()).tool.wunderkind_write_artifact
    const shape = z.object(tool.args)
    expect(z.toJSONSchema(shape).properties?.relativePath).toEqual({ type: "string", minLength: 1 })
    expect(tool.args.relativePath._zod.bag.minimum).toBe(1)
    expect(tool.args.relativePath._zod.parent).toBeUndefined()
    for (const args of [{}, { relativePath: "", content: "" }, { relativePath: "x", content: 42 }]) {
      expect(shape.safeParse(args).success).toBe(false)
      await expect(tool.execute(args, { directory: "/", metadata: () => { throw new Error("unexpected metadata") } })).rejects.toThrow(z.ZodError)
    }
  })

  it("registers V2 hooks once, preserves permission denials and scopes writes to the actual session", async () => {
    const root = mkdtempSync(join(realpathSync(tmpdir()), "wk-v2-"))
    const tools: Tool[] = []
    const hooks = new Map<string, (value: never) => Promise<void> | void>()
    const register = async (name: string, handler: (event: never) => Promise<void> | void) => {
      expect(hooks.has(name)).toBe(false)
      hooks.set(name, handler)
    }
    try {
      const ctx: OpenCodeContext = {
        tool: { async transform(edit) { edit({ add: (tool) => tools.push(tool) }) } },
        permission: { hook: register },
        session: { hook: register, async get({ sessionID }) {
          return { location: { directory: sessionID === "invalid" ? "relative" : join(root, sessionID) } }
        } },
      }
      await plugin.setup(ctx)
      expect(plugin.id).toBe("wunderkind")
      expect([...hooks.keys()].sort()).toEqual(["compaction", "context", "evaluate", "prompt"])
      const tool = tools[0]!
      expect(tool.name).toBe("wunderkind_write_artifact")
      expect(tool.input).toMatchObject({ required: ["relativePath", "content"], properties: { relativePath: { minLength: 1 } } })
      const invoke = async (name: string, value: unknown) => Reflect.apply(hooks.get(name)!, undefined, [value])
      for (const [agent, action, initial, expected] of [
        ["wunderkind:ciso", "bash", "allow", "deny"], ["product-wunderkind", "shell", "ask", "deny"],
        ["fullstack-wunderkind", "bash", "deny", "deny"], ["fullstack-wunderkind", "bash", "ask", "ask"],
      ]) {
        const event = { agent, action, resources: ["rm file"], effect: initial }
        await invoke("evaluate", event)
        expect(event.effect).toBe(expected)
      }
      const relativePath = ".omo/evidence/notes.md"
      await Promise.all(["one", "two"].map(async (sessionID) => {
        const directory = join(root, sessionID)
        mkdirSync(directory)
        const part = { type: "text", text: "Original", metadata: { source: sessionID } }
        const event = { sessionID, system: [part], model: { id: "unchanged" }, messages: [], options: { temperature: 0.2 } }
        const prompt = { sessionID, messageID: "m", prompt: { text: "unchanged" } }
        await invoke("prompt", prompt)
        await invoke("context", event)
        await invoke("compaction", event)
        expect(event.system[0]).toBe(part)
        expect(event.options.temperature).toBe(0.2)
        expect(event.model.id).toBe("unchanged")
        expect(prompt.prompt.text).toBe("unchanged")
        expect(existsSync(join(directory, ".wunderkind/memory"))).toBe(false)
        await expect(tool.execute({ relativePath: "../escape", content: "x" }, { sessionID })).rejects.toThrow()
        await expect(tool.execute({ relativePath, content: 42 }, { sessionID })).rejects.toThrow()
        const result = await tool.execute({ relativePath, content: sessionID }, { sessionID })
        expect(result.metadata.path).toBe(relativePath)
        expect(readFileSync(join(directory, relativePath), "utf8").trim()).toBe(sessionID)
      }))
      await expect(tool.execute({ relativePath, content: "x" }, { sessionID: "invalid" })).rejects.toThrow("absolute")
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })

  it("refuses changed or relative policy archives before extraction or policy work", () => {
    const root = mkdtempSync(join(realpathSync(tmpdir()), "wk-archive-"))
    try {
      const file = join(root, "changed.tgz")
      writeFileSync(file, "not an approved archive")
      expect(() => withPolicyArchive(file, () => "unexpected")).toThrow("Unreviewed")
      expect(() => withPolicyArchive("relative.tgz", () => "unexpected")).toThrow("absolute")
    } finally {
      rmSync(root, { recursive: true, force: true })
    }
  })
})
