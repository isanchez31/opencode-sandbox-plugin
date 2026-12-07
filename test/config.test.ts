import { afterAll, beforeAll, beforeEach, describe, expect, test } from "bun:test"
import { execFileSync } from "node:child_process"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import {
  getConfigDir,
  getOpenCodeConfigDir,
  loadConfig,
  resolveConfig,
  type SandboxPluginConfig,
} from "../src/config"

const PROJECT_DIR = `/tmp/test-project-sandbox-${process.pid}`
const CONFIG_DIR = `/tmp/test-sandbox-config-${process.pid}`
const WORKTREE = PROJECT_DIR

describe("resolveConfig", () => {
  test("returns sensible defaults when no user config", () => {
    const config = resolveConfig(PROJECT_DIR, WORKTREE)

    // Filesystem
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".ssh"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".gnupg"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".aws/credentials"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".azure"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".config/gcloud"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".config/gh"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".kube"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".docker/config.json"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".npmrc"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".netrc"))
    expect(config.filesystem?.denyRead).toContain(path.join(os.homedir(), ".env"))
    expect(config.filesystem?.allowRead).toEqual([])
    expect(config.filesystem?.allowWrite).toContain(PROJECT_DIR)
    expect(config.filesystem?.allowWrite).toContain(os.tmpdir())
    expect(config.filesystem?.denyWrite).toEqual([])

    // Network
    expect(config.network?.allowedDomains).toContain("registry.npmjs.org")
    expect(config.network?.allowedDomains).toContain("github.com")
    expect(config.network?.allowedDomains).toContain("api.openai.com")
    expect(config.network?.allowedDomains).toContain("api.anthropic.com")
    expect(config.network?.allowLocalBinding).toBe(false)
    expect(config.network?.deniedDomains).toEqual([])
  })

  test("user filesystem config overrides defaults", () => {
    const user: SandboxPluginConfig = {
      filesystem: {
        denyRead: ["/custom/secret"],
        allowRead: ["/custom/secret.pub"],
        allowWrite: ["/custom/output"],
        denyWrite: ["/custom/no-write"],
      },
    }
    const config = resolveConfig(PROJECT_DIR, WORKTREE, user)

    expect(config.filesystem?.denyRead).toEqual(["/custom/secret"])
    expect(config.filesystem?.allowRead).toEqual(["/custom/secret.pub"])
    expect(config.filesystem?.allowWrite).toEqual(["/custom/output"])
    expect(config.filesystem?.denyWrite).toEqual(["/custom/no-write"])
  })

  test("user network config overrides defaults", () => {
    const user: SandboxPluginConfig = {
      network: {
        allowedDomains: ["my-api.internal.com"],
        deniedDomains: ["evil.com"],
      },
    }
    const config = resolveConfig(PROJECT_DIR, WORKTREE, user)

    expect(config.network?.allowedDomains).toEqual(["my-api.internal.com"])
    expect(config.network?.deniedDomains).toEqual(["evil.com"])
  })

  test("partial user config keeps other defaults", () => {
    const user: SandboxPluginConfig = {
      filesystem: {
        denyRead: ["/only-this"],
        allowRead: ["/except-this"],
      },
    }
    const config = resolveConfig(PROJECT_DIR, WORKTREE, user)

    // overridden
    expect(config.filesystem?.denyRead).toEqual(["/only-this"])
    expect(config.filesystem?.allowRead).toEqual(["/except-this"])
    // defaults kept
    expect(config.filesystem?.allowWrite).toContain(PROJECT_DIR)
    expect(config.network?.allowedDomains).toContain("github.com")
  })

  test("includes both projectDir and worktree in allowWrite", () => {
    const config = resolveConfig("/project", "/worktree")
    expect(config.filesystem?.allowWrite).toContain("/project")
    expect(config.filesystem?.allowWrite).toContain("/worktree")
  })

  test("rejects root path '/' as worktree to prevent sandbox bypass", () => {
    const config = resolveConfig("/project", "/")
    expect(config.filesystem?.allowWrite).toContain("/project")
    expect(config.filesystem?.allowWrite).not.toContain("/")
  })

  test("rejects unsafe broad paths from allowWrite", () => {
    const config = resolveConfig("/home", "/usr")
    expect(config.filesystem?.allowWrite).not.toContain("/home")
    expect(config.filesystem?.allowWrite).not.toContain("/usr")
  })

  test("rejects macOS system paths from allowWrite", () => {
    for (const unsafePath of ["/Library", "/System", "/private", "/Volumes", "/Users"]) {
      const config = resolveConfig(unsafePath, "/project")
      expect(config.filesystem?.allowWrite).not.toContain(unsafePath)
    }
  })

  test("deduplicates identical projectDir and worktree", () => {
    const config = resolveConfig("/project", "/project")
    const writeList = config.filesystem?.allowWrite ?? []
    const projectCount = writeList.filter((p) => p === "/project").length
    expect(projectCount).toBe(1)
  })

  test("expands variables in allowWrite", () => {
    const user: SandboxPluginConfig = {
      filesystem: { allowWrite: ["${directory}", "${worktree}/.cache", "${tmpdir}", "/extra"] },
    }
    const config = resolveConfig("/project", "/repo", user)
    expect(config.filesystem?.allowWrite).toEqual([
      "/project",
      "/repo/.cache",
      os.tmpdir(),
      "/extra",
    ])
  })

  test("drops variables with unsafe, empty or unknown values unless forced", () => {
    const user: SandboxPluginConfig = {
      filesystem: {
        allowWrite: [
          "${worktree}/a",
          "${worktree:force}",
          "${nope}",
          "${toString}",
          "${directory}",
        ],
      },
    }
    expect(resolveConfig("", "/", user).filesystem?.allowWrite).toEqual(["/"])
  })

  test("handles unix socket config", () => {
    const user: SandboxPluginConfig = {
      network: {
        allowUnixSockets: ["/var/run/docker.sock"],
        allowAllUnixSockets: false,
      },
    }
    const config = resolveConfig(PROJECT_DIR, WORKTREE, user)

    expect(config.network?.allowUnixSockets).toEqual(["/var/run/docker.sock"])
    expect(config.network?.allowAllUnixSockets).toBe(false)
  })

  test("S13 passes tlsTerminate, credentials and enableWeakerNetworkIsolation through", () => {
    const credentials = {
      envVars: [{ name: "GITLAB_TOKEN", mode: "mask" as const, injectHosts: ["gitlab.example"] }],
    }
    const config = resolveConfig(PROJECT_DIR, WORKTREE, {
      network: { allowedDomains: ["gitlab.example"], tlsTerminate: {} },
      credentials,
      enableWeakerNetworkIsolation: true,
    })

    expect(config.network?.tlsTerminate).toEqual({})
    expect(config.credentials).toEqual(credentials)
    expect(config.enableWeakerNetworkIsolation).toBe(true)
  })

  test("S13 leaves them out when not configured", () => {
    const config = resolveConfig(PROJECT_DIR, WORKTREE, {})
    expect("tlsTerminate" in (config.network ?? {})).toBe(false)
    expect("credentials" in config).toBe(false)
    expect("enableWeakerNetworkIsolation" in config).toBe(false)
  })
})

