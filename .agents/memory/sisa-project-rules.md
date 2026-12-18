---
name: SISA Salud project rules and branding
description: Standing build-pace rule and Sistemas Analíticos Brand Book palette for SISA_app
---

- Build only the exact screens and elements the user prompts, one step at a time. Never proactively scaffold extra screens, workflows, or mock modules ahead of their instructions.
  **Why:** The user explicitly asked not to create things ahead of their prompts ("Please don't create things. I will give you the prompts.") and is designing SISA Salud screen-by-screen while their team partner builds the backend separately.
  **How to apply:** When the user approves a screen or shares context, stop and wait for their next prompt before adding new pages or features.

- All UI copy is in Spanish, branded for Sistemas Analíticos (SISA Salud), using the Brand Book palette: primary Azul `#000077`, Blanco `#FFFFFF`, Naranja `#FC7000` (5% accent), and secondary Celeste `#1367FF`, Aqua `#06CCCC`, Gris `#4D4D51`. Keep the logo (`public/logo-sistemas-analiticos.png`) undistorted with clear space.
  **Why:** Provided directly by the user via the official Brand Book PDF and logo asset.
  **How to apply:** Apply these exact colors and typography hierarchy (Montserrat/Poppins/Open Sans) consistently on every new screen.

- In Gestiona and Acompaña fichas, keep the return action on the left and the pencil-icon “Editar” action on the right.
  **Why:** The user approved this placement and visual treatment for Gestiona and asked for the same layout in Acompaña.
  **How to apply:** Preserve this action-row layout across all six anemia cohorts in both sections.

- Follow-up phone numbers should come from the participant and apoderado records, not be re-entered in Detecta.
  **Why:** The user chose participant records as the phone source for case follow-up.
  **How to apply:** Keep Padrón phone values reusable in Detecta; store them on Casos and show the apoderado number for minors.

- Keep participant case and Gestiona/Acompaña response persistence development-only until the user approves production data handling.
  **Why:** These case and follow-up answers can contain health information, and the user has not approved production data handling.
  **How to apply:** Guard these API routes to development and do not add a production data path without explicit approval.

- Keep Administración Cliente CRUD endpoints development-only until the app has access control.
  **Why:** The new client-management API has no authorization layer yet.
  **How to apply:** Preserve its development guard; do not expose client mutations in production until authentication and authorization are in place.

- Use PostgreSQL `Departamento`, `Provincia`, and `Distrito` as the shared UBIGEO source for Administración and Detecta; keep district altitude with the district.
  **Why:** The user asked to normalize Detecta’s demo geography into reusable administration tables, and altitude drives anemia adjustment.
  **How to apply:** Keep Detecta’s cascading location selectors backed by these tables and derive altitude from the chosen district.

- Acompaña-Anemia has Gestantes and Menores de Edad fichas; the Menores de Edad ficha starts as a copy of Gestantes.
  **Why:** The user asked to copy all current Gestantes questions for non-Gestantes and refine the wording question by question.
  **How to apply:** Keep both cohorts' current question sets visible; apply later wording or behavior changes to the requested cohort only.

- Acompaña Menores de 1 año starts as an exact copy of Adolescentes and uses saved case age under one year for routing.
  **Why:** The user asked for the infant ficha to copy Adolescentes and chose the saved case age as the age source.
  **How to apply:** Keep the copied questions and numbering until the user refines them; route cases with age 0 to the infant title.

- Acompaña Niños de 1 y 2 años starts as an exact copy of Menores de 1 año and routes by saved case ages 1–2.
  **Why:** The user asked to copy the infant ficha and include both ages based on the existing saved case age.
  **How to apply:** Keep the copied questions until the user refines them; route cases with completed age 1 or 2 to this title.

- Acompaña Niños de 3 y 4 años starts as an exact copy of Niños de 1 y 2 años and routes by saved participant age 3–4 inclusive.
  **Why:** The user asked for the 3–4-year cohort, including age 4, based on the age calculated from the participant record.
  **How to apply:** Keep the copied questionnaire behavior until the user refines it; use the saved case age for routing.

- Acompaña Niños de 5 a 11 años starts as an exact copy of Niños de 3 y 4 años and routes by saved participant age 5–11 inclusive.
  **Why:** The user asked for the 5–11-year cohort, including age 11, based on the age calculated from the participant record.
  **How to apply:** Keep the copied questionnaire behavior until the user refines it; use the saved case age for routing.

- Question 26 uses cohort-specific action wording: CRED for child cohorts through age 4, and establishment-health control wording for ages 5–11.
  **Why:** The user specified distinct action labels for the 5–11-year ficha.
  **How to apply:** Ages 5–11 use “técnica de administración” in the supplement-check option and “control en el establecimiento de salud o una consulta médica”; under-five children keep the CRED wording.

- The Gestantes, Adolescentes, and Acompaña child fichas through age 11 should not show trailing asterisks on question labels.
  **Why:** The user clarified that the asterisks were mistakes in these cohorts.
  **How to apply:** Remove terminal required markers for these fichas; preserve markers in other cohorts unless asked.

- Identify Acompaña participant cohorts through the ficha title; do not add a second anemia-classification display to repeat the cohort.
  **Why:** The user clarified that “classification” meant the adolescent cohort and chose to leave the development-only anemia-result field unused.
  **How to apply:** Keep the cohort-specific route/title authoritative. Leave the unused development field in place unless the user asks to remove it.
