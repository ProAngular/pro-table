import { computeAccessibleName } from 'dom-accessibility-api';

const INTERACTIVE: string =
  'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"]';

/**
 * Fails when a control has no name for a screen reader. It is a quick check for
 * every component. The browser tests run all the axe rules.
 */
export function expectAccessibleNames(root: ParentNode): void {
  const nameless: string[] = [...root.querySelectorAll(INTERACTIVE)]
    .filter((element: Element): boolean => !computeAccessibleName(element))
    .map((element: Element): string => element.outerHTML);

  expect(nameless, 'controls without an accessible name').toEqual([]);
}
