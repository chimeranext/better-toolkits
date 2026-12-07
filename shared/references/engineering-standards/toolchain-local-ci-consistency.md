# TCC — Toolchain Local/CI Consistency (doctrina)

## Purpose

Guarantee that the **effective toolchain** (libc ABI: glibc vs musl, and the
runtime version) is **identical** between local development and CI. The toolchain
is not just the language version — it includes the base OS image and its libc,
because native bindings are compiled against a specific libc ABI.

## Motivo (why this exists)

Native packages ship **prebuilt platform-specific binaries** keyed by ABI:

- `@oxc-parser/binding-linux-x64-gnu` (glibc) vs `...-musl` (Alpine/musl)
- `@rolldown/binding-linux-x64-gnu` vs `...-musl`

These binaries are compiled against a specific libc ABI. If local installs run
under **Alpine (musl)** but CI runs on **`ubuntu-latest` (glibc)**, the two
environments produce incompatible node_modules / caches:

- A local cache populated with the musl variant cannot serve the glibc build
  on host/CI.
- The Node runtime fails to load the wrong-ABI binding with
  `Cannot find native binding`.

The local toolchain (libc/platform) **must** be consistent with CI.

## Regla

- **Choose ONE libc ABI for the repo**, and use it everywhere.
- If the repo standardizes on **Alpine images (musl)**, local *and* CI must
  both run in Alpine (musl).
- If the repo standardizes on **glibc (Ubuntu/Debian)**, local *and* CI must
  both use glibc.
- **Never mix**: no Alpine/musl locally with `ubuntu-latest`/glibc in CI (and
  vice versa).

## Consejo práctico

- Define the canonical toolchain **once** (e.g. a `Containerfile` / Dockerfile
  at repo root, or a central variable/config) and reference it from both sides.
- Reference it from the local Makefile (e.g. `make dev` runs
  `docker run --rm -it ... containerfile-image`) and from `ci.yml` via the
  `container:` key or a runner that matches the chosen platform.
- Keep the runtime version pinned (e.g. `node:24-alpine` vs `node:24`) so the
  version cannot drift between local and CI.
- Key any dependency cache by the **image/ABI variant**, not only by lockfile
  hash — otherwise a musl cache can be restored into a glibc job (DPC
  complement).

## Verificación

In CI, validate that the installed native bindings match the image's ABI before
the build/tests rely on them:

- Confirm the image flavor:
  - Alpine/musl: `apk --version` and `ldd --version` (musl).
  - Ubuntu/glibc: `apt --version` and `ldd --version` (glibc).
- Validate the installed binding variant is present and matches:
  - e.g. assert `node_modules/@oxc-parser/binding-linux-x64-musl`
    exists/loads when running Alpine, or `...-gnu` on Ubuntu.
- Add a guard that fails fast if a restored cache contains the wrong ABI
  variant (e.g. a probe that loads the binding and errors with
  `Cannot find native binding` if mismatched).

## Relation to other standards

- **DPC** (`dependency-caching.md`): DPC keys the store by lockfile hash; TCC
  adds the **ABI/image variant** as an additional cache dimension.
- **CIS** (`ci-security-standards.md`): reproducibility gates in CI must also
  include the toolchain image pin.
- **BGI** (`build-artifacts-gitignore.md`): `node_modules`/stores are
  symlinked out of tree, but they still carry the ABI variant that TCC governs.
