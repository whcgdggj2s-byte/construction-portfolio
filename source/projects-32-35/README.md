# Sultan Mohsen Alwajeeh · Projects 32–35

The four simulations use fictional data for civil engineering, project controls and electrical infrastructure. Each published index page works offline. No external libraries are needed to view or use one. Edits apply to the current browser session. Use Export to save a scenario, download a CSV or create a meeting brief.

| Project | Model | Try this |
|---|---|---|
| 32 · Dammam Power Corridor | Permit records, cost to finish, first inspection results and length of accepted cable route | Change the rate from 100 to 106 m per day to meet the target date. |
| 33 · Jeddah Sports Arena | Enumerate feasible cutting patterns and minimise stock bars independently for each bay using dynamic programming | Move the reserve from 200 to 210 mm. A 7.10 m piece and a 4.70 m piece can no longer share a 12 m bar. |
| 34 · Riyadh Airport Apron | Forward and backward passes on ten activities with finish-to-start links | Compare an eight-day supply delay with a three-day delay and check which activities have zero float. |
| 35 · Yanbu Industrial Campus | Incremental discounted cash flows for solar parking shades | Set on-site use to 77% and then 78% to see the present value change sign. |

## Local build

Use Node.js 22 or later. Run these commands in this folder. Only the preview generator needs Sharp. The supplied images used Sharp 0.35.6 and Inter.

~~~sh
node build.cjs dist
npm install --no-save --package-lock=false sharp@0.35.6
node previews.cjs dist
node test.cjs dist
~~~

The optional second argument to build.cjs is the absolute portfolio root URL with a trailing slash. The default is the published GitHub Pages portfolio. The generator writes only these four project folders. The existing shared directory, fallback routes, documentation and expected hashes live at the repository root and are maintained separately.

The tests check all four presets on each page, narrow and wide views, validation, stock quantities, legal cut lengths, scheduling dependencies, date delays, discounting, equipment renewal and thumbnail dimensions. To check an existing release, pass its site root to test.cjs. The test runner uses only built-in Node modules.