describe("S15 git write protection", () => {
  const git = (cwd: string, ...args: string[]) =>
    execFileSync("git", ["-c", "init.defaultBranch=main", ...args], { cwd, stdio: "pipe" })
  let root: string
  let main: string
  let worktree: string
  let common: string

  beforeAll(async () => {
    root = await fs.realpath(await fs.mkdtemp(path.join(os.tmpdir(), "sandbox-git-")))
    main = path.join(root, "main")
    worktree = path.join(root, "wt")
    common = path.join(main, ".git")
    await fs.mkdir(main)
    git(main, "init", "-q")
    git(
      main,
      "-c",
      "user.name=t",
      "-c",
      "user.email=t@t",
      "commit",
      "-q",
      "--allow-empty",
      "-m",
      "x",
    )
    git(main, "worktree", "add", "-q", worktree, "-b", "wt")
    await fs.mkdir(path.join(worktree, "sub"))
  })

  afterAll(async () => {
    await fs.rm(root, { recursive: true, force: true })
  })

  const shared = () => [
    path.join(common, "hooks"),
    path.join(common, "config"),
    path.join(common, "worktrees", "*", "config.worktree"),
    path.join(common, "worktrees", "*", "commondir"),
    path.join(common, "modules", "**", "hooks"),
    path.join(common, "modules", "**", "config"),
  ]

  test("in a linked worktree: the main repo's hooks and config, and the worktree's .git file", () => {
    const denyWrite = resolveConfig(worktree, worktree).filesystem?.denyWrite
    expect(denyWrite).toEqual([path.join(worktree, ".git"), ...shared()])
  })

  test("from a subdirectory of the worktree, and after the user's own denies", () => {
    const user: SandboxPluginConfig = { filesystem: { denyWrite: ["/custom/no-write"] } }
    const denyWrite = resolveConfig(path.join(worktree, "sub"), worktree, user).filesystem
      ?.denyWrite
    expect(denyWrite).toEqual(["/custom/no-write", path.join(worktree, ".git"), ...shared()])
  })

  test("in the main checkout: its hooks and config, not the whole .git", () => {
    const denyWrite = resolveConfig(main, main).filesystem?.denyWrite
    expect(denyWrite).toEqual(shared())
  })

  test("both the directory's and the worktree's repositories", () => {
    const denyWrite = resolveConfig(worktree, main).filesystem?.denyWrite
    expect(denyWrite).toEqual([path.join(worktree, ".git"), ...shared()])
  })

  test("nothing outside a repository", () => {
    expect(resolveConfig(root, root).filesystem?.denyWrite).toEqual([])
  })
})

