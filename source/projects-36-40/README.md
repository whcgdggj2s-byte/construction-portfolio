# Civil engineering portfolio · Projects 36–40

These five fictional simulations combine field delivery, manufacturing quality, procurement, energy use and design coordination. Each page contains its own data, charts, styles and scripts. It works offline and supports scenario files, CSV, a meeting brief and a presentation view.

| Project | Review | Example |
|---|---|---|
| 36 · Jeddah Garden Villas | Handover KPI dashboard | Compare two final acceptances per day with three. Check the effect on the forecast date. |
| 37 · Jubail Switchgear Plant | Panel process performance | Centre the fixture to remove the simulated offset. The spread of the 40 readings stays constant. |
| 38 · Tabuk Wind Farm | Transformer order allocation | Compare all 25 splits, then mark supplier B’s documents as pending. |
| 39 · Al Ahsa Irrigation Network | Pipe and pumping cost | Test how annual hours and flow affect the ranking of three pipe sizes. |
| 40 · Riyadh Medical Campus | BIM issue log | Select issue 01 and mark it as closed to see the status of Zone A change. The diagram is a schematic. |

## Build and verify

Use Node.js 22 or later in this folder. Only generating the preview images needs Sharp. The published previews used Sharp 0.35.6 and Inter.

~~~sh
node build.cjs dist
npm install --no-save --package-lock=false sharp@0.35.6
node previews.cjs dist
node test.cjs dist
~~~

The optional second argument to build.cjs is the portfolio root URL with a trailing slash. By default it targets the original GitHub Pages portfolio. These commands build only these five project folders. The shared directory, fallback paths and content hashes are maintained at the repository root.

Run the tests against an existing release by passing the portfolio root to test.cjs. The checks cover the presets, input validation, desktop and compact rendering, allocated quantities, cost, timing and all 4,096 combinations of open and closed issues. Tests have no third-party dependencies.
