# 🌞 Container Home Energy Code Calculator (Florida FBC 2023)

A free, responsive, browser-based calculator that helps Florida-based container home builders and designers **screen design values** against prescriptive energy efficiency requirements outlined in the **Florida Building Code (FBC) 2023, 8th Edition** — specifically for **Climate Zones 1A and 2A**.

This tool is built in pure HTML/CSS/JS (no backend), powered by TailwindCSS and a custom scoring algorithm.

---

## 🔍 Features

- ✅ Instant feedback on:
  - Ceiling / Wall / Floor Insulation (R-values)
  - Window U-Factor and SHGC
  - Air leakage (ACH50)
  - HVAC efficiency (SEER2 / HSPF2) and primary heating type
- 💡 Calculates a proprietary **Oasis Container Homes Green Score™** from 0–150
- 📊 Gauge bar: length follows the score, color follows the prescriptive result (red for any FAIL, yellow for NOT VERIFIED, green only if all eight items pass)
- 📍 Florida-specific climate zone logic
- ⚠️ Ventilation alert if ACH50 < 3 (as required by code)
- 📝 Clear PASS / FAIL / NOT VERIFIED indicators vs. prescriptive code values
- ❌ Does *not* require server hosting — can run fully offline

---

## 🏗 Use Case

This tool is designed for:

- Florida homeowners planning container-based dwellings
- Contractors & builders needing a quick prescriptive code check
- Designers exploring compliant envelope specs
- Pre-permit planning and educational use

---

## 🚀 Getting Started

1. **Clone or download this repository**
2. Open the `fbc_energy_check_tool.html` file in your browser — that’s it!

No dependencies or installation required.

```bash
git clone https://github.com/YOUR-USERNAME/container-home-energy-code-florida.git
cd container-home-energy-code-florida
open fbc_energy_check_tool.html
```

## 📦 Code Structure
fbc_energy_check_tool.html – Entire UI and logic are contained in this file

✅ TailwindCSS included via CDN
✅ JavaScript logic handles all validation, comparison, scoring, and rendering
✅ Responsive layout with detailed tooltips and documentation

## 📐 Technical Notes
Compares user inputs against FBC 2023 Prescriptive Table R402.1.2 values
Score algorithm penalizes missing requirements and rewards exceeding code minimums
Supports Impact Window Exception (Zone 2A) for U-factor
All validation is handled client-side

**Known limits**

- Checks the 8th Edition (2023) only. The 9th Edition (2026) takes effect December 31, 2026 and adds efficiency credits (Section R407) to the prescriptive path.
- The insulation R-values are for wood framing. Ceilings, walls, and floors with steel through the insulation are NOT VERIFIED at best. The one exception is a steel wall with continuous insulation only, R-10 or more.
- Electric resistance as primary heat fails in Zone 2A. Furnace efficiency is not checked, so a furnace is NOT VERIFIED.
- Window area is checked against wall area only. The prescriptive form sets no glazing-area limit.
- Ducts, water heating, lighting, thermostat, air sealing details, equipment sizing, and required testing are not checked.

**Tests:** run `node --test` (Node 22 or later, nothing to install). Tests in `tests/` run the page's own script.

## ⚠️ Disclaimer
This tool is for informational and preliminary planning purposes only.

## It does NOT:

Replace a certified HERS® rating or ENERGY STAR® certification
Provide HVAC sizing (Manual J/S/D)
Guarantee Florida code compliance
Always consult licensed professionals and local building officials before construction.

## 📸 Screenshot
Example UI screenshot coming soon.

## ✨ Future Ideas
Add save/export to PDF feature
Add alternative compliance paths (Performance / ERI)
Add support for other states or IECC code
Add optional solar gain calculator

## 🙌 Acknowledgments
Created by Oasis Engineering LLC to support builders of resilient, affordable homes.

## 🪪 License
MIT License — Free to use, modify, and redistribute with attribution.


