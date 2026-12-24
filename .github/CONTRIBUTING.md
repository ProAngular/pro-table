# Contributing

Thank you for helping. [Development](../.docs/development.md) explains how to
set up the project and lists its commands. By taking part you agree to the
[Code of Conduct](CODE_OF_CONDUCT.md). Report security problems as described in
[SECURITY.md](SECURITY.md), not in an issue.

## Make a change

1. [Open an issue](https://github.com/ProAngular/pro-table/issues) first when
   the change is large, so nobody works for nothing.
2. Create a branch from `main` with a short kebab-case name. Releases use the
   version as the name, such as `v22.1.0`.
3. Make the change together with its tests. The unit tests need 100 percent
   coverage. Write the missing test instead of lowering a threshold or excluding
   a file. See [Testing](../.docs/testing.md).
4. Write commit messages as plain sentences that say what changed, such as
   `Keep the selection when the data changes.`
5. Open a pull request to `main`. Open it as a draft while you are still working
   on it.

`npm ci` sets up two Git hooks. The first formats and lints the files of each
commit, and the second runs the unit tests before a push. Please do not skip
them with `--no-verify`, because the pull request runs the same checks.

## Checks on a pull request

| Check                 | Runs                                                           |
| --------------------- | -------------------------------------------------------------- |
| `verify_pull_request` | Always: audit, format, lint, types, unit tests and the builds  |
| `Cypress`             | When ready for review, or on a draft with the checkbox checked |

Both have to pass before a merge. Pull requests are squash merged, so `main` has
one commit for each of them.

A pull request of Dependabot skips Cypress, see [Dependencies](#dependencies). A
new push cancels the checks that still run for the old one. Merging to `main`
starts only the Release workflow, which does not run the checks again.

## Dependencies

Dependabot only opens security updates, and nothing is merged automatically. Its
routine updates are off, because each of their pull requests runs the checks. To
see what is out of date, run `npm run update:packages:check`, and add
`-- --cwd cypress` for the browser tests. PowerShell drops the `--`, so write
`'--'` there.

A pull request of Dependabot runs Verify but skips Cypress. When an update could
change what people see, such as one of Angular or Material, add this line to its
description to run Cypress too:

```md
- [x] Run Cypress
```

Check that the line is still there before you merge, because Dependabot can
write the description again when it changes the pull request.

Two kinds of updates need a hand:

- Angular majors go through `npm run update:angular`, which also changes the
  code.
- npm runs install scripts only for the exact versions in `allowScripts`. When
  an update changes one of those packages, look at the new version and then
  approve it with `npm install-scripts approve <package>`.

GitHub Actions are pinned to a full commit SHA with the version in a comment. A
test fails when one is not.

## Releases

A maintainer changes the version. [Releasing](../.docs/releasing.md) explains
how a merge becomes a release.

## Settings for maintainers

These are GitHub settings, so no file in the repository can turn them on:

- Protect `main`: require a pull request and the checks `verify_pull_request`
  and `Cypress`, require branches to be up to date before merging, and allow
  only squash merges. The release runs no checks, so the pull request has to
  test exactly what gets merged.
- Require approval before workflows run for all external contributors.
- Turn on private vulnerability reporting, Dependabot alerts and Dependabot
  security updates.
