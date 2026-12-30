# TDM — Toolchain / Dependency Management (doctrine)

## Purpose

Define how toolchains and dependencies get installed, pinned, and covered on a
host and across projects. This standard is the normative source for the
coverage-versus-pinning rule. The host always carries a global coverage floor. A
project's own pin wins for that project. An unpinned project falls back to host
coverage. This standard decides where a version comes from. The options are a
system package, upstream source, or a declarative per-project environment. It
never leaves the host without coverage.

## Why

Without an explicit rule, two incompatible habits appear. The first is to install
everything globally and let the newest win. The second is to never install
globally and let the project own everything. The first loses reproducibility. A
global upgrade can break a project that expected an older version. The second
leaves machines without a usable baseline when a project defines no runtime.
Both fail silently. This standard makes the policy explicit and verifiable.

## Rule

- **R1 — Guaranteed global coverage.** The host always has at least one runtime
  or toolchain installed globally. Global coverage never gets removed. It acts as
  the safety net for projects that declare no runtime of their own.
- **R2 — Project pin takes priority.** When a project fixes a specific version of
  a runtime or toolchain, that project pin takes priority over the global version
  for that project. For example, a JDK version that a Java build requires. The
  global installation stays in place. It is simply not selected for that project.
- **R3 — No pin means host coverage.** When a project defines no runtime or
  toolchain, the host's global coverage applies. Global coverage covers what the
  project does not declare.
- **R4 — Source when upstream is newer.** When the upstream version is newer than
  the repository package, install or build from source. Use an official
  binary or tarball and verify integrity. Verify the checksum against the release
  manifest (see CHH). Never fall back to a stale package over verified source.
- **R5 — Per-project declarative layer.** For reproducibility, each project
  declares its environment and toolchain with a lockfile. Use Pixi or Nix. Run
  `pixi global install` only for host stand-alone tools. The lockfile is the
  version source of truth for the project.
- **R6 — Local/CI consistency.** The effective runtime and ABI must match local
  and CI. ABI means libc choice: glibc or musl. See TCC for the rule. A local
  pin that diverges from the CI environment is debt. It is not an option.

## Procedure

1. Classify each need. Decide whether it is a host toolchain or runtime, or a
   project framework, app, or dependency. The manifest or lockfile declares it.
2. Host: install the toolchain or runtime via the official package when it exists
   and is the right version. When upstream is newer, install from source with
   verification (R4). Ensure a global coverage remains (R1).
3. Project: resolve the version from the project lockfile or manifest. When a pin
   exists, use it for that project (R2). When no pin exists, global coverage
   applies (R3).
4. Verify: run `<tool> --version` locally. In CI, verify the same version and ABI
   (R6).
5. Record the decision. Note which runtime the host installs globally and why.
   Note which pin the project uses. Store the record in the relevant register for
   traceability.

## Verification

- At least one global tool resolves on the host. Run `command -v` to verify it.
- For a project with a pin, the effective version matches the pin, not the
  global. The global stays installed.
- For a project without a pin, the effective version matches the global.
- In CI, the effective version and ABI match local (TCC).

## Relation to other standards

- **TCC** (`toolchain-local-ci-consistency.md`) covers R6 and runtime and ABI
  consistency.
- **DPC** (`dependency-caching.md`) covers R5. The lockfile governs the cache.
- **CHH** (`checksum-hygiene.md`) covers R4. Verify against the release manifest.
- **EARS** and **BDD-assert** set the format for requirements and verification
  scenarios.

## Cases (normative examples)

- **Bun (JS/TS toolchain).** Bun is a host/project toolchain, not a global npm
  dependency. Pin the Bun version per project (lockfile or version pin) and keep
  a host coverage floor (R1/R2/R5). When a project pins Bun, commands use the
  pinned Bun (for example `bun check` for TypeScript type checking when the
  pinned Bun provides it); an ad-hoc `bun upgrade` on the host is not the
  project record. CI uses the same pinned Bun version/ABI (R6).
- **Local Kubernetes cluster (minikube + podman).** The local cluster driver and
  runtime are toolchain choices. Approved rootless options are pinned per
  project: (1) `--driver=podman --rootless --container-runtime=containerd`
  (+runc), (2) `--driver=podman --rootless --container-runtime=cri-o` (+runc).
  The selected option is explicit in scripts/config; versions are recorded;
  benchmark evidence is captured on a clean environment. See
  `shared/references/conventions/platform/infrastructure/local-cluster-baseline.md`.

## Non-goals

- Do not install a framework globally in place of managing it per project when the
  project declares it. The pin wins (R2). The global is not removed (R1).