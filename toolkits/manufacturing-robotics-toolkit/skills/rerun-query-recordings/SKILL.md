---
name: rerun-query-recordings
description: >
  Query Rerun recordings — inspect episodes in the Viewer, run dataframe
  queries on one recording, run SQL over a Rerun DB catalog, time-align
  and resample multi-rate streams, process chunks, and use the Rerun MCP
  server catalog and Viewer tools. Use when asking what a recording
  contains, comparing runs, or preparing an aligned dataset for training.
---

# Rerun Query Recordings — Inspection and Query Protocol

Read and follow [`references/rerun-query-recordings/protocol.md`](../../references/rerun-query-recordings/protocol.md) (protocol SSOT). Scope: answer questions over logged robotics data. The protocol separates Viewer inspection from dataframe queries. It also separates catalog SQL from MCP agent tools.
