---
name: platform-unpack-and-decompile-python-applications
description: >
  Unpack and decompile Python applications (PyInstaller archives, .pyc bytecode, PyArmor-protected scripts) from authorized artifacts. Use when: the target is a PyInstaller executable, .pyc collection, or PyArmor script you own/are authorized to unpack and read. Triggers on: `PyInstaller`, `pyinstxtractor`, `pycdc`, `PyLingual`, `decompilar python`, `PyArmor`, `.pyc`. See references/platform-unpack-and-decompile-python-applications/protocol.md.
---

# platform-unpack-and-decompile-python-applications

Read and follow the protocol SSOT:

[`references/platform-unpack-and-decompile-python-applications/protocol.md`](../../references/platform-unpack-and-decompile-python-applications/protocol.md)

Scope/safety: Authorization gate: only software you own or hold written permission to analyze; dynamic execution only in an isolated, disposable sandbox with no production credentials. Obfuscation raises analysis cost; it is never a security boundary.
