function check<T extends Element>(
  element: Element | undefined,
  selector: string,
  type: new () => T,
): T {
  if (!(element instanceof type)) {
    throw new Error(`No ${type.name} matches "${selector}".`);
  }

  return element;
}

/**
 * Finds an element and checks its type, so a spec needs no cast. It throws when
 * nothing matches, which fails the test at the line that asked for the element.
 * The index picks one of several matches.
 */
export function queryElement<T extends Element>(
  root: ParentNode,
  selector: string,
  type: new () => T,
  index: number = 0,
): T {
  return check([...root.querySelectorAll(selector)][index], selector, type);
}

/** Finds every match. An empty list is fine, a match of another type is not. */
export function queryElements<T extends Element>(
  root: ParentNode,
  selector: string,
  type: new () => T,
): T[] {
  return [...root.querySelectorAll(selector)].map((element: Element): T =>
    check(element, selector, type),
  );
}
