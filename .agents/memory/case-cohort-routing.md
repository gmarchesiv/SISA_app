---
name: Case cohort routing
description: How Detecta cohort flags select the matching anemia ficha in Gestiona
---

Persist cohort markers on each case created by Detecta, then route Gestiona from the saved case. Pregnancy comes from the “Está gestando” answer; under-one status comes from age zero. Age and sex alone do not establish pregnancy.

**Why:** Gestiona looks up a case independently from Detecta, so its in-memory questionnaire state is not available later. Cases created before a new marker exists need a verified backfill if their cohort is known.

**How to apply:** Keep cohort markers in the database and API contract, set them during Detecta case creation, and route Gestiona using those fields. Use the saved age as a fallback for legacy under-one cases.
