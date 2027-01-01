# Portfolio reliability and recovery

The portfolio contains 45 fictional construction-management dashboards. Keep the username `whcgdggj2s-byte`, repository `construction-portfolio`, and existing project folders unchanged to preserve GitHub Pages addresses. Full URLs are in LINKEDIN_LINKS.md.

## Active backup · 1 January 2027

The independent public copy is at https://sultan-civil-portfolio.kindheartedolive2.chatgpt.site/

Both hosts use the same path under the portfolio root. If GitHub Pages is unavailable, replace the leading `https://whcgdggj2s-byte.github.io/construction-portfolio/` with `https://sultan-civil-portfolio.kindheartedolive2.chatgpt.site/` and keep the rest of the address unchanged. The backup serves the portfolio directory, all 45 dashboards and their preview files. It has its own publication history. Refresh the backup after intentional primary changes.

When GitHub Pages serves this site's `404.html` for a known project address, the browser opens the matching dashboard on the backup host. This applies to the folder with or without the final slash and to its explicit `index.html`. Other addresses offer a choice of directories. The page does not send query parameters or fragments. This requires a working GitHub Pages domain and JavaScript. An outage of GitHub Pages itself requires the separate backup link. A preview crawler can still receive HTTP 404.

The `recovery/verified-45-projects-2027-01-01` branch preserves the 45-project release. Verify projects 41–45 at the repository root with `node source/projects-41-45/test.cjs .`

The `recovery/verified-40-projects-2027-01-01` branch preserves the 40-project version. Verify restored project folders with `node source/projects-36-40/test.cjs .` at the root. The public and backup hosts share the same project paths.

The `recovery/verified-35-projects-2027-01-01` branch preserves the 35-project version. Projects 32–35 each have an HTML page and a preview. Test a restored copy with `node source/projects-32-35/test.cjs .` at the site root. Use the project export menu to keep any changes to the fictional inputs.

The `recovery/verified-31-projects-2026-12-31` branch preserves the 31-project version. Each new project has a self-contained HTML page and a LinkedIn thumbnail. In projects 27–31 use **Export → Save scenario** to save browser edits. Use **Restore scenario** on the matching page to reload them. The project files contain the initial fictional scenarios.

The `recovery/verified-2026-12-31` branch preserves the 26-project version at `bb8479a50770063d54e00114528cefdeb839858b`. Restore only the missing files from that checkpoint at their original paths, then recheck the public address. Preserve subsequent work, the current monitor and the current fallback page.

When adding another project, preserve its URL in LINKEDIN_LINKS.md. Publish and check the secondary copy before extending the backup job and 404 route list. Test a restored page by opening the published folder URL.

## Earlier recovery copies

`Sultan_21_Project_Recovery.zip` is the complete 21-project recovery package. It contains the published website, a portable copy for another static host, editable source for projects 15–21, original archives for projects 1–14, a full Git bundle, checksums and restoration instructions. Keep a downloaded copy in a separate location under your control.

The earlier `Sultan_15_Project_Recovery.zip` and 14-project recovery materials remain historical checkpoints. The recovery branch `recovery/verified-2026-11-27` preserves the earlier verified website in GitHub; it is not an independent hosting service.

## Browser scenario data

In projects 15–21, saved edits are local to the current browser and device. Use **Download backup** to export scenario JSON, then **Restore backup** in the matching project on another device. Website source backups do not automatically include unsent browser-only edits.

## Restoring or moving the site

Restore the website files at their original paths on `main`, with Pages publishing the repository root. The portable website copy can be deployed on another static host; no application server, API key or paid build service is required. A backup preserves content; continued online availability still depends on the account, host and address being maintained.

## Integrity checks

`.github/workflows/portfolio-reliability.yml` checks the portfolio index, 45 dashboard pages and their preview assets for a total of 92 files. Each check requires HTTP 200, the expected MIME type and an exact Git blob content hash. It also compares the 46 public folder URLs to the respective index files. A separate job opens the backup homepage and 45 project URLs and checks for a successful HTML response with the intended title. Intentional edits must also update the corresponding expected hash. If a title changes, update the backup check after refreshing the backup.

The checker runs daily at 02:17 UTC (05:17 Saudi Arabia time), on relevant main-branch changes and when started manually. Push checks allow one minute for Pages to publish. If the release takes longer, wait for it to finish and rerun any failed checks. It reports errors; it does not automatically restore files. Notification delivery depends on GitHub account settings. Scheduled runs may start late. GitHub disables scheduled workflows in public repositories after 60 days without repository activity. If needed, enable the workflow from the Actions tab. This affects monitoring separately from hosting.

## Official references

- https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows
- https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site

- https://docs.github.com/en/repositories/archiving-a-github-repository/backing-up-a-repository
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages

## Visual redesign — 29 November 2026

The updated 21-project recovery package contains the six distinct dashboard designs, shared chart helpers, individual view files and themes, and the source of the preceding design. Input schemas, calculations, example data and public paths remain unchanged. Scenario JSON from the preceding design remains compatible.

## Four additional KPI dashboards · 29 November 2026

The earlier 21-project archive remains its historical checkpoint. `downloads/Sultan_Four_KPI_Dashboards_22-25.zip` adds the four self-contained new dashboards, their previews, editable source, model tests and checksums. Keep both recovery packages, or use a checkout of the 25-project version. Download JSON inside each dashboard to preserve browser-only scenario changes.

## Project 26 recovery package

`downloads/Sultan_Project_26_Value_Engineering_Recovery.zip` contains the self-contained dashboard, preview, editable source, validation notes, model tests and SHA-256 checksums. It complements the earlier 21-project recovery archive and the 22–25 KPI archive. This archive completed the 26-project set.
