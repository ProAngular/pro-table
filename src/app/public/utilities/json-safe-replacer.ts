import { ElementRef, TemplateRef } from '@angular/core';

/** Angular internals, which refer back to themselves. */
const DROPPED_KEYS: ReadonlySet<string> = new Set<string>([
  '__ngContext__',
  '_def',
  'blueprint',
  'templateRef',
  'viewContainerRef',
]);

/** Lets `JSON.stringify` print rows that hold templates or elements. */
export function jsonSafeReplacer(key: string, value: unknown): unknown {
  if (DROPPED_KEYS.has(key)) {
    return undefined;
  }

  if (value instanceof TemplateRef) {
    return '[TemplateRef]';
  }

  if (value instanceof ElementRef) {
    return '[ElementRef]';
  }

  if (typeof value === 'function') {
    return `[Function ${value.name || 'anonymous'}]`;
  }

  return value;
}
