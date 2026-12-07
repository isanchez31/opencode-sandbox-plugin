# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.7.1](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.7.0...v0.7.1) (2026-12-07)


### Fixed

* pass TLS termination and credentials through, protect git metadata, fail closed on an unreadable pinned config ([d5432ea](https://github.com/isanchez31/opencode-sandbox-plugin/commit/d5432ea7300ff557f55d8059a535bba2380dc69b))
* pass TLS termination and credentials through, protect git metadata, fail closed on an unreadable pinned config ([5cc0b83](https://github.com/isanchez31/opencode-sandbox-plugin/commit/5cc0b83a99c7106e6d4989eb1c9db5f768f8a789))

## [0.7.0](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.6.0...v0.7.0) (2026-11-21)


### Added

* add OpenCode V2 plugin support ([46c1563](https://github.com/isanchez31/opencode-sandbox-plugin/commit/46c156322271843996e9579bca0b3523c496cce9))
* add OpenCode V2 plugin support ([fa7c7af](https://github.com/isanchez31/opencode-sandbox-plugin/commit/fa7c7aff2bd6fe4975ab4f1b87aa4e512cf74a86))
* **config:** support variables in allowWrite ([27fcdf0](https://github.com/isanchez31/opencode-sandbox-plugin/commit/27fcdf0bfb29156d24cc277c03ed642a6a76c0d8))
* **config:** support variables in allowWrite ([9da2121](https://github.com/isanchez31/opencode-sandbox-plugin/commit/9da2121d586f0b94bbf5b9ebaf5bb2df59bc6a32)), closes [#94](https://github.com/isanchez31/opencode-sandbox-plugin/issues/94)
* support standard opencode config locations and custom path ([64bf2bf](https://github.com/isanchez31/opencode-sandbox-plugin/commit/64bf2bf5e7fb8636682747dc1f7503f5c0ba4837))
* support standard OpenCode config locations and custom path ([c4722d2](https://github.com/isanchez31/opencode-sandbox-plugin/commit/c4722d2a75fba331e38b2b765e69b861c5b3d45c))

## [0.6.0](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.5.3...v0.6.0) (2026-09-19)


### Added

* add enforce sandbox mode ([0f90308](https://github.com/isanchez31/opencode-sandbox-plugin/commit/0f90308eff932e7552e5cb20a1bcac03cd89ded2))


### Documentation

* update README after repository cleanup ([92734d6](https://github.com/isanchez31/opencode-sandbox-plugin/commit/92734d6f3178cf9b6cce64c6fd3173129b1077a3))

## [0.5.3](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.5.2...v0.5.3) (2026-09-04)


### Fixed

* persist commands through legacy client transport ([fd18d93](https://github.com/isanchez31/opencode-sandbox-plugin/commit/fd18d93cf524f4446579ac0cb7cf34cd4d634566))
* preserve command state through final part update ([7075496](https://github.com/isanchez31/opencode-sandbox-plugin/commit/70754962bf2098c157b86df469556f258d0b3844))
* preserve command state through final update ([6c787aa](https://github.com/isanchez31/opencode-sandbox-plugin/commit/6c787aa07581bed13067d99c3ad9b5ccb903b8db))
* repair repeated terminal part persistence ([54b3527](https://github.com/isanchez31/opencode-sandbox-plugin/commit/54b3527f57193e15b57ec7d0d47d1b7b05abf950))

## [0.5.2](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.5.1...v0.5.2) (2026-08-28)


### Fixed

* clean up sandbox mount points after wrapped commands ([5ba9184](https://github.com/isanchez31/opencode-sandbox-plugin/commit/5ba91840affe1f0a85c34a9390decd13986aecbe))
* clean up sandbox mount points after wrapped commands ([0de7354](https://github.com/isanchez31/opencode-sandbox-plugin/commit/0de73544a7b4234c2bf2e3ba89aec2ce00e6fd3a))
* clean up sandbox mount points when a command is interrupted ([d2da2a5](https://github.com/isanchez31/opencode-sandbox-plugin/commit/d2da2a53f3c99164e242abb265b72d06fa9ac072))
* hide sandbox wrapper from tool history ([25a2167](https://github.com/isanchez31/opencode-sandbox-plugin/commit/25a216779e58887f742ce58d084ae95ae84eed69))
* hide sandbox wrapper from tool history ([47ec059](https://github.com/isanchez31/opencode-sandbox-plugin/commit/47ec059fb58b788c91b39445669a2cbe761aba2f))

## [0.5.1](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.5.0...v0.5.1) (2026-08-13)


### Fixed

* document Windows sandbox limitation ([#76](https://github.com/isanchez31/opencode-sandbox-plugin/issues/76)) ([c65fb80](https://github.com/isanchez31/opencode-sandbox-plugin/commit/c65fb80ff890d789755d15c44225bec989446e99))

## [0.5.0](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.4.0...v0.5.0) (2026-08-13)


### Added

* attribute sandbox violations by command ([#74](https://github.com/isanchez31/opencode-sandbox-plugin/issues/74)) ([cada466](https://github.com/isanchez31/opencode-sandbox-plugin/commit/cada4661f2ea0bce4155b47ea12ee8887efb79eb))

## [0.4.0](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.3.2...v0.4.0) (2026-08-13)


### Added

* enable Windows sandbox support ([#69](https://github.com/isanchez31/opencode-sandbox-plugin/issues/69)) ([7c0074d](https://github.com/isanchez31/opencode-sandbox-plugin/commit/7c0074dfeb20a503d31f2ca963f85991268259f9))


### Fixed

* declare the OpenCode server plugin target ([#68](https://github.com/isanchez31/opencode-sandbox-plugin/issues/68)) ([71f9760](https://github.com/isanchez31/opencode-sandbox-plugin/commit/71f9760ca65cc799d3e7fa37b57ef1b183113466))
* defer sandbox initialization until command execution ([#71](https://github.com/isanchez31/opencode-sandbox-plugin/issues/71)) ([a8a2e86](https://github.com/isanchez31/opencode-sandbox-plugin/commit/a8a2e868805eb5f875c218c6a1b562d98f69f40d))
* use structured OpenCode logging ([#70](https://github.com/isanchez31/opencode-sandbox-plugin/issues/70)) ([f80bd37](https://github.com/isanchez31/opencode-sandbox-plugin/commit/f80bd373307075d4b7cf378c0fd351be558b34df))

## [0.3.2](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.3.1...v0.3.2) (2026-08-01)


### Fixed

* avoid nested sandbox wrapping ([#52](https://github.com/isanchez31/opencode-sandbox-plugin/issues/52)) ([37dfb25](https://github.com/isanchez31/opencode-sandbox-plugin/commit/37dfb2559e4a0ee905d4aa021d85953e77c89ad2))

## [0.3.1](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.3.0...v0.3.1) (2026-08-01)


### Fixed

* use first-interaction v3 input names ([#53](https://github.com/isanchez31/opencode-sandbox-plugin/issues/53)) ([fed6e6e](https://github.com/isanchez31/opencode-sandbox-plugin/commit/fed6e6e71c590f52e09504666439bcfabc9531ac))

## [0.3.0](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.2.0...v0.3.0) (2026-03-30)


### Added

* add allowRead support for selective key reads ([#34](https://github.com/isanchez31/opencode-sandbox-plugin/issues/34)) ([fd9c0b8](https://github.com/isanchez31/opencode-sandbox-plugin/commit/fd9c0b84d3a7deea23eef94674e83a86b179cb2f))

## [0.2.0](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.24...v0.2.0) (2026-02-28)


### Added

* add CodeRabbit AI code review configuration ([#25](https://github.com/isanchez31/opencode-sandbox-plugin/issues/25)) ([ed9c89f](https://github.com/isanchez31/opencode-sandbox-plugin/commit/ed9c89f5ae4ed26b19af42ae436136a7ca9eff1f))
* add OpenSSF Scorecard security analysis ([#23](https://github.com/isanchez31/opencode-sandbox-plugin/issues/23)) ([e717ef0](https://github.com/isanchez31/opencode-sandbox-plugin/commit/e717ef048a29e2b80e0ca1233783e33c06a1e27e))
* add Socket Security supply chain scanning ([#24](https://github.com/isanchez31/opencode-sandbox-plugin/issues/24)) ([5072dac](https://github.com/isanchez31/opencode-sandbox-plugin/commit/5072dac088fa147665a5370103507e78445a7e48))


### Fixed

* remove redundant Socket Security workflow ([#27](https://github.com/isanchez31/opencode-sandbox-plugin/issues/27)) ([544b6a3](https://github.com/isanchez31/opencode-sandbox-plugin/commit/544b6a3746b2e9e99db881fce14c162468928061))

## [0.1.24](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.23...v0.1.24) (2026-02-28)


### Fixed

* expand default denyRead to cover additional credential stores ([5d83b6c](https://github.com/isanchez31/opencode-sandbox-plugin/commit/5d83b6c646aa242b66ee391d05f3fc810ba2b68d))
* expand default denyRead to cover additional credential stores ([1fc0ab6](https://github.com/isanchez31/opencode-sandbox-plugin/commit/1fc0ab6e28e8ecacf6c79a319caadd77ef9aa8d2)), closes [#16](https://github.com/isanchez31/opencode-sandbox-plugin/issues/16)

## [0.1.23](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.22...v0.1.23) (2026-02-28)


### Fixed

* move config out of project directory to prevent injection attacks ([450272e](https://github.com/isanchez31/opencode-sandbox-plugin/commit/450272ef55c6508014549e056d71be0cfa934d29))
* move config out of project directory to prevent injection attacks ([cee51a5](https://github.com/isanchez31/opencode-sandbox-plugin/commit/cee51a57c3a89651e669f59df1703bbdbdbf5c9e))

## [0.1.22](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.21...v0.1.22) (2026-02-26)


### Fixed

* use Map keyed by callID to prevent race condition in command restoration ([#11](https://github.com/isanchez31/opencode-sandbox-plugin/issues/11)) ([faadd47](https://github.com/isanchez31/opencode-sandbox-plugin/commit/faadd479beda92606c2212e874c109406bb2e091))

## [0.1.21](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.20...v0.1.21) (2026-02-14)


### Documentation

* add end-to-end testing guide to CONTRIBUTING.md ([2abbe00](https://github.com/isanchez31/opencode-sandbox-plugin/commit/2abbe00c14bd6aca75d26739ba6fd330d8c28882))

## [0.1.20](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.19...v0.1.20) (2026-02-14)


### Documentation

* add SECURITY.md and update CONTRIBUTING.md with quality tooling ([b3b9fe7](https://github.com/isanchez31/opencode-sandbox-plugin/commit/b3b9fe72a2cc2718ca194d06354d29b1981bf0b0))

## [0.1.19](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.18...v0.1.19) (2026-02-14)


### Documentation

* make docs commits visible in release changelog ([9eff69f](https://github.com/isanchez31/opencode-sandbox-plugin/commit/9eff69fcb12120ab8d190aa643d4b3f164951207))
* replace local development and architecture sections with CONTRIBUTING.md link ([d65d452](https://github.com/isanchez31/opencode-sandbox-plugin/commit/d65d452cee9056766d8f10b513fcada3c878747b))

## [0.1.18](https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.17...v0.1.18) (2026-02-14)


### Fixed

* **ci:** use plain version tags for release-please ([d0ea18e](https://github.com/isanchez31/opencode-sandbox-plugin/commit/d0ea18e56799371b594e9417339db2e6438800d1))
* reset version for clean release-please cycle ([56cf9b3](https://github.com/isanchez31/opencode-sandbox-plugin/commit/56cf9b34b7834a4714d33f1a45877cdf65092970))

## [0.1.17] - 2026-02-14

### Added

- Biome for linting and formatting with project conventions
- CHANGELOG.md covering all releases
- README badges (CI, npm version, license)
- Dependabot for npm and GitHub Actions dependencies
- `test:coverage` script using bun's built-in coverage

### Changed

- Split CI into parallel `quality` and `test` jobs
- Normalize code style with Biome (`node:` import protocol, literal keys, import ordering)

## [0.1.16] - 2026-02-14

### Changed

- Updated README with AppArmor fix, sandbox examples, and architecture section

## [0.1.15] - 2026-02-14

### Security

- Reject unsafe broad write paths like `/` from worktree to prevent sandbox bypass

## [0.1.14] - 2026-02-14

### Changed

- Remove block detection heuristics — AI now interprets sandbox errors directly from raw output

## [0.1.13] - 2026-02-14

### Added

- CI workflow for automated testing and build
- Automated npm publish workflow with OIDC Trusted Publishing
- Contribution guidelines, code of conduct, and issue/PR templates

### Fixed

- Simplified publish workflow for OIDC compatibility

## [0.1.4] - 2026-02-14

### Added

- Clean UI display for sandboxed commands

## [0.1.3] - 2026-02-14

### Added

- Show clean annotation in UI while keeping full output for AI

## [0.1.2] - 2026-02-14

### Fixed

- Mutate `metadata.output` so TUI displays annotation correctly

## [0.1.1] - 2026-02-14

### Fixed

- Normalize repository URL to `git+` protocol
- Add package metadata and fix LICENSE copyright

## [0.1.0] - 2026-02-14

### Added

- Initial release
- Sandbox plugin with command wrapping hooks (`tool.execute.before` / `tool.execute.after`)
- Config resolution from environment variable, `.opencode/sandbox.json`, or defaults
- Filesystem restrictions: deny-read for sensitive dirs, allow-write for project + `/tmp`
- Network allowlist with proxy-based domain filtering
- Unit tests for config and plugin hooks

[0.1.17]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.16...v0.1.17
[0.1.16]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.15...v0.1.16
[0.1.15]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.14...v0.1.15
[0.1.14]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.13...v0.1.14
[0.1.13]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.4...v0.1.13
[0.1.4]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.3...v0.1.4
[0.1.3]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.2...v0.1.3
[0.1.2]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/isanchez31/opencode-sandbox-plugin/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/isanchez31/opencode-sandbox-plugin/releases/tag/v0.1.0
