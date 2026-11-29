# Project 26 · Pavement Value Engineering Studio

A fictional SAR 150M Riyadh Logistics Park, with a focused 18,000 m² freight-yard pavement decision and an SAR 8.1M initial package allowance. This is an option-appraisal dashboard, with three construction concepts, not a four-KPI monitoring dashboard.

## Build and checks

No runtime dependencies, APIs, external chart libraries or fonts are required.

```
node tests/model.test.cjs
node build.cjs
python create_preview.py
```

The build creates a single self-contained `dist/index.html`. The preview is a model-derived 1200×630 PNG. Serve the `dist` folder or open the HTML offline. The top portfolio-directory link assumes the published folder structure.

## Views

- Project overview: park context, selected package scope, inclusions/exclusions, decision constraints and process.
- Option studio: conditional shortlist, initial construction comparison, stacked life-cycle costs, ten-part evidence chart, phased programme and percentage cost donut.
- Life-cycle costs: cumulative discounted-cost curves, year inspector, renewal plan, exact comparison and discount-rate sensitivity.
- Assumptions & method: all cost rates, sequential durations, evidence counts and common thresholds; formulas, exclusions and methodology references.

Scenario presets: Base case; Tight deadline (11 weeks); Maintenance pressure (150% of base upkeep costs). Presets replace the current scenario and save locally. JSON export and restore carry a validated project-specific schema. CSV and text exports are based on the current applied scenario. Presentation starts at Overview and supports Previous/Next, keyboard arrows and Escape.

## Model boundaries

All values are fictional. Equal area and intended function are assumed for concept comparison; no option is technically approved. Initial cost equals area times four construction rates. Routine maintenance is paid annually in years 1 to the common horizon. Renewal costs occur at their interval strictly before the study end, in addition to routine maintenance. No salvage/residual credit is applied. Real discount rates are paired with constant-price SAR. VAT, financing, land, design changes, off-site roads, utilities relocation and monetised closure losses are excluded. Closure days are a separate operational measure.

Quality evidence is a cleared count of ten equally weighted concept-review items; it is not installed quality, test-pass rate or statutory approval. Screening requires initial cost within allowance, total sequential duration within deadline and evidence readiness at least the threshold. The least discounted cost among eligible options forms a conditional shortlist; cost ties are explicitly flagged. A failed gate cannot be overridden by a lower price.

All controls accept finite numbers within documented bounds. Unknown keys, different project IDs, wrong schema, invalid counts and zero-total programmes are rejected. Failed restores retain the current scenario. Browser storage is local to each device; export JSON to keep custom scenarios independently.

## Why this subject

The previous 25 studies cover tender comparisons, procurement, productivity, quality, scheduling, earned value, cash flow and four-KPI monitoring. This adds construction-option appraisal and life-cycle economics. LinkedIn's skills-based hiring guidance supports showing relevant abilities through tasks, while an AECOM Riyadh Quantity Surveyor posting includes value engineering, risk analysis and cost optimisation. This is a portfolio recommendation, not a claim about LinkedIn's ranking algorithm or eligibility for that experienced role.

Sources reviewed 29 November 2026:

- https://business.linkedin.com/hire/resources/talent-acquisition/adopting-skills-based-hiring
- https://aecom.jobs/riyadh-sau/quantity-surveyor/A88090A4A16549A8A9966F4AC342FF14/job/
- https://www.rics.org/profession-standards/rics-standards-and-guidance/sector-standards/construction-standards/black-book/value-management-and-value-engineering-1st-edition
- https://www.rics.org/profession-standards/rics-standards-and-guidance/sector-standards/construction-standards/black-book/lifecycle-costing

These references describe general principles and market relevance; none supplies the fictional project data.
