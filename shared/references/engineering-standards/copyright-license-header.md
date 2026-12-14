# CLH — Copyright/License Header (doctrine)

> Policy and doctrine SSOT for copyright and license headers. The source of
> truth is each repo `LICENSE.md` (startup-agnostic). This doctrine defines
> the mechanism and the correct interpretation.

## Principle

Each repo has its own license (`LICENSE.md`). The header of each file
states **who owns the intellectual property (IP) of that file**:

- **Startup IP** → header of the **repo license** (the startup is the holder).
- **Third-party IP** (incorporated or adapted foreign code) → header of the
  **original third-party license**.

## Who carries the repo header (startup IP)

**Every** file whose IP belongs to the startup carries the repo header. This
includes **startup-generated or vendored code** (build output, scaffolding,
own templates, generated artifacts). Such files belong to the startup. They
must carry its header. Do not exclude them “because they are generated”.

## Who carries ANOTHER license (third-party IP)

Only **genuinely foreign code** (libraries, MIT code, scripts copied from
StackOverflow or blogs, code from other projects) keeps its **original
license**. That header names the third-party license, not the repo license.

## Procedure (startup-agnostic)

1. **Read the repo `LICENSE.md`.** Verify what it requires (which header
   text, which files it covers).
2. **Classify each file.** Startup IP (→ repo header) vs third-party IP
   (→ original license).
3. **Apply the matching header.**
4. **Standard format** (repo header):

   ```text
   // SPDX-License-Identifier: <SPDX-ID>
   // Copyright (C) <year> <holder>. All rights reserved.
   ```

## LICENSE.md correction (if ambiguous)

If a `LICENSE.md` uses ambiguous phrases (example: “third-party derivatives”
with no definition of third party), the repo must **correct the LICENSE.md
wording**. The correction defines explicitly:

- what startup IP is (mandatory repo header, generated and vendored included)
- what third-party IP is (original license)
- the exact header format

## Application

- **Generator** (Better profile): read `LICENSE.md`. Put the repo header on
  all startup IP (generated and vendored included). Put the original license
  only on third-party IP.
- **Auditor** (PR review): verify each file carries the header that matches
  its IP. Generated and vendored files MUST carry the repo header. Only
  third-party files carry another license.

## References

- Related: **CCC** (Code Comment Convention). A license header is legal
  metadata, not a “how” comment.
- Per-repo source of truth: each `LICENSE.md`.
