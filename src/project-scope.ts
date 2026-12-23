import { AsyncLocalStorage } from "node:async_hooks"

// A V2 host may serve multiple locations concurrently in the same process.
const project = new AsyncLocalStorage<string>()

export function projectDirectory(): string {
  return project.getStore() ?? process.cwd()
}

export function inProject<T>(directory: string, operation: () => T): T {
  return project.run(directory, operation)
}
