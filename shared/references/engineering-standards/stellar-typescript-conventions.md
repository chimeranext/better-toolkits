# STC — Stellar TypeScript client conventions (dApp)

**Status:** standard.

Protocol SSOT for **TypeScript/JavaScript** applications that talk to Stellar (classic
operations, Stellar RPC, and smart contract invocation). Portable baseline for client
repos that adopt **DSMS**: keep `@stellar/stellar-sdk` and network wiring in
infrastructure packages, not in UI or use-case modules.

Aligned with the Stellar **dapp** skill in
[stellar-dev-skill](https://github.com/stellar/stellar-dev-skill) (`skills/dapp/`).

---

## 1. Purpose

Standardize how frontends and Node clients configure the SDK, connect wallets, build
and submit transactions, and call contracts — so every Stellar dApp in the org shares
the same boundaries and failure modes.

This standard complements:

- **DSMS** — Stellar SDK config and RPC clients live under `packages/stellar/` (or
  `{feature}/infra/stellar/`), not inside React pages or app use-cases.
- **SOR** — Soroban Rust contracts this client invokes (`shared/references/engineering-standards/soroban-rust-conventions.md`).
- **QT4L** — wallet and disbursement flows still need automated and HITL checks.

---

## 2. When it applies

- React, Next.js, or Node services using `@stellar/stellar-sdk`.
- Wallet integration (Varial, Stellar Wallets Kit, WalletConnect, smart accounts).
- Disbursement, treasury, or receiver onboarding that uses **SEP-10** (auth) or
  **SEP-24** (anchor/deposit) in addition to on-chain calls.

Does **not** replace official Stellar docs for API details — use Raven or Stellar Docs
MCP for version-specific lookups (see Sources).

---

## 3. SDK configuration (single instance)

1. **One module** exports Horizon, RPC, and `networkPassphrase` for the app (e.g.
   `lib/stellar.ts`). Do not construct `Horizon.Server` or `rpc.Server` in
   components.
2. **Node.js 22+** for `@stellar/stellar-sdk` v16+. Import from
   `@stellar/stellar-sdk` only — do not keep a separate `@stellar/stellar-base`
   dependency (breaks `instanceof` checks).
3. **Mainnet RPC URL** comes from env (`NEXT_PUBLIC_STELLAR_MAINNET_RPC_URL` or
   equivalent). Fail fast at module load on mainnet when unset; testnet may use
   public defaults.
4. **Prefer Stellar RPC** for Soroban reads, simulation, and contract submission;
   use **Horizon** for classic account/history flows until fully migrated.

---

## 4. DSMS placement

| Layer | Owns | Must not own |
| --- | --- | --- |
| `packages/stellar` / `shared/stellar` | SDK init, env mapping, typed config, thin wrappers | UI state, React hooks, design-system |
| App / feature use-cases | Orchestration, domain types, calling stellar package APIs | Direct `@stellar/stellar-sdk` imports |
| UI (presenters) | Connect wallet, display tx status | Transaction building, ScVal encoding |

Hooks such as `useVarial` or `useStellarWallet` may live next to UI **only** if they
are thin adapters over the stellar infra package — not if they duplicate RPC URLs or
passphrases.

---

## 5. Transactions and contracts

### 5.1 One host function per Soroban transaction

A smart-contract transaction may contain **at most one** Soroban operation
(`invokeHostFunction`, `extendFootprintTtl`, `restoreFootprint`). **Do not** mix
classic operations (payment, trustline, `manageData`) with contract invocation in the
same transaction — simulation and the network reject that shape.

Compose multiple effects **inside the contract** (cross-contract calls, SAC) or send
**separate** transactions.

### 5.2 Prefer `contract.Client`

The canonical client path is `contract.Client.from<T>()` with a typed interface for the
methods you call — not hand-built `Contract.call` + manual ScVals unless you need
low-level resource or auth control.

Flow: simulate/preview → `signAndSend()` → handle `AssembledTransaction` errors.
Multi-signer: `needsNonInvokerSigningBy()` / `signAuthEntries()`.

### 5.3 Submission routing

- Operations include `invokeHostFunction` → submit via **RPC** (`sendTransaction`,
  `pollTransaction`).
- Classic-only → **Horizon** `submitTransaction`.

Handle `TRY_AGAIN_LATER`, duplicate queueing, and network passphrase mismatch
explicitly (see Transaction UX checklist).

---

## 6. Wallet and receiver UX checklist

Minimum product checklist (from stellar-dev-skill **dapp**):

- [ ] Loading state during wallet connect and sign.
- [ ] Show destination and amount **before** sign.
- [ ] Display transaction hash immediately after submit.
- [ ] Track pending → success / failed (poll RPC or Horizon as appropriate).
- [ ] Prevent double-submission while processing.
- [ ] Clear errors: wallet not connected, user rejected, insufficient XLM, unfunded
  account, wrong network, expired timeout.

### SEP context (disbursement / onboarding)

When flows involve anchors or hosted deposits:

- **SEP-10** — stellar signed challenge for API auth; keep challenge/ token exchange
  on the server; never expose anchor secrets in the client.
- **SEP-24** — interactive deposit/withdraw UX; separate from raw contract calls;
  document which step is anchor-hosted vs on-chain.

Reference ecosystem SEPs via the **standards** skill (`skills/standards/`) and
official docs — do not fork SEP text into app code comments.

---

## 7. Adoption policy

- **Incremental** — apply when adding or materially editing Stellar client code.
- **No mass retrofit** of legacy apps without a ticket.
- **Agents** — query Raven or Stellar Docs MCP for current SDK version and RPC
  providers; this file names invariants, not every API signature.

---

## 8. Audit checks

- [ ] Single stellar config module; no stray `new Horizon.Server` in UI.
- [ ] Soroban txs are single-operation; no classic+contract mix.
- [ ] Contract calls use `contract.Client` unless low-level path is justified in PR.
- [ ] Mainnet RPC and passphrase from env; network switch is explicit.
- [ ] Wallet UX checklist items covered for user-facing send flows.

---

## 9. Sources / SSOT (external)

| Resource | URL | Role |
| --- | --- | --- |
| Stellar Developers (canonical docs) | https://developers.stellar.org/docs | Platform reference |
| Stellar Docs MCP | https://developers.stellar.org/mcp | Agent doc search (no sign-in) |
| stellar-dev-skill — **dapp** | https://github.com/stellar/stellar-dev-skill/tree/main/skills/dapp | Skill SSOT for this standard |
| stellar-dev-skill — **data**, **standards** | `skills/data/`, `skills/standards/` | RPC/Horizon and SEP pointers |
| Raven MCP | https://raven.stellar.org/mcp | Live docs + ecosystem (see [stellar-raven](https://github.com/stellar-experimental/stellar-raven)) |
| JS SDK docs | https://stellar.github.io/js-stellar-sdk/ | API and migration guides |

**Monorepo SSOT for this practice:** `shared/references/engineering-standards/stellar-typescript-conventions.md`.

---

## Learner summary

- Operational note (optional): `docs/how-to/engineering-standards/stellar-soroban.md`.