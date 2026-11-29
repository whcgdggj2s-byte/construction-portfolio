# Four construction KPI dashboards · Projects 22–25

Independent portfolio simulations for Sultan Mohsen Alwajeeh. All project data, performance, prices, evidence and thresholds are fictional.

22. Yanbu Pumping Station — navy performance control room inspired by the Qassim Water Storage dashboard.
23. Abha Mountain Access Road — blue/orange field monitor with chainage and weekly commitment charts.
24. Dammam Cold-storage Warehouse — violet procurement workspace separating delivery from acceptance.
25. Jazan School Campus — green editorial readiness review with a campus zone map.

Each dashboard has four KPIs: safety, cost, quality and time. Every KPI states its formula, target and denominator. Scope and exclusions are explained in the separate Project overview. Cost, quality and time use different measures suited to each project; there is no composite score that averages unlike units.

## Build and verify

Requires Node.js (standard library only) and Python 3 with Pillow for previews.

```text
node tests/models.test.cjs
node build.cjs
python create_previews.py
```

`dist/<project-slug>/index.html` is a portable, self-contained dashboard. No fonts, charting libraries, APIs or JavaScript assets are fetched from third-party servers. `preview.png` is the model-derived social preview. `dist/qa` is a local test fixture and is not published.

## Inputs and recovery

Use Scenario inputs, then Save scenario. Invalid counts, negative quantities and contradictory ratios are rejected. Critical safety items cannot exceed outstanding recorded safety items. Zero denominators display No data. Current KPIs and charts recalculate together; earlier weekly snapshots remain fixed and are labelled illustrations.

Browser-local storage keeps valid scenarios on the same device. Download JSON to retain a portable scenario and Restore JSON to reload it. The backup includes a project identifier and schema version; backups from another dashboard are rejected. Reset example restores the starting values. CSV and meeting briefs record the saved scenario. Present opens the project overview; arrow keys navigate the four views and Escape exits.

The original 21 published dashboard pages are preserved. Public URLs use the existing GitHub Pages portfolio. Continued hosting depends on the repository and provider remaining available; the self-contained HTML and editable source allow restoration elsewhere.
