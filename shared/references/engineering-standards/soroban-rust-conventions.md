# SOR — Soroban Rust smart contract conventions

**Status:** standard.

Protocol SSOT for **Rust** Stellar smart contracts (`soroban-sdk`, WebAssembly on
`wasm32v1-none`). Portable baseline for contract workspaces in client repos.

Aligned with the Stellar **smart-contracts** skill in
[stellar-dev-skill](https://github.com/stellar/stellar-dev-skill) (`skills/smart-contracts/`).

---

## 1. Purpose

Standardize how teams structure, build, authorize, persist state, emit events, and test
Soroban contracts — so upgrades, TTL, and auth failures are predictable across
repositories.

---

## 2. Platform constraints (non-negotiable)

| Rule | Detail |
| --- | --- |
| `#![no_std]` | Required at crate root. Use `soroban_sdk` types (`String`, `Vec`, `Map`, `Symbol`), not `std`. |
| Wasm target | **`wasm32v1-none`** only (Rust ≥ 1.84). `rustup target add wasm32v1-none`. |
| Build command | **`stellar contract build`** — not plain `cargo build --target wasm32v1-none` for release artifacts (`soroban-sdk` 28+ enforces CLI strip/spec hygiene). |
| Native tests | `cargo test` / unit tests use the `lib` crate type; unaffected by Wasm build rules. |
| SDK major | **`soroban-sdk` major tracks Stellar protocol major** — pin to the network you deploy to; confirm with RPC `getVersionInfo` or Stellar Lab. |
| Size / sandbox | 128KB compiled limit (network-configured); no I/O, no networking; ledger time via `Env`. |

---

## 3. Project layout

Recommended workspace (from `stellar contract init`):

```text
my-contract/
├── Cargo.toml          # workspace
├── contracts/
│   └── my_contract/
│       ├── Cargo.toml  # crate-type = ["lib", "cdylib"]
│       └── src/
│           ├── lib.rs
│           └── test.rs
```

**Cargo.toml essentials:**

- `[lib] crate-type = ["lib", "cdylib"]` — `lib` for tests/fuzz; `cdylib` for Wasm.
- `soroban-sdk` dependency version matches target network protocol major.
- `dev-dependencies` with `features = ["testutils"]` for unit tests.
- `[profile.release]` — `opt-level = "z"`, `lto = true`, `panic = "abort"`, overflow checks on.

---

## 4. Contract anatomy

Every contract PR should be reviewable against this checklist:

1. **State keys** — `#[contracttype]` enums for storage keys; avoid stringly keys.
2. **Constructor** — `pub fn __constructor(env: Env, …)` runs once at deploy; not on upgrade.
3. **Authorization** — `Address::require_auth()` (or equivalent) on mutating paths that
   must not be callable by arbitrary invokers.
4. **Errors** — `#[contracterror]` with stable `repr(u32)` codes; return `Result<T, Error>`.
5. **Events** — `#[contractevent]` for observable state changes; use `#[topic]` where indexed.
6. **TTL** — `env.storage().instance().extend_ttl(threshold, extend_to)` (or
   persistent/temporary storage APIs) so rent/archival does not surprise integrators.
7. **Upgrades** — document migration; constructor does not re-run — avoid reinit bugs.

Symbol limits: max 32 chars (`a-zA-Z0-9_`); prefer `symbol_short!()` for ≤9 chars.

---

## 5. Build, deploy, invoke

```bash
rustup target add wasm32v1-none
stellar contract build
stellar contract deploy --wasm target/wasm32v1-none/release/*.wasm --network testnet -- ...
stellar contract invoke --id CONTRACT_ID -- ...
```

- Upload without deploy: `stellar contract upload` (not deprecated `install` alias).
- **Verify builds** on mainnet-bound releases: SEP-0055 metadata + CI attestation
  (see smart-contracts skill — `stellar contract build --meta`).

### Docker images (official base for contract builds)

Prefer the **official Stellar Foundation image** for any containerized contract
build — it is SEP-58-compatible and self-contained:

- Image: `docker.io/stellar/stellar-cli:<version>` (Docker Hub), built from
  [`stellar/stellar-cli-docker`](https://github.com/stellar/stellar-cli-docker).
- Ships: Rust toolchain + `wasm32v1-none` target, the `stellar` CLI, and the
  runtime libs it needs (`libdbus-1-3`, `libssl3`, `libudev1`). Using a bare
  `rust:<tag>` image fails at runtime with `libdbus-1.so.3: cannot open shared
  object file` even though compilation succeeds.
- Pin a version (e.g. `:30.0.1`); for verifiable SEP-58 builds pin the per-arch
  digest `@sha256:…`.
- Usage: bind-mount the repo root at `/source` (image `WORKDIR`), pass
  `--user 0` so cargo can write `target/`, and select the entrypoint:
  - `cargo check|test …` → `docker run --rm --user 0 --entrypoint cargo -v "$PWD:/source" stellar/stellar-cli:30.0.1 check --workspace`
  - `stellar contract build` → `docker run --rm --user 0 -v "$PWD:/source" stellar/stellar-cli:30.0.1 contract build`
- The image runs as user `stellar` (UID 1000); persist the cargo cache by
  mounting a host dir at `/stellar/.cargo`.

### Local network / Quickstart

Runa a local Stellar network with the official **Quickstart** image
([`stellar/quickstart`](https://github.com/stellar/quickstart)).

- The legacy `--enable-stellar-rpc` flag is **deprecated** — it no longer
  exists in the current Quickstart (container aborts with
  `Unknown container arg --enable-stellar-rpc`).
- Use `--local --enable core,horizon,rpc` instead. Per the official README
  ("Service Options"), in `--local` mode **core always runs** and **Horizon
  stands up** whenever `rpc` is requested.
- Example (podman/docker):

  ```bash
  podman run -d -p 127.0.0.1:8000:8000 \
    docker.io/stellar/quickstart:latest --local --enable core,horizon,rpc
  ```

---

## 6. Testing

- Unit tests in `src/test.rs` (or `tests/`) with `Env::default()` and
  `env.mock_all_auths()` only where auth is not the subject under test.
- Register contract: `env.register(Contract, (args,))`; use generated `ContractClient`.
- Deeper layers (integration, fuzz, fork, mutation): follow skill `testing.md` — do not
  skip auth-negative cases.

Every change that touches auth, storage, or arithmetic needs a **failing test first**
(BDD/Jidoka alignment with org QT4L).

---

## 7. Security and mainnet gate

Before mainnet deploy, complete the **security.md** checklists from stellar-dev-skill
(authorization, reinitialization, arithmetic, TTL, cross-contract validation).

No mainnet promotion without:

- Human review (HITL) on auth and upgrade paths.
- Verified build artifact matching CI/release WASM (not ad-hoc local rebuild).

---

## 8. Client integration boundary

Frontend and services invoke this contract via **STC**
(`stellar-typescript-conventions.md`):

- Typed `contract.Client` on the client.
- Single-operation Soroban transactions.
- SDK package boundary in DSMS — contracts repo does not embed JS.

Token/SAC patterns: **assets** skill; SEP-41 from contract side documented in PR scope.

---

## 9. Adoption policy

- **Incremental** — apply on new contracts or material edits.
- **No** copy-paste of stale protocol numbers from this file — resolve versions from
  crates.io / network at apply time.
- **Agents** — use Raven or Stellar Docs MCP for API deltas; smart-contracts skill
  companion files (`development.md`, `testing.md`, `security.md`) for depth.

---

## 10. Audit checks

- [ ] `#![no_std]`, `wasm32v1-none`, release profile per template.
- [ ] CI/release uses `stellar contract build`, not raw cargo Wasm.
- [ ] SDK major matches deployment network protocol.
- [ ] Constructor, `require_auth`, TTL extend, events, typed errors on public mutators.
- [ ] Tests cover auth denial and `NotInitialized`-class errors.
- [ ] Mainnet path references verified build / attestation when applicable.

---

## 11. Sources / SSOT (external)

| Resource | URL | Role |
| --- | --- | --- |
| Stellar smart contract docs | https://developers.stellar.org/docs/build/smart-contracts | Canonical platform docs |
| Stellar Docs MCP | https://developers.stellar.org/mcp | Agent doc search |
| stellar-dev-skill — **smart-contracts** | https://github.com/stellar/stellar-dev-skill/tree/main/skills/smart-contracts | Skill SSOT for this standard |
| stellar-dev-skill — **assets**, **standards** | `skills/assets/`, `skills/standards/` | SAC, SEP/CAP context |
| soroban-examples | https://github.com/stellar/soroban-examples | Reference implementations |
| soroban-sdk (crates.io) | https://crates.io/crates/soroban-sdk | Version resolution |
| Stellar CLI manual | https://developers.stellar.org/docs/tools/cli/stellar-cli | `stellar contract` commands |
| Raven MCP | https://raven.stellar.org/mcp | Live ecosystem + doc cross-ref ([stellar-raven](https://github.com/stellar-experimental/stellar-raven)) |

**Monorepo SSOT for this practice:** `shared/references/engineering-standards/soroban-rust-conventions.md`.

---

## Learner summary

- Operational note (optional): `docs/how-to/engineering-standards/stellar-soroban.md`.