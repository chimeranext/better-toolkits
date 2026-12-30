# Makefile — thin ergonomic wrapper for /toolkits-initial-setup (per-phase).
# MfS: every recipe is ./scripts/make-*.sh only. See
# shared/references/engineering-standards/makefile-scripts-only.md
#
# NOT an orchestrator replacement: phases need runtime harness detection + HITL.
#   - Part L (LOCAL): harness detect/audit/propose/install/verify.
#   - Part R (REPO): GGT audit + policy provisioning (admin).
# REPO targets are never part of `setup`; they are explicit and permission-gated.
#
# Usage:
#   make setup            # Part L only, prompting between phases
#   make local-audit      # one Part L phase
#   make repo-audit       # Part R: read-only GGT audit
#   make repo-setup       # Part R: provision protection (requires admin + gh)
#   make doctor
#
# Platform: POSIX (bash + node). Windows twin: Makefile.windows (PowerShell).

SHELL := bash
HARNESS ?=
REPO ?= $(shell gh repo view --json nameWithOwner -q .nameWithOwner)
export HARNESS
export REPO

.PHONY: help setup doctor verify \
        local-detect local-audit local-propose local-install local-verify \
        repo-audit repo-setup

help:
	./scripts/make-help.sh

local-detect:
	./scripts/make-local-detect.sh

local-audit:
	./scripts/make-local-audit.sh

local-propose:
	./scripts/make-local-propose.sh

local-install:
	./scripts/make-local-install.sh

local-verify:
	./scripts/make-local-verify.sh

doctor:
	./scripts/make-doctor.sh

verify:
	./scripts/make-local-verify.sh

setup:
	./scripts/make-setup.sh

repo-audit:
	./scripts/make-repo-audit.sh

repo-setup:
	./scripts/make-repo-setup.sh
