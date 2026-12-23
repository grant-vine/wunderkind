// Run after bun run build. All installs are in fresh temporary consumer projects.
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const project = fileURLToPath(new URL("../", import.meta.url))
const temporary = mkdtempSync(join(realpathSync(tmpdir()), "wk-consumers-"))
function command(cwd, program, args, options = {}) {
  return execFileSync(program, args, { cwd, encoding: "utf8", timeout: 120_000, ...options })
}

try {
  const tarball = command(project, "npm", ["pack", "--ignore-scripts", "--silent", "--pack-destination", temporary]).trim()
  const legacy = command(temporary, "npm", ["pack", "--ignore-scripts", "--silent", "zod@4.1.8"]).trim()
  const bytes = readFileSync(join(temporary, legacy))
  if (createHash("sha512").update(bytes).digest("base64") !== "5R1P+WwQqmmMIEACyzSvo4JXHY5WiAFHRMg+zBZKgKS+Q1viRa0C1hmUKtHltoIFKtIdki3pRxkmpP74jnNYHQ==") {
    throw new Error("Unexpected V1 schema fixture")
  }
  command(temporary, "tar", ["-xzf", "-"], { input: bytes })
  for (const manager of ["npm", "bun"]) {
    const cwd = join(temporary, manager)
    mkdirSync(cwd)
    writeFileSync(join(cwd, "package.json"), JSON.stringify({ private: true, dependencies: {
      "@grant-vine/wunderkind": "file:../" + tarball,
    } }))
    command(cwd, manager, ["install", "--ignore-scripts"], { stdio: "inherit" })
    command(cwd, manager, ["audit"], { stdio: "inherit" })
    if (manager === "npm") command(cwd, manager, ["ls", "--all"])
    writeFileSync(join(cwd, "verify.mjs"), `
import assert from "node:assert/strict"
import plugin from "@grant-vine/wunderkind"
import { z as legacy } from "../package/index.js"
import { z } from "zod"
assert.equal(plugin.id, "wunderkind")
assert.equal(typeof plugin.setup, "function")
const tool = (await plugin.server()).tool.wunderkind_write_artifact
for (const converter of [legacy, z]) {
  const args = converter.object(tool.args)
  assert.deepEqual(converter.toJSONSchema(args).properties.relativePath, { type: "string", minLength: 1 })
  assert.equal(args.safeParse({ relativePath: "", content: "x" }).success, false)
  assert.equal(args.safeParse({ relativePath: "ok", content: "" }).success, true)
}
`)
    for (const runtime of [process.execPath, "bun"]) command(cwd, runtime, ["verify.mjs"], { stdio: "inherit" })
    command(cwd, process.execPath, ["node_modules/@grant-vine/wunderkind/bin/wunderkind.js", "codex", "doctor", "--help"])
    console.log(manager, "packed plugin and CLI passed")
  }
} finally {
  rmSync(temporary, { recursive: true, force: true })
}
