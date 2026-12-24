import { ElementRef, TemplateRef } from '@angular/core';

import { jsonSafeReplacer } from './json-safe-replacer';

function named(): number {
  return 1;
}

describe('jsonSafeReplacer', (): void => {
  it.each([
    '__ngContext__',
    '_def',
    'blueprint',
    'templateRef',
    'viewContainerRef',
  ])('drops %s, which holds Angular internals', (key: string): void => {
    expect(jsonSafeReplacer(key, { a: 1 })).toBeUndefined();
  });

  it('replaces templates, elements and functions with labels', (): void => {
    const templateRef: unknown = Object.create(TemplateRef.prototype);
    const elementRef: ElementRef<HTMLElement> = new ElementRef<HTMLElement>(
      document.createElement('div'),
    );

    expect(jsonSafeReplacer('k', templateRef)).toBe('[TemplateRef]');
    expect(jsonSafeReplacer('k', elementRef)).toBe('[ElementRef]');
    expect(jsonSafeReplacer('k', named)).toBe('[Function named]');
    expect(jsonSafeReplacer('k', (): number => 2)).toBe('[Function anonymous]');
  });

  it('passes other values through', (): void => {
    expect(jsonSafeReplacer('k', 'text')).toBe('text');
    expect(jsonSafeReplacer('k', 5)).toBe(5);
    expect(jsonSafeReplacer('k', null)).toBeNull();
  });

  it('works with JSON.stringify', (): void => {
    expect(
      JSON.stringify(
        { a: 1, nested: { b: 'two' }, templateRef: {} },
        jsonSafeReplacer,
      ),
    ).toBe('{"a":1,"nested":{"b":"two"}}');
  });
});
