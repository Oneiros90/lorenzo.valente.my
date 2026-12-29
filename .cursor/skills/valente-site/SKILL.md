---
name: valente-site
description: Brand system and implementation rules for lorenzo.valente.my. Use when editing the homepage, Enceladus, design tokens, Pretext text, Canvas UI effects, or site copy.
---

# Valente site

Two surfaces, one content source:

- `/` is a high-impact interactive engineering portfolio & CV inspired by Ryoku workstation aesthetics (precision typography, dynamic accent theming, real-time interactive canvas graphics, command palette, and scannable CV ergonomics).
- `/enceladus/` is the full-screen WebGL2 SDF raymarched 3D experience, linked prominently from the nav and via an interactive portal section on `/`.
- `/privacy/` is the privacy notice (IT/EN). Update it whenever data handling changes.
- Never load anything from third-party domains at runtime: project images live in `public/images/`, and GitHub/Chess.com data is downloaded into `public/data/` by `npm run sync` (not in git; run by every deploy, daily included).
- Shared facts live in `src/lib/config/` and the chess/github fetchers. Never duplicate bio, companies, projects, or socials.

## Tokens & Dynamic Accents

Use CSS variables from `src/site/styles/tokens.css`.
Supports Dark (Obsidian `#050506` paper, warm bone `#e2dad0` ink) and Light (`#e6dfd6` bone paper, `#0a0908` ink), plus dynamic accent presets (`amber`, `crimson`, `violet`, `cyan`, `emerald`).
Fonts: Space Grotesk Variable (display), Fraunces (editorial serif), IBM Plex Mono (telemetry & meta).

## Homepage chapters

- `00 //` Bio & Executive Manifesto (interactive cipher hero, 3D multi-layer engraving portrait with X-Ray/Hatch modes, live Pretext 3D draggable orb text reflow, key career metrics, CV download)
- `01 //` Engineering Arsenal (4-domain interactive technical matrix & skill radar derived from profile data)
- `02 //` Career & Selected Work (interactive timeline, company accent theming, Detailed Showcase vs Compact CV Table toggle)
- `03 //` Open Source & GitHub (filterable bento grid with procedural blueprint schematics and live GitHub telemetry)
- `04 //` Enceladus 3D Portal (interactive live canvas preview & launchpad for `/enceladus/`)
- `05 //` Chess.com Live Telemetry (Rapid/Blitz/Bullet ELO cards, sparklines, W/D/L bars)
- `06 //` Contact & Command Footer (one-click email copy, brand-tinted social matrix, `⌘K` Command Palette)
