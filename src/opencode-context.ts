// Keep published declarations usable without installing either host SDK.
// The entrypoint checks these minimum capabilities against both pinned SDKs.
export interface ArtifactContext {
  directory: string
  metadata(value: { title: string; metadata: Record<string, unknown> }): void
}

interface Request {
  sessionID: string
  model: { id: string }
  system: { type: "text"; text: string }[]
  messages: unknown[]
}

interface Events {
  context: Request
  compaction: Request
  prompt: { sessionID: string; messageID: string; prompt: { text: string } }
}

interface Evaluation {
  action: string
  agent?: string
  resources: readonly string[]
  metadata?: Record<string, unknown>
  effect: "allow" | "ask" | "deny"
}

interface Editor {
  add(tool: {
    name: string
    description: string
    input: Record<string, unknown>
    execute(input: unknown, context: { sessionID: string }): Promise<{ content: string; metadata: Record<string, unknown> }>
  }): void
}

export interface OpenCodeContext {
  session: {
    get(input: { sessionID: string }): Promise<{ location: { directory: string } }>
    hook<K extends keyof Events>(name: K, handler: (event: Events[K]) => Promise<void>): Promise<unknown>
  }
  permission: { hook(name: "evaluate", handler: (event: Evaluation) => void): Promise<unknown> }
  tool: { transform(handler: (editor: Editor) => void): Promise<unknown> }
}