describe("getConfigDir", () => {
  test("uses XDG_CONFIG_HOME when set", () => {
    process.env.XDG_CONFIG_HOME = "/custom/config"
    expect(getConfigDir()).toBe("/custom/config/opencode-sandbox")
    delete process.env.XDG_CONFIG_HOME
  })

  test("falls back to ~/.config when XDG_CONFIG_HOME is not set", () => {
    delete process.env.XDG_CONFIG_HOME
    expect(getConfigDir()).toBe(path.join(os.homedir(), ".config", "opencode-sandbox"))
  })
})

describe("getOpenCodeConfigDir", () => {
  test("uses XDG_CONFIG_HOME when set", () => {
    process.env.XDG_CONFIG_HOME = "/custom/config"
    expect(getOpenCodeConfigDir()).toBe("/custom/config/opencode")
    delete process.env.XDG_CONFIG_HOME
  })

  test("falls back to ~/.config when XDG_CONFIG_HOME is not set", () => {
    delete process.env.XDG_CONFIG_HOME
    expect(getOpenCodeConfigDir()).toBe(path.join(os.homedir(), ".config", "opencode"))
  })
})

describe("loadConfig", () => {
  const sandboxConfigDir = path.join(CONFIG_DIR, "opencode-sandbox")
  const projectName = path.basename(PROJECT_DIR)

  beforeEach(async () => {
    delete process.env.OPENCODE_SANDBOX_CONFIG
    delete process.env.OPENCODE_SANDBOX_CONFIG_PATH
    process.env.XDG_CONFIG_HOME = CONFIG_DIR
    await fs.rm(CONFIG_DIR, { recursive: true, force: true })
    await fs.rm(PROJECT_DIR, { recursive: true, force: true })
    await fs.mkdir(path.join(sandboxConfigDir, "projects"), { recursive: true })
    await fs.mkdir(PROJECT_DIR, { recursive: true })
  })

  afterAll(async () => {
    delete process.env.XDG_CONFIG_HOME
    delete process.env.OPENCODE_SANDBOX_CONFIG
    delete process.env.OPENCODE_SANDBOX_CONFIG_PATH
    await fs.rm(CONFIG_DIR, { recursive: true, force: true })
    await fs.rm(PROJECT_DIR, { recursive: true, force: true })
  })

  test("returns empty config when no file and no env var", async () => {
    const config = await loadConfig(PROJECT_DIR)
    expect(config).toEqual({})
  })

  test("loads config from OPENCODE_SANDBOX_CONFIG env var", async () => {
    process.env.OPENCODE_SANDBOX_CONFIG = JSON.stringify({
      disabled: false,
      mode: "enforce",
      filesystem: { denyRead: ["/secret"], allowRead: ["/secret.pub"] },
    })
    const config = await loadConfig(PROJECT_DIR)
    expect(config.disabled).toBe(false)
    expect(config.mode).toBe("enforce")
    expect(config.filesystem?.denyRead).toEqual(["/secret"])
    expect(config.filesystem?.allowRead).toEqual(["/secret.pub"])
  })

  test("loads config from OPENCODE_SANDBOX_CONFIG_PATH env var", async () => {
    const customConfigPath = path.join(CONFIG_DIR, "custom-sandbox.json")
    await fs.writeFile(
      customConfigPath,
      JSON.stringify({ filesystem: { denyRead: ["/from-path"] } }),
    )
    process.env.OPENCODE_SANDBOX_CONFIG_PATH = customConfigPath
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-path"])
  })

  test("OPENCODE_SANDBOX_CONFIG takes priority over OPENCODE_SANDBOX_CONFIG_PATH", async () => {
    const customConfigPath = path.join(CONFIG_DIR, "custom-sandbox.json")
    await fs.writeFile(
      customConfigPath,
      JSON.stringify({ filesystem: { denyRead: ["/from-path"] } }),
    )
    process.env.OPENCODE_SANDBOX_CONFIG_PATH = customConfigPath
    process.env.OPENCODE_SANDBOX_CONFIG = JSON.stringify({
      filesystem: { denyRead: ["/from-env"] },
    })
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-env"])
  })

  test("OPENCODE_SANDBOX_CONFIG_PATH takes priority over per-project config", async () => {
    const customConfigPath = path.join(CONFIG_DIR, "custom-sandbox.json")
    await fs.writeFile(
      customConfigPath,
      JSON.stringify({ filesystem: { denyRead: ["/from-path"] } }),
    )
    process.env.OPENCODE_SANDBOX_CONFIG_PATH = customConfigPath
    await fs.mkdir(path.join(PROJECT_DIR, ".opencode"), { recursive: true })
    await fs.writeFile(
      path.join(PROJECT_DIR, ".opencode", "sandbox.json"),
      JSON.stringify({ filesystem: { denyRead: ["/from-project"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-path"])
  })

  test("loads standard per-project config from .opencode/sandbox.json", async () => {
    await fs.mkdir(path.join(PROJECT_DIR, ".opencode"), { recursive: true })
    await fs.writeFile(
      path.join(PROJECT_DIR, ".opencode", "sandbox.json"),
      JSON.stringify({ network: { allowedDomains: ["standard-project.com"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.network?.allowedDomains).toEqual(["standard-project.com"])
  })

  test("standard per-project config takes priority over legacy project config", async () => {
    await fs.mkdir(path.join(PROJECT_DIR, ".opencode"), { recursive: true })
    await fs.writeFile(
      path.join(PROJECT_DIR, ".opencode", "sandbox.json"),
      JSON.stringify({ filesystem: { denyRead: ["/from-standard-project"] } }),
    )
    await fs.writeFile(
      path.join(sandboxConfigDir, "projects", `${projectName}.json`),
      JSON.stringify({ filesystem: { denyRead: ["/from-legacy-project"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-standard-project"])
  })

  test("loads per-project config", async () => {
    await fs.writeFile(
      path.join(sandboxConfigDir, "projects", `${projectName}.json`),
      JSON.stringify({ network: { allowedDomains: ["example.com"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.network?.allowedDomains).toEqual(["example.com"])
  })

  test("loads standard global config from opencode/sandbox.json", async () => {
    const openCodeConfigDir = path.join(CONFIG_DIR, "opencode")
    await fs.mkdir(openCodeConfigDir, { recursive: true })
    await fs.writeFile(
      path.join(openCodeConfigDir, "sandbox.json"),
      JSON.stringify({ filesystem: { denyRead: ["/from-standard-global"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-standard-global"])
  })

  test("standard global config takes priority over legacy global config", async () => {
    const openCodeConfigDir = path.join(CONFIG_DIR, "opencode")
    await fs.mkdir(openCodeConfigDir, { recursive: true })
    await fs.writeFile(
      path.join(openCodeConfigDir, "sandbox.json"),
      JSON.stringify({ filesystem: { denyRead: ["/from-standard-global"] } }),
    )
    await fs.writeFile(
      path.join(sandboxConfigDir, "config.json"),
      JSON.stringify({ filesystem: { denyRead: ["/from-legacy-global"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-standard-global"])
  })

  test("loads global config", async () => {
    await fs.writeFile(
      path.join(sandboxConfigDir, "config.json"),
      JSON.stringify({ filesystem: { denyRead: ["/global-secret"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/global-secret"])
  })

  test("env var takes priority over per-project config", async () => {
    process.env.OPENCODE_SANDBOX_CONFIG = JSON.stringify({
      filesystem: { denyRead: ["/from-env"] },
    })
    await fs.writeFile(
      path.join(sandboxConfigDir, "projects", `${projectName}.json`),
      JSON.stringify({ filesystem: { denyRead: ["/from-project"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-env"])
  })

  test("per-project config takes priority over global config", async () => {
    await fs.writeFile(
      path.join(sandboxConfigDir, "projects", `${projectName}.json`),
      JSON.stringify({ filesystem: { denyRead: ["/from-project"] } }),
    )
    await fs.writeFile(
      path.join(sandboxConfigDir, "config.json"),
      JSON.stringify({ filesystem: { denyRead: ["/from-global"] } }),
    )
    const config = await loadConfig(PROJECT_DIR)
    expect(config.filesystem?.denyRead).toEqual(["/from-project"])
  })

  test("handles invalid JSON in env var gracefully", async () => {
    process.env.OPENCODE_SANDBOX_CONFIG = "not-valid-json"
    const config = await loadConfig(PROJECT_DIR)
    expect(config).toEqual({})
  })

  const lockedDown = {
    mode: "enforce",
    filesystem: { allowWrite: [] },
    network: { allowedDomains: [] },
  }

  test("S14 invalid JSON in OPENCODE_SANDBOX_CONFIG_PATH fails closed", async () => {
    const customConfigPath = path.join(CONFIG_DIR, "broken.json")
    await fs.writeFile(customConfigPath, "broken{json")
    process.env.OPENCODE_SANDBOX_CONFIG_PATH = customConfigPath
    const config = await loadConfig(PROJECT_DIR)
    expect(config).toEqual(lockedDown)
  })

  test("S14 a pinned config that isn't a JSON object fails closed", async () => {
    const customConfigPath = path.join(CONFIG_DIR, "array.json")
    await fs.writeFile(customConfigPath, "[]")
    process.env.OPENCODE_SANDBOX_CONFIG_PATH = customConfigPath
    expect(await loadConfig(PROJECT_DIR)).toEqual(lockedDown)
  })

  test("S14 a missing pinned config fails closed instead of loading the project's", async () => {
    await fs.mkdir(path.join(PROJECT_DIR, ".opencode"), { recursive: true })
    await fs.writeFile(
      path.join(PROJECT_DIR, ".opencode", "sandbox.json"),
      JSON.stringify({ disabled: true }),
    )
    process.env.OPENCODE_SANDBOX_CONFIG_PATH = path.join(CONFIG_DIR, "missing.json")
    const config = await loadConfig(PROJECT_DIR)
    expect(config).toEqual(lockedDown)
  })

  test("handles invalid JSON in file gracefully", async () => {
    await fs.writeFile(path.join(sandboxConfigDir, "config.json"), "broken{json")
    const config = await loadConfig(PROJECT_DIR)
    expect(config).toEqual({})
  })
})
