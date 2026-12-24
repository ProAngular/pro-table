# Testing

| Layer                      | Tool    | Command                  |
| -------------------------- | ------- | ------------------------ |
| Library and demo in `src/` | Vitest  | `npm run test:app`       |
| Scripts in `.scripts/`     | Vitest  | `npm run test:scripts`   |
| Components, in Chrome      | Cypress | `npm run test:component` |

`npm test` runs the first two. Cypress is a package of its own, so install it
once with `npm run cypress:install`.

Options after `--` go to the test runner. PowerShell drops it, so write `'--'`
there:

```sh
npm run test:watch -- --filter TableComponent
npm run test:component -- --spec component/table.cy.ts
```

`npm run test:watch` leaves out the coverage, which would fail for only a part
of the tests. Do not start Cypress twice at the same time, because both would
use the same files.

## Coverage

Both Vitest layers need 100 percent, or their command fails. The report is in
`coverage/`. Files without logic are left out, each with its reason in the
`vitest.config.ts` of the layer. When a line is not covered, write the test or
remove the line.

## What to test

- **Utilities and pipes**: valid and invalid input, and what happens when
  something is missing.
- **Components**: a unit test that renders them and calls
  `expectAccessibleNames`, and a browser test that calls `checkAccessibility`.
  Add a test with the keyboard when people can interact with them.
- **Colors**: every pair of tokens that appears together is in
  `src/app/styles/theme.spec.ts`, which checks the contrast in both themes. A
  new token fails until it has a pair.

## How to write a test

- Unit tests are next to the file they test, and browser tests are in
  `cypress/component`.
- A local `setup()` function builds what a test needs, so no test depends on
  another.
- The helpers in `src/app/testing` find elements without casts. `TableHost`
  binds every input of the table to a signal, and keeps what the table emits.
- `checkAccessibility` runs the WCAG 2.2 AA rules of axe on the whole page, in
  both themes. Do not turn off a rule or leave out an element. Fix the page.
- `cy.press()` leaves out the key code, which the sort headers of Material need.
  `pressEnter` sends the complete key.
- A passing Cypress run can still have a build error in its log. Look for
  `ERROR` after a change to the build or to an import.
