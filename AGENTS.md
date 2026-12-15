# AGENTS.md

Repository-wide rules for AI coding agents. Narrower scope wins on conflict:
`frontend/AGENTS.md`, `backend/AGENTS.md`, `docs/AGENTS.md`, `.github/instructions/*` > `.github/copilot-instructions.md` > this file.

## Repository

- Monorepo: `frontend/` (Vue 3 + Vuetify 4, Vite+), `backend/` (Rust 2024 + Tauri v2), `docs/` (Nuxt 4).
- Package manager: pnpm. Use `vp` for tooling (see the Vite+ section below).
- Based on [tauri-vuetify-starter](https://github.com/logue/tauri-vuetify-starter); keep shared tooling/structure aligned with it.
- Additional Cargo workspace members: `jpegli/`, `jpegli-sys/` (forks of the jpegli wrapper/FFI crates).
- `.env` is the source of truth for app name/version; sync with `vp run @drop-compress-image/frontend#sync:env` instead of editing version fields.

## Skills

Load the matching skill before working in an area (registry: `skills-lock.json`).

| Area                   | Skills                                                                  |
| ---------------------- | ----------------------------------------------------------------------- |
| Vue / Vite             | `vue-best-practices`, `create-adaptable-composable`, `vue-debug-guides` |
| Vuetify / i18n / Pinia | `vuetify-skilld`, `vue-i18n-skilld`, `vue-pinia-best-practices`         |
| Tests                  | `vue-testing-best-practices`                                            |
| Tauri / Rust           | `tauri-v2`, `rust-best-practices`                                       |
| Docs site              | `nuxt`                                                                  |

- If a skill is missing locally, suggest `npx skills experimental_install` (or `npx skills add <repo> --skill <name>`) and continue.
- Never commit skill caches (`.agents/`, `.claude/skills/`).

## Commands

| Task                    | Command                                                                 |
| ----------------------- | ----------------------------------------------------------------------- |
| Frontend dev / build    | `vp run dev` / `vp run build`                                           |
| Tauri app dev           | `vp run dev:tauri`                                                      |
| Type check (vize, TS 7) | `vp run type-check`                                                     |
| Lint / format / check   | `vp check` (`vp check --fix` to fix), run inside `frontend/` or `docs/` |
| Tests                   | `vp test`                                                               |
| Rust                    | `cargo check`, `cargo clippy`, `cargo test`                             |

Before finishing: `vp check` (in the changed package) and `vp run type-check` must pass, plus `cargo clippy` for Rust changes.
Formatter settings live only in the root `vite.config.ts` (`fmt`); do not add `fmt` to package configs.

## Documentation Comments (Mandatory)

New or modified symbols need English doc comments:

- TS/JS: JSDoc on functions, constants and classes (`@param`, `@returns`, `@throws`, `@example` as applicable).
- Rust: Rustdoc on functions, constants and types (`# Arguments`, `# Returns`, `# Errors`, `# Panics`, `# Examples` as applicable).

## Downstream App Specification

This repository is the Drop Compress Image application.

- App name: Drop Compress Image
- Domain: next-generation image converter (AVIF, WebP, JPEG XL, jpegli JPEG, Zopfli/oxipng PNG)
- Target users: desktop users who need high-quality image conversion
- Supported platforms: Windows, macOS, Linux
- Release constraints: offline-capable, cross-platform desktop app
- Core features:
  - Drag-and-drop (and paste) image conversion
  - Multiple output formats (WebP, AVIF, JXL, JPEG, PNG)
  - Batch processing with progress indication

### Project-Specific Decisions

- Build scripts use `scripts/run-tauri-dev.mjs` and `scripts/run-tauri-build.mjs` (not the inline sync+tauri approach).
- `scripts/sync-tauri-config-from-env.mjs` is called by `run-tauri-dev.mjs` to sync version/identifier.
- Naming: the product's display name is "Drop Compress Image" (window title, UI). The identifier (`dev.logue.drop-compress-image`), `mainBinaryName` and Tauri `productName` (which drives installer/bundle file names) are kebab-case (`APP_NAME_KEBAB`). Both `sync-env-config.mjs` and `sync-tauri-config-from-env.mjs` must follow this.
- Windows builds require LLVM/Clang and NASM for AVIF/JXL encoding; native codecs are linked via vcpkg.
- Formatter `printWidth` is 100 (inherited from the former Prettier config).

<!--VITE PLUS START-->

# Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at https://viteplus.dev/guide/.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
