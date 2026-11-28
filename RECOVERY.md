# Portfolio reliability and recovery

## Verified baseline

- Portfolio: https://whcgdggj2s-byte.github.io/construction-portfolio/
- Repository owner: whcgdggj2s-byte.
- Stable repository name: construction-portfolio.
- Verified recovery branch: recovery/verified-2026-11-27.
- Recovery source commit: a7bde7e08a12faf7943847c47ba2e19b9b1f218b.
- First integrity check: https://github.com/whcgdggj2s-byte/construction-portfolio/actions/runs/45930198555
- Result: all 30 published files passed. These comprise 14 dashboards, the portfolio directory and 15 images.
- Each check requires HTTP 200, the expected MIME type and an exact content hash match.
- The original dashboard code is retained. This check establishes availability and file integrity, rather than re-testing every calculation or input.

## Stable addresses

Keep the GitHub username, repository name and existing project folder paths unchanged. Keep the source repository public and Pages enabled from main / root. Update project contents at their existing paths. The full project URL mapping is in LINKEDIN_LINKS.md.

The website uses GitHub's default domain. An owned custom domain can provide a portable address if hosting changes; domain registration and renewal must be maintained by the account owner. Backups preserve the projects, but do not themselves keep an address online.

## Recovery copies

The recovery branch preserves the verified website snapshot and its preceding Git history. It can be used to restore accidentally changed or removed website files. It is a reference inside this GitHub account, not an independent hosting provider.

A separate 4,286,179-byte recovery ZIP was previously saved in the owner's ChatGPT account and its continued existence was verified during this audit. It contains the recovered project sources and recovery materials. No new Google Drive backup was completed in this audit.

For an independent backup of the full Git history, mirror-clone the repository and save the resulting archive outside GitHub. A newly attempted local mirror was not verified because the execution environment became unavailable; do not treat that attempt as a completed backup.

## Scheduled integrity check

.github/workflows/portfolio-reliability.yml runs daily at 02:17 UTC (05:17 Saudi Arabia time), on relevant main-branch changes, and when started manually. It uses no third-party action, secret or deployment permission. Failures are recorded in GitHub Actions; email delivery depends on the owner's notification settings and was not verified.

GitHub automatically disables scheduled workflows in public repositories after 60 days without repository activity. Check that the workflow remains active and re-enable it when needed. This affects the checker; it is not a hosting expiry setting.

When intentionally updating a dashboard, review the change and update its baseline hash in the checker. Do not rename its folder. The checker detects unexpected changes and errors; it does not automatically repair them.

## Official references

- https://docs.github.com/en/repositories/archiving-a-github-repository/backing-up-a-repository
- https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages
- https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows

## Project 15 addition — 28 November 2026

The 15-project snapshot is saved separately as `Sultan_15_Project_Recovery.zip`, with the complete website, source, preview images, current Git history and restoration instructions. The earlier 14-project recovery archive remains a historical snapshot. In project 15, use Download backup to retain browser-only bid edits, and Restore backup to load them on another device.
