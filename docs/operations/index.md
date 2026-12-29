# Operations

This area contains deployment, rollback, runbook, monitoring, and other operational guidance.

## Release

Releases use Changesets, matching the `md-to-naver-blog` release workflow.

- Add a `.changeset/*.md` file for each release-worthy change.
- The `changeset-check` job fails a pull request that changes `src/`, `package.json`, or `tsconfig.json` without a changeset. If the change needs no release, run `npx changeset add --empty` and commit the file. Run `npx changeset status --since=origin/main` to check locally.
- Declare the package and semver bump (`major`, `minor`, or `patch`) in the changeset frontmatter.
- A push to `main` runs `.github/workflows/release.yml`.
- The workflow runs `npm run test:package` before it creates the release PR or publishes. This installs the packed tarball and starts the server through its bin, so a package that cannot start on Linux is not published.
- `changesets/action@v1` creates the release PR, or publishes the versioned package after the release PR is merged.
- `GITHUB_TOKEN` creates the release PR, so its workflows wait for approval. Select **Approve workflows to run** on the PR before merging it.
- Release intent is not derived from PR titles or a `release-none` label.

The workflow requests GitHub Actions OIDC with `id-token: write` and publishes through the npm Trusted Publisher configured for `jjlabsio/korea-stock-mcp` and `release.yml`. Keep the npm package's repository URL aligned with this GitHub repository.
