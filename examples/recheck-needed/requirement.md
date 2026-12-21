# R2 — return only the recipe ID

This synthetic change applies to the copied handler in this directory. It changes one part of [R1](../recipe-access/requirement.md) for scenario SR-001.

An authenticated member reading their kitchen's own recipe must receive HTTP 200 and a JSON object containing **only** the stored `id`. For recipe `r1`, the complete parsed body must equal `{"id":"r1"}`. The client no longer needs the title. No other fields are permitted.

The original example still uses R1. This exercise changes no other rule and sets no general policy for recipe APIs.
