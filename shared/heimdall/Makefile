# Heimdall — thin Makefile (MfS). Recipes → ./scripts/make-*.sh only.
# NVIDIA_API_KEY from env; never write into tracked files.
# SSOT: shared/references/engineering-standards/makefile-scripts-only.md

CONTAINER_ENGINE ?= podman
IMAGE ?= heimdall
export CONTAINER_ENGINE
export IMAGE
export BASE
export N
export POST
export URL
export NVIDIA_API_KEY

.PHONY: install typecheck test review-ci review-diff review-pr dry-run-fixture dry-run-pr image image-dry-run clean

install:
	./scripts/make-install.sh

typecheck:
	./scripts/make-typecheck.sh

test:
	./scripts/make-test.sh

review-ci:
	./scripts/make-review-ci.sh

review-diff:
	./scripts/make-review-diff.sh

review-pr:
	./scripts/make-review-pr.sh

dry-run-fixture:
	./scripts/make-dry-run-fixture.sh

dry-run-pr:
	./scripts/make-dry-run-pr.sh

image:
	./scripts/make-image.sh

image-dry-run:
	./scripts/make-image-dry-run.sh

clean:
	./scripts/make-clean.sh
