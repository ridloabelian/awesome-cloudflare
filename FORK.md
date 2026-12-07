# Fork Maintenance Guide (`ridloabelian/awesome-cloudflare`)

This repository is the actively maintained fork of [`zhuima/awesome-cloudflare`](https://github.com/zhuima/awesome-cloudflare). It keeps upstream's multilingual catalog synced while adding Indonesian hub curation, fork-only automation, and structural catalog validation.

## Companion Repository

- **Indonesian Catalog & Zero-Cost Stack**: [Kitab Cloudflare — Stack Nol Rupiah (`ridloabelian/awesome-cloudflare-id`)](https://github.com/ridloabelian/awesome-cloudflare-id)
- **Fork Indonesian Hub**: [README-ID.md](./README-ID.md)

## Branch Hygiene

- **`master` (fork hub)**: Hosts fork-specific enhancements (`README-ID.md`, `FORK.md`, `scripts/validate-readme.mjs`, `.github/workflows/*.yml`, language-switcher updates, and curated entries). Never force-push or rewrite shared `master` history.
- **Upstream pull requests**: Always branch cleanly from `upstream/master` — **never** from fork `master` — so PRs sent to `zhuima/awesome-cloudflare` do not carry fork-only files, CI workflows, or Indonesian switcher links:

```bash
git fetch upstream
git checkout -b feat/my-upstream-pr upstream/master
# Edit only the relevant upstream files, validate, then push to origin and open PR against upstream
```

## Catalog Validation Workflow

All five catalog files (`README.md`, `README-EN.md`, `README-DE.md`, `README-ES.md`, `README-ID.md`) are validated using the zero-dependency Node 22+ script [`scripts/validate-readme.mjs`](./scripts/validate-readme.mjs):

```bash
node scripts/validate-readme.mjs --strict --stats
```

What it checks:
- Markdown tables under section headings (section, table, and entry counts).
- Column-count parity between every table row and its header, properly ignoring escaped `\|` and pipes inside inline code spans `` `...` ``.
- Well-formed project links (`[text](https://...)`, `[text](<https://...>)`, or `http(s)://`) and non-empty project names, as well as valid link syntax in secondary cells.
- Exact duplicate project URLs within the same section and cross-section duplicates (reported as warnings so benign upstream duplicates do not block fork CI).

CI runs this automatically via [`.github/workflows/validate-catalog.yml`](./.github/workflows/validate-catalog.yml) on every push to `master`, pull request, and manual `workflow_dispatch`.

## Upstream Sync & Drift Check Workflow

### Automated Drift Check (Read-Only)

[`.github/workflows/upstream-drift-check.yml`](./.github/workflows/upstream-drift-check.yml) runs on a weekly schedule (`cron: "23 4 * * 1"`) and via `workflow_dispatch`. It fetches `zhuima/awesome-cloudflare` (`master`) in read-only mode, compares it against `origin/master`, and writes ahead/behind counts plus recent upstream commits to `$GITHUB_STEP_SUMMARY` without modifying branches.

### Manual Sync Into Fork `master`

When syncing upstream updates into fork `master`:

```bash
git fetch upstream
git checkout master
git merge --no-ff upstream/master
node scripts/validate-readme.mjs --strict --stats
git push origin master
```

Resolve any conflicts in `README.md`, `README-EN.md`, `README-DE.md`, or `README-ES.md` while keeping `[Indonesian](./README-ID.md)` in the top language switcher and preserving fork-curated entries.
