# Development

The repository holds the library and a demo application that shows it. Only the
library is published.

| Folder            | Contents                                               |
| ----------------- | ------------------------------------------------------ |
| `src/app/public`  | The library. `public.ts` lists everything it exports.  |
| `src/app`         | The demo, which uses the library like a consumer does. |
| `src/app/testing` | Helpers for the specs of both.                         |
| `cypress`         | Browser tests, a package of its own.                   |
| `.scripts`        | The Git hook setup and the checks of the workflows.    |

## Setup

The project needs Node 24.24.0 or a later Node 24 release, and npm 12.2.2 or a
later npm 12 release. `npm ci` refuses other versions.

```sh
npm install --global npm@12.2.2
git clone https://github.com/ProAngular/pro-table.git
cd pro-table
npm ci
npm start
```

`npm start` serves the demo at <http://localhost:20300> and opens it.
`npm start -- --no-open` leaves the browser closed. PowerShell drops the `--`,
so write `'--'` there. The port is in `angular.json`, and the 99 ports after it
are kept for this project too.

## Commands

| Command                   | What it does                                          |
| ------------------------- | ----------------------------------------------------- |
| `npm start`               | Serves the demo and opens it in the browser.          |
| `npm run cypress:install` | Installs Cypress, which the next two commands need.   |
| `npm run test:component`  | Tests the components in Chrome.                       |
| `npm run cypress:open`    | Does the same, but opens Cypress to pick the tests.   |
| `npm run format`          | Formats every file with Prettier.                     |
| `npm run lint`            | Lints TypeScript and templates.                       |
| `npm run stylelint`       | Lints the styles.                                     |
| `npm run typecheck`       | Type checks the demo, library, specs and scripts.     |
| `npm test`                | Runs every unit test. Coverage has to be 100 percent. |
| `npm run test:watch`      | Reruns the application's tests while you work.        |
| `npm run build`           | Builds the demo into `dist/pro-table`.                |
| `npm run build:package`   | Builds the npm package into `dist/npm`.               |

`lint` and `stylelint` have a `:fix` variant. `lint:cypress` and
`typecheck:cypress` check the browser tests. The Verify and Cypress workflows
run all of these checks on a pull request.

The specs are type checked with `ngc` and not with `tsc`, because it also checks
the templates of the components that only the specs use.

The rules come from `@proangular/eslint-config`, `@proangular/prettier-config`
and `@proangular/stylelint-config`. Change a rule there, not here.

## Git hooks

`npm ci` points Git at `.githooks`:

- Before a commit, the staged files are formatted and linted. Changes you did
  not stage stay out of the commit.
- Before a push, all unit tests run.

## The package

`npm run build:package` runs the `package` target in `angular.json`, which uses
Angular's library builder. The builder finds the library through `exports` in
`package.json`. That path points to the source here, and the builder replaces it
with the built files in `dist/npm/package.json`.

The builder publishes every key of `package.json` that it does not know, so the
settings of a tool belong in a file of their own, such as `.lintstagedrc.json`.

## Imports in the library

Files in `src/app/public` import each other with `./` paths only, and a folder
imports only from the folders below it. The builder treats any other path, such
as `src/app/public/utilities`, as a package that the consumer has to install, so
the published library would not load. ESLint reports it. The specs are not
published, so they may import from `src/app/testing`.

## Names

A file does not repeat what its folder says, and a class has no `Component`
suffix, such as `layout/footer/footer.ts` with `Footer`.

`TableComponent` is the exception. Its name is public, as is everything else
that `public.ts` exports, the `pro-table` selector and the names of the inputs
and outputs. Renaming one breaks every application that uses it, so it has to
wait for a major version.

The table is directly in `src/app/public` and has no folder of its own, because
it could not import the pipes and utilities from there. See
[Imports in the library](#imports-in-the-library).
