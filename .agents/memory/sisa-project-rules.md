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

- Follow-up phone numbers should come from the participant and apoderado records, not be re-entered in Detecta.
  **Why:** The user chose participant records as the phone source for case follow-up.
  **How to apply:** Keep Padrón phone values reusable in Detecta; store them on Casos and show the apoderado number for minors.

- Use two Acompaña-Anemia ficha variants: one for Gestantes and one for all other cases; do not split the general version by child cohort.
  **Why:** The user clarified that Gestantes wording differs slightly while all other cases share one version.
  **How to apply:** Keep the current Acompaña questions in the Gestantes ficha and route the remaining cases to the single general ficha when its wording is defined.
