# backend/AGENTS.md

Rust 2024 + Tauri v2. Root `../AGENTS.md` applies; details in `../.github/instructions/backend.instructions.md`.
Load the `tauri-v2` and `rust-best-practices` skills before changing code here.

## Commands

- `cargo check` / `cargo clippy` / `cargo test`
- Run the app: `vp run dev:tauri` (from the repository root)

## Rules

- Add commands in `src/command.rs` and register them in `generate_handler![]` in `src/main.rs`.
- Command signatures return `Result<T, String>`.
- Log with `send_log_with_handle` / `LogLevel` (re-exported from `src/lib.rs`); no `println!`.
- Date/time: `jiff` (1.x, e.g. `jiff::ZonedDateTime`); do not add `chrono`.
- Keep modules private; re-export only intentional APIs from `lib.rs`.
- Do not edit the version in `Cargo.toml` by hand (it is synced from `.env`).
