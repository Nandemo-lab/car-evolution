import { readdir, stat } from 'node:fs/promises'
import { resolve, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

// Workers Free static-asset limits, documented at
// https://developers.cloudflare.com/workers/platform/limits/
export const FREE_STATIC_FILE_LIMIT = 20_000
export const STATIC_FILE_SIZE_LIMIT = 25 * 1024 * 1024

export async function auditStaticCapacity(directory, limits = {}) {
  const fileLimit = limits.fileLimit ?? FREE_STATIC_FILE_LIMIT
  const sizeLimit = limits.sizeLimit ?? STATIC_FILE_SIZE_LIMIT
  let count = 0
  let totalBytes = 0
  let largest = { path: '', bytes: 0 }
  const errors = []
  async function walk(folder) {
    for (const entry of await readdir(folder, { withFileTypes: true })) {
      const path = join(folder, entry.name)
      if (entry.isSymbolicLink()) { errors.push(`symlink in release build: ${relative(directory, path)}`); continue }
      if (entry.isDirectory()) { await walk(path); continue }
      if (!entry.isFile()) { errors.push(`non-file in release build: ${relative(directory, path)}`); continue }
      const bytes = (await stat(path)).size
      const name = relative(directory, path)
      count += 1
      totalBytes += bytes
      if (bytes > largest.bytes) largest = { path: name, bytes }
      if (bytes > sizeLimit) errors.push(`static asset exceeds ${sizeLimit} bytes: ${name}`)
    }
  }
  await walk(directory)
  if (count > fileLimit) errors.push(`static asset count exceeds ${fileLimit}: ${count}`)
  return { count, totalBytes, largest, errors }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = await auditStaticCapacity(resolve(process.argv[2] ?? 'dist'))
  console.log(JSON.stringify(result, null, 2))
  if (result.errors.length) process.exitCode = 1
}
