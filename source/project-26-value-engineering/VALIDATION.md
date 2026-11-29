# Validation · Project 26

29 November 2026. All test scenarios and all project data are fictional.

- 411 model checks passed: independent present-value calculations, zero discount rate, common horizon, renewal boundary years, input limits and invalid values, equal-cost ties, no qualifying option, threshold equality, scaling, non-mutation and rectangular CSV output.
- Chrome: four views checked at six iframe viewport sizes (320×740, 390×844, 768×1024, 844×390, 1366×900 and 1920×1080), 24 cases. No document-level horizontal overflow, incorrect active view or invalid-number text. Wide comparison tables and navigation can scroll within their own containers.
- Presentation: all four sections checked at phone and laptop sizes, eight cases. Starts at Project overview; all sections remain reachable; no document overflow.
- Scenario controls: base, 11-week deadline and 150% maintenance examples recalculated the decision. A saved 9-week deadline held all options, persisted through reload, and reset correctly to the base case.
- A negative package allowance was blocked by input validation before application.
- Selected-option controls updated the inspection panel and renewal list. Year 6 slider values matched the underlying cost curve.
- JSON, CSV and text downloads completed from the main dashboard page. A downloaded JSON backup restored successfully. Model tests reject wrong project IDs and schemas; a browser restore rejection is checked separately in the release record if performed.
- No application-origin browser errors observed. Browser-extension metadata messages are excluded from application diagnostics.

Browser tests cover the listed Chrome viewport configurations, not every physical device or browser. Availability depends on the account, repository, host and public address being maintained. The static single-file runtime is portable and has no external chart-library, font, API or server dependency.
