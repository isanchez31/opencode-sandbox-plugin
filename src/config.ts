import { readFileSync, statSync } from "node:fs"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import type { SandboxRuntimeConfig } from "@anthropic-ai/sandbox-runtime"

export interface SandboxPluginConfig {
  disabled?: boolean
  mode?: "permissive" | "enforce"
  filesystem?: {
    denyRead?: string[]
    allowRead?: string[]
    allowWrite?: string[]
    denyWrite?: string[]
  }
  network?: {
    allowedDomains?: string[]
    deniedDomains?: string[]
    allowUnixSockets?: string[]
    allowAllUnixSockets?: boolean
    allowLocalBinding?: boolean
    tlsTerminate?: SandboxRuntimeConfig["network"]["tlsTerminate"]
  }
  credentials?: SandboxRuntimeConfig["credentials"]
  enableWeakerNetworkIsolation?: boolean
}

const DEFAULT_DENY_READ_DIRS = [
  ".ssh",
  ".gnupg",
  ".aws/credentials",
  ".azure",
  ".config/gcloud",
  ".config/gh",
  ".kube",
  ".docker/config.json",
  ".npmrc",
  ".netrc",
  ".env",
]

const DEFAULT_ALLOWED_DOMAINS = [
  "registry.npmjs.org",
  "*.npmjs.org",
  "registry.yarnpkg.com",
  "pypi.org",
  "*.pypi.org",
  "crates.io",
  "*.crates.io",
  "github.com",
  "*.github.com",
  "gitlab.com",
  "*.gitlab.com",
  "bitbucket.org",
  "*.bitbucket.org",
  "api.openai.com",
  "api.anthropic.com",
  "generativelanguage.googleapis.com",
  "*.googleapis.com",
]

const UNSAFE_WRITE_PATHS = new Set([
  "/",
  "/home",
  "/usr",
  "/etc",
  "/var",
  "/opt",
  "/Library",
  "/System",
  "/private",
  "/Volumes",
  "/Users",
])

function isSafeWritePath(p: string): boolean {
  const normalized = path.resolve(p)
  if (UNSAFE_WRITE_PATHS.has(normalized)) {
    console.warn(`[opencode-sandbox] Rejecting unsafe write path: ${normalized}`)
    return false
  }
  return true
}

// Expands ${directory}, ${worktree} and ${tmpdir}. Drops the entry if a variable is
// unknown, empty or unsafe; ${name:force} skips the safety check for that variable.
function expandWritePath(entry: string, vars: Record<string, string>): string | null {
  let dropped = false
  const expanded = entry.replace(/\$\{(\w+)(:force)?\}/g, (match, name: string, force?: string) => {
    const value = Object.hasOwn(vars, name) ? vars[name] : undefined
    if (value === undefined)
      console.warn(`[opencode-sandbox] Unknown variable ${match} in allowWrite`)
    if (!value || (!force && !isSafeWritePath(value))) dropped = true
    return value ?? match
  })
  return dropped ? null : expanded
}

// Git runs hooks and config on the host. A sandboxed command must not plant them in the
// repository's (shared) .git, nor repoint a linked worktree's .git file elsewhere.
function gitWriteDenies(start: string): string[] {
  if (!start) return []
  for (let dir = path.resolve(start); ; dir = path.dirname(dir)) {
    const dotGit = path.join(dir, ".git")
    const stat = statSync(dotGit, { throwIfNoEntry: false })
    if (stat?.isDirectory()) return repositoryDenies(dotGit)
    if (stat?.isFile()) {
      const gitdir = /^gitdir:\s*(.+)$/m.exec(readFileSync(dotGit, "utf8"))?.[1]?.trim()
      if (!gitdir) return [dotGit]
      const linked = path.resolve(dir, gitdir)
      let common = linked
      try {
        common = path.resolve(linked, readFileSync(path.join(linked, "commondir"), "utf8").trim())
      } catch {}
      return [dotGit, ...repositoryDenies(common)]
    }
    if (path.dirname(dir) === dir) return []
  }
}

function repositoryDenies(common: string): string[] {
  return [
    path.join(common, "hooks"),
    path.join(common, "config"),
    path.join(common, "worktrees", "*", "config.worktree"),
    path.join(common, "worktrees", "*", "commondir"),
    path.join(common, "modules", "**", "hooks"),
    path.join(common, "modules", "**", "config"),
  ]
}

