# Operations

This area contains deployment, rollback, runbook, monitoring, and other operational guidance.

## Release

Releases use Changesets, matching the `md-to-naver-blog` release workflow.

- Add a `.changeset/*.md` file for each release-worthy change.
- The `changeset-check` job fails a pull request that changes `src/`, `package.json`, or `tsconfig.json` without a changeset. If the change needs no release, run `npx changeset add --empty` and commit the file. Run `npx changeset status --since=origin/main` to check locally.
- Declare the package and semver bump (`major`, `minor`, or `patch`) in the changeset frontmatter.
- A push to `main` runs `.github/workflows/release.yml`.
- The workflow runs `npm run test:package` before it creates the release PR or publishes. This installs the packed tarball and starts the server through its bin, so a package that cannot start on Linux is not published.
- If `main` has changesets, `changesets/action@v1` creates the release PR and `scripts/merge-release-pr.sh` merges it. The script then starts a second run, which publishes the package to npm. No manual step is needed, so merging a pull request with a changeset publishes it.
- The script reports `changeset-check` as passed on the release PR. `GITHUB_TOKEN` creates that PR, so its own check waits for approval and never reports.
- If a run fails, fix the cause and select **Run workflow** for the Release workflow on `main`.
- Release intent is not derived from PR titles or a `release-none` label.

The workflow requests GitHub Actions OIDC with `id-token: write` and publishes through the npm Trusted Publisher configured for `jjlabsio/korea-stock-mcp` and `release.yml`. Keep the npm package's repository URL aligned with this GitHub repository.
