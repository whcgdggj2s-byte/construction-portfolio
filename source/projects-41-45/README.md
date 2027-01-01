# Engineering simulations 41–45

These fictional studies by Sultan Mohsen Alwajeeh use Saudi riyals and metric units. Each dashboard runs locally from one HTML file. Each project has four example cases, editable assumptions, calculations, a detail register, a method page, a presentation view and exports. Scenario changes are local to the browser. Download a scenario JSON file to keep a copy.

| Project | Decision | Scope |
| --- | --- | --- |
| 41 · Dammam | What weekly pace meets the quay deadline? | Safety, cost, quality and time KPIs. Physical progress counts accepted 25 m sections. |
| 42 · Jeddah | Can every bus complete its charge by 6 am? | Ten hourly intervals, a shared site limit and two illustrative prices. Compare costs only for equal energy. |
| 43 · Makkah | What reserve covers 80% of the trials? | Seeded Monte Carlo draws for five independent events and base cost variation. No change to the original budget. |
| 44 · Riyadh | How many MEP crews should work across ten floors? | Five activities per floor, trade availability, daily site cost and one-time crew fees. |
| 45 · Al Kharj | When should the precast yard reorder cement? | Twelve weeks, fixed lots, delayed receipts, full backlog tracking and 61 reorder points. |

## Reproduce locally

Run the following in this directory using Node.js. Only the preview image generator needs Sharp (tested with 0.35.6) and local fonts such as Inter or DejaVu Sans.

```sh
node build.cjs dist
node previews.cjs dist
node test.cjs dist
```

Pass a full portfolio root URL ending in a slash after the build destination when generating pages for a different host. The build writes only the five project folders. For publishing, preserve the other folders and check the directory links, recovery routes and workflow manifest as described in [RECOVERY.md](../../RECOVERY.md).

The model tests check scheduling constraints, cost arithmetic, histogram counts, energy balance and weekly stock conservation. They also exercise both chart widths, the default examples, boundary cases, script syntax and preview dimensions. The examples illustrate decisions under the stated assumptions. They are independent student projects with invented inputs.