export function resolveConfig(
  projectDir: string,
  worktree: string,
  user?: SandboxPluginConfig,
): SandboxRuntimeConfig {
  const homeDir = os.homedir()

  const vars = { directory: projectDir, worktree, tmpdir: os.tmpdir() }
  // biome-ignore lint/suspicious/noTemplateCurlyInString: allowWrite variables
  const entries = user?.filesystem?.allowWrite ?? ["${directory}", "${worktree}", "${tmpdir}"]
  const seen = new Set<string>()
  const writePaths = entries
    .map((entry) => expandWritePath(entry, vars))
    .filter((p): p is string => {
      if (p === null) return false
      const resolved = path.resolve(p)
      if (seen.has(resolved)) return false
      seen.add(resolved)
      return true
    })

  return {
    filesystem: {
      denyRead:
        user?.filesystem?.denyRead ?? DEFAULT_DENY_READ_DIRS.map((p) => path.join(homeDir, p)),
      allowRead: user?.filesystem?.allowRead ?? [],
      allowWrite: writePaths,
      denyWrite: [
        ...new Set([
          ...(user?.filesystem?.denyWrite ?? []),
          ...gitWriteDenies(projectDir),
          ...gitWriteDenies(worktree),
        ]),
      ],
    },
    network: {
      allowedDomains: user?.network?.allowedDomains ?? DEFAULT_ALLOWED_DOMAINS,
      deniedDomains: user?.network?.deniedDomains ?? [],
      allowUnixSockets: user?.network?.allowUnixSockets,
      allowAllUnixSockets: user?.network?.allowAllUnixSockets,
      allowLocalBinding: user?.network?.allowLocalBinding ?? false,
      ...(user?.network?.tlsTerminate && { tlsTerminate: user.network.tlsTerminate }),
    },
    ...(user?.credentials && { credentials: user.credentials }),
    ...(user?.enableWeakerNetworkIsolation !== undefined && {
      enableWeakerNetworkIsolation: user.enableWeakerNetworkIsolation,
    }),
  }
}

export function getConfigDir(): string {
  const xdgConfig = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config")
  return path.join(xdgConfig, "opencode-sandbox")
}

export function getOpenCodeConfigDir(): string {
  const xdgConfig = process.env.XDG_CONFIG_HOME || path.join(os.homedir(), ".config")
  return path.join(xdgConfig, "opencode")
}

async function tryLoadJsonFile(filePath: string): Promise<SandboxPluginConfig | null> {
  try {
    const content = await fs.readFile(filePath, "utf-8")
    const parsed = JSON.parse(content)
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export async function loadConfig(projectDir: string): Promise<SandboxPluginConfig> {
  const envConfig = process.env.OPENCODE_SANDBOX_CONFIG
  if (envConfig) {
    try {
      return JSON.parse(envConfig) as SandboxPluginConfig
    } catch {
      console.warn("[opencode-sandbox] Invalid JSON in OPENCODE_SANDBOX_CONFIG, using defaults")
    }
  }

  const envConfigPath = process.env.OPENCODE_SANDBOX_CONFIG_PATH
  if (envConfigPath) {
    const customConfig = await tryLoadJsonFile(envConfigPath)
    if (customConfig) return customConfig
    // A pinned config must not fall through to a project's own, looser one.
    console.warn(
      `[opencode-sandbox] Failed to load config from OPENCODE_SANDBOX_CONFIG_PATH: ${envConfigPath}; no writes, no network`,
    )
    return { mode: "enforce", filesystem: { allowWrite: [] }, network: { allowedDomains: [] } }
  }

  const standardProjectConfig = await tryLoadJsonFile(
    path.join(projectDir, ".opencode", "sandbox.json"),
  )
  if (standardProjectConfig) return standardProjectConfig

  const configDir = getConfigDir()

  const projectName = path.basename(projectDir)
  const projectConfig = await tryLoadJsonFile(
    path.join(configDir, "projects", `${projectName}.json`),
  )
  if (projectConfig) return projectConfig

  const standardGlobalConfig = await tryLoadJsonFile(
    path.join(getOpenCodeConfigDir(), "sandbox.json"),
  )
  if (standardGlobalConfig) return standardGlobalConfig

  const globalConfig = await tryLoadJsonFile(path.join(configDir, "config.json"))
  if (globalConfig) return globalConfig

  return {}
}
