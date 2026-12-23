import { spawnSync } from "node:child_process"
import { createHash } from "node:crypto"
import { lstatSync, mkdtempSync, readFileSync, realpathSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { isAbsolute, join } from "node:path"
import { PolicyTransactionError, safePolicyPath } from "./policy-transaction.js"

// The archive is supplied explicitly. Neither doctor nor install acquires or
// installs upstream software. Verify the exact bytes passed to the extractor.
const archives = new Map([
  ["01c7Sqmoa0ZepREO/3tAsRb4QkcA1H+LheOJVO0Z9MxCVRs9FPk2fGvIFrtkGhMgHkkyYqrolPonRb9ZjB4BEQ==", "5.1.70"],
  ["APsLZX2BcVs8V0QmcSX8SDvBBg8jtRvnXdZ+ozDq23vK+tpwEsBk1Z0nYdXaDhnzSF9qSnUqUcOuU+dlTCmckQ==", "5.1.72"],
  ["l0lJrwf9+E5HlAJ/BZocxUmOHDVchXpKCVVml69l7N5Z62J0AkdZYA5mgt1fXEFTFy1K5Q+RXpo4fImfR6nXEQ==", "5.1.164"],
])

export function withPolicyArchive<T>(path: string | undefined, run: (root?: string) => T): T {
  if (path === undefined) return run()
  if (!isAbsolute(path)) throw new PolicyTransactionError("Policy archive path must be absolute")
  safePolicyPath(path)
  const stat = lstatSync(path)
  if (!stat.isFile() || stat.nlink !== 1 || stat.size > 16 * 1024 * 1024) throw new PolicyTransactionError("Unsafe policy archive")
  const bytes = readFileSync(path)
  const version = archives.get(createHash("sha512").update(bytes).digest("base64"))
  if (!version) throw new PolicyTransactionError("Unreviewed LazyCodex policy archive")
  const temporary = mkdtempSync(join(realpathSync(tmpdir()), "wunderkind-policy-source-"))
  try {
    const result = spawnSync("tar", ["-xzf", "-"], {
      cwd: temporary, input: bytes, timeout: 30_000, killSignal: "SIGKILL",
      env: { PATH: process.env.PATH, SystemRoot: process.env.SystemRoot, TMPDIR: temporary, TEMP: temporary, TMP: temporary },
    })
    if (result.error || result.status !== 0) throw new PolicyTransactionError("Cannot extract reviewed policy archive with tar")
    const root = join(temporary, "package")
    const manifest: unknown = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
    if (!manifest || typeof manifest !== "object" || Reflect.get(manifest, "version") !== version) {
      throw new PolicyTransactionError("Policy archive version mismatch")
    }
    return run(root)
  } finally {
    rmSync(temporary, { recursive: true, force: true })
  }
}
