# Interactive construction studies 27–31

These five fictional studies use self-contained static pages. Open each published folder's index.html directly to run the dashboard. All monetary amounts are in Saudi riyals. See the Method tab in each dashboard for the cost basis, time assumptions and exclusions.

## Rebuild or test

Use Node.js 20 or newer. To regenerate the five social preview charts, install Sharp 0.35.6 and the Inter font. Run the following commands in this source directory with a fresh staging directory.

```sh
node build.cjs dist
node previews.cjs dist
node test.cjs dist
```

You can supply a second argument to build.cjs with the alternative host's full URL ending in a slash. This sets the public link and preview metadata. The example scenarios and calculations stay identical across hosts. The test suite also runs without a build via `node test.cjs`.

## Editing

- `cases.cjs` contains editable ranges, assumptions, validation, examples and calculations.
- `views.cjs` renders the opening reports and detail sections, including the charts and registers.
- `ui.js` and `style.css` define the visual components and responsive layouts.
- `controls.js` handles presentation mode, scenario changes and exports.
- `previews.cjs` generates each LinkedIn chart at 1200 × 630 using the base case.
- `test.cjs` checks preset and boundary cases, including volume conservation, discounted costs, weekly stock and dependencies between tests.

To publish an intentional change, copy only the reviewed project folders into the portfolio, refresh the secondary site and update the approved content hashes in the reliability workflow. The top-level directory, link list and recovery page are maintained at the repository root.
