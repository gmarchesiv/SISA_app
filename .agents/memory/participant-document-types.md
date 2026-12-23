---
name: Participant document types
description: User-confirmed handling for participant records without a document
---

Multiple participants marked “Sin documento” may share `00000000` as their document number.

**Why:** The user explicitly chose to allow repeated `00000000` values for participants without documents.

**How to apply:** Preserve this exception when changing participant document validation, uniqueness rules, or related records.
