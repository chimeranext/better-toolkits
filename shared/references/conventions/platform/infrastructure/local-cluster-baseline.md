# convention: local-cluster-baseline
id: local-cluster-baseline · version: 0.1.0 · status: draft · level: platform
extracted_at: 2026-12-29 · ttl_expires: 2027-06-29
parent: infrastructure

## GOAL

A local Kubernetes cluster for development is reproducible, rootless by
default, and uses an explicit driver + runtime pair. The two approved
options are benchmarked and pinned by project; no implicit "auto" driver.

## SOURCES

| # | kind | ref (ID + versión/fecha) | weight | para qué |
|---|------|--------------------------|--------|----------|
| S1 | repo | `shared/references/engineering-standards/toolchain-dependency-management.md` (TDM: global coverage floor; project pin wins; declarative lock/pin) | load-bearing | RULES R1, R4 |
| S2 | repo | `shared/references/engineering-standards/toolchain-local-ci-consistency.md` (TCC: local/CI runtime consistency) | load-bearing | RULE R4 |
| S3 | bench | HabitaNexus minikube benchmark (2026-12-28/29, minikube v1.39.0, podman 5.7.0 rootless, docker 29.1.3, 2 CPU / 3072 MB, clean profiles): podman --rootless + containerd OK 22.79s; podman --rootless + cri-o OK 23.84s; docker + containerd OK 32.08s; docker + cri-o OK 35.88s; docker + docker OK 31.14s. podman rootless (auto) OK 41.13s on a contaminated/earlier run. | load-bearing | RULES R2, R3 |
| S4 | runtime | minikube `--container-runtime` accepts `docker, cri-o, containerd` (minikube v1.39.0). Podman rootless avoids sudo; `minikube --driver=none` requires sudo (host sockets). | context | RULE R2 |

## RULES

- R1 [rootless-default] Local cluster runs rootless. Use
  `--driver=podman --rootless` as the default driver mode. Do not use a
  sudo/rootful driver as the default developer path. → S1, S4
- R2 [approved-runtime-pair] The runtime is explicit. Approved options
  (project picks one and pins it in scripts/config):
  1. `--driver=podman --rootless --container-runtime=containerd` (preferred when containerd is available)
  2. `--driver=podman --rootless --container-runtime=cri-o` (approved alternative)
  Docker driver is allowed only as an explicitly documented fallback, not
  the default. → S3, S4
- R3 [clean-benchmark-evidence] A runtime/driver choice is backed by a
  measured benchmark on a clean environment (no leftover bench containers,
  volumes, or networks). Contaminated runs are invalid evidence. → S3
- R4 [pinned-toolchain] minikube, podman, kubectl, helm, and the selected
  runtime are pinned/covered per TDM/TCC (version recorded; CI/local
  parity documented). No manual ad-hoc upgrade as the only record. → S1, S2
- R5 [no-driver-none-default] `--driver=none` is not a default (requires
  host privileges/sudo). It may be used only in an isolated, explicitly
  privileged environment with documented setup. → S4

## BASELINE CHECKLIST

- [ ] Start script/config sets `--driver=podman --rootless` explicitly
- [ ] Start script/config sets `--container-runtime=containerd` or `cri-o` explicitly
- [ ] Selected option is documented in repo README/Make target help
- [ ] Tool versions recorded (minikube/podman/kubectl/helm/runtime)
- [ ] Benchmark evidence captured (command, log, real/user/sys, exit)
- [ ] No leftover `bench-*` podman containers/volumes/networks before/after benchmark

## COUNTEREXAMPLES

```bash
# ❌ wrong: implicit auto driver/runtime, may pick rootful/sudo path
minikube start

# ❌ wrong: rootful podman default (minikube may invoke sudo)
minikube start --driver=podman

# ✅ right (option 1): rootless podman + containerd
minikube start --driver=podman --rootless --container-runtime=containerd

# ✅ right (option 2): rootless podman + cri-o
minikube start --driver=podman --rootless --container-runtime=cri-o
```

## GATES

- local: `minikube start --driver=podman --rootless --container-runtime=containerd --profile=smoke` (or `cri-o`)
  exits 0 and `kubectl --context=smoke get nodes` shows Ready.
- evidence: log includes `driver=podman`, `rootless`, selected runtime, and `/usr/bin/time -p` output.
- cleanup: `podman ps -a --format '{{.Names}}' | grep bench` returns empty after benchmark.

## LESSONS

- L1: A "podman" driver without `--rootless` can fail with sudo prompt
  (`PROVIDER_PODMAN_NOT_RUNNING: sudo -n -k podman version ...`); rootless
  must be explicit. → RULE R1
- L2: Leftover podman containers/volumes/networks from prior bench runs
  can invalidate results (volume already exists / control-plane timeout).
  Clean bench resources before measuring. → RULE R3

## RECEIPT

<!-- candidate_sha + risk tier + lenses + verdict — se emite con el primer
     dogfood ejecutado sobre un repo consumidor; este record sigue draft. -->
