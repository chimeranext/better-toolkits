---
name: domain-extract-game-assets-and-resources
description: >
  Extract game assets/resources from proprietary containers (Unity, Unreal, Source 2, Godot PCK) and decode game audio, on games you own/are authorized to mod or analyze. Use when: meshes/textures/audio/scripts-as-data must come out of a game build (asset pipeline/modding/interop) rather than be re-created by hand. Triggers on: `extraer assets`, `AssetRipper`, `FModel`, `UModel`, `Source 2 Viewer`, `vgmstream`, `Godot PCK`. See references/domain-extract-game-assets-and-resources/protocol.md.
---

# domain-extract-game-assets-and-resources

Read and follow [`references/domain-extract-game-assets-and-resources/protocol.md`](../../references/domain-extract-game-assets-and-resources/protocol.md) (protocol SSOT). Scope: Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox...
