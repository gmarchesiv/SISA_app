---
name: Gestante case routing
description: How Detecta's pregnancy answer selects the Gestantes ficha in Gestiona
---

Persist the positive “Está gestando” answer on the case created by Detecta, then route Gestiona from that saved case flag. Age and sex alone do not establish pregnancy.

**Why:** Gestiona looks up a case independently from Detecta, so an in-memory questionnaire choice is unavailable when the case is managed later. A case created before the flag exists needs a verified backfill if its Gestante status is known.

**How to apply:** Keep the case flag in the database and API contract, set it from Detecta's pregnancy answer, and use it to choose the Gestantes Gestiona ficha.
