# Blood language conventions

> Pre-alpha (Blood 0.0.22 observed). Prefer simple, verifiable patterns.
> Sources: https://flaviocopes.com/blood/ (2026-12-27), https://blood-lang.org,
> and local TUI work in `shared/mcp/vite-mcp-stateless/bridge/tuiapp/`.

## Toolchain

- Install (reference, Linux x86_64): Blood 0.0.22 toolchain at `~/.blood/bin/blood`.
  Example: `curl -fsSL https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh -o /tmp/install-blood.sh && sh /tmp/install-blood.sh --version 0.0.22`
  Then `export PATH="$HOME/.blood/bin:$PATH"`.
- Deps/provenance: run `blood pkg fetch` in the package directory before first run/check when deps are missing. Missing receipt fails with `missing or invalid package provenance receipt ...; run blood pkg fetch`.
- Check: `blood check` (fast type/check pass). Run before claiming a change compiles.
- Run: `blood run . -- <args>` (from the Blood package directory). For this TUI: `blood run` in `shared/mcp/vite-mcp-stateless/bridge/tuiapp` (entry `tuiapp.main`).
- Package metadata: `package.blood` / `package.lock`; vendored deps under `.blood/`.

## Effects and boundaries (`needs` / `provide` / `fails`)

- Declare side effects in signatures with `needs { ... }` and errors with `fails { ... }`.
- Wire concrete services at the boundary (`main`, tests) with `provide { ... }`.
- Keep parsing/formatting pure; isolate IO (FS/process/net/terminal) behind small functions.

```blood
fn read_source(source: str) -> str
  needs { std.sys.Host, std.sys.Process }
  fails { std.sys.IoError, std.sys.Nonzero, std.Malformed } { ... }

pub fn main() -> u8 needs { std.sys.Host, std.os.Libc, std.os.ExitCleanup, std.sys.Process } {
  // provide concrete terminal services at the boundary
  provide { terminal.HostSys, terminal.TermWakeCtlSys, terminal.TermWakeSys } { ... }
}
```

## Ownership / resources

- Use `move` when handing ownership (e.g. close/cleanup paths).
- Use `defer` for cleanup; pair linear resources with an explicit consume/close path.
- Do not assume memory safety is complete in pre-alpha; keep `unsafe` out of normal packages.

## TUI (blood-tui) pattern

- State is an explicit struct passed to `tui.run` (`mut state`).
- Draw is pure over state: `{ mut s, mut v => draw(s, mut v) }`.
- Key/event handling mutates state and returns `.Redraw` / `.Quit` / `.None`.
- Prefer handling keys in the `on_event` callback (it receives `mut state`) for immediate state updates.
- Keep external/input text untrusted in rendering (`v.text_untrusted(...)`).
- For scrollable content, keep `scroll_y` in state and pass `offset_y: state.scroll_y`.

## Data handling

- No `import` statements (per pre-alpha guide); use full paths (`std.sys.Fs`, `std.json.Value`).
- Treat remote/file input as untrusted; parse with explicit error handling (`try/catch`).
- Default to no secrets in logs/UI; never render token values.

## Verification

- Minimum proof for a TUI change: `blood check` (compile) + a real `blood run` against a real source (file or live URL) with observed output.
- Keep source selectable by argument (no hardcoded local JSON path); default may point to a live server.
