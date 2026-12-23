import { computeAccessibleName } from 'dom-accessibility-api';

const INTERACTIVE: string =
  'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"]';

/**
 * Returns the controls that have no name for a screen reader, as HTML so that a
 * failing test shows which ones they are.
 */
export function getNamelessControls(root: ParentNode): string[] {
  return [...root.querySelectorAll(INTERACTIVE)]
    .filter((element: Element): boolean => !computeAccessibleName(element))
    .map((element: Element): string => element.outerHTML);
}
