import { z } from "zod"
import { writeDurableArtifact } from "./artifact-writer.js"
import { readWunderkindConfig } from "./cli/config-manager/index.js"

export const artifactDescription =
  "Append durable memory only inside protected Wunderkind lanes such as .omo/notepads or .omo/evidence. Use normal Write/Edit for ordinary repo files, docs-output, DESIGN.md, Stitch files, and planning files."

// V1's Zod 4.1 converter reads an older constraint representation. Supply its
// minimum on a fresh schema. A chained .min() has a parent which that converter
// follows instead. Keep the real validator independent of the compatibility hint.
const relativePath = new z.ZodString({ type: "string", checks: [z.minLength(1)] })
relativePath._zod.bag.minimum = 1
export const artifactInput = z.strictObject({ relativePath, content: z.string() })

export function executeArtifact(input: unknown, directory: string) {
  const args = artifactInput.parse(input)
  const docsPath = readWunderkindConfig()?.docsPath
  const result = writeDurableArtifact(args, directory, typeof docsPath === "string" ? { docsPath } : undefined)
  return {
    title: `Durable artifact written: ${result.relativePath}`,
    metadata: { path: result.relativePath, created: result.created, mode: "append" },
    content: `Durable artifact written to ${result.relativePath}`,
  }
}
