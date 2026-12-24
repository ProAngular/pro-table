import { ElementRef } from '@angular/core';

import { scrollTop } from './scroll-top';

function setup(): {
  elementRef: ElementRef<HTMLElement>;
  scrolls: unknown[];
} {
  const element: HTMLElement = document.createElement('div');
  const scrolls: unknown[] = [];
  vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 200, 0, 0),
  );
  vi.spyOn(window, 'scrollTo').mockImplementation(
    (...options: unknown[]): void => {
      scrolls.push(...options);
    },
  );
  vi.stubGlobal('scrollY', 50);
  onTestFinished((): void => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  return { elementRef: new ElementRef<HTMLElement>(element), scrolls };
}

describe('scrollTop', (): void => {
  it('scrolls to the element wherever the page is', (): void => {
    const { elementRef, scrolls }: ReturnType<typeof setup> = setup();

    scrollTop(elementRef);

    expect(scrolls).toEqual([{ behavior: 'smooth', top: 250 }]);
  });

  it('leaves room above the element', (): void => {
    const { elementRef, scrolls }: ReturnType<typeof setup> = setup();

    scrollTop(elementRef, { offset: 64 });

    expect(scrolls).toEqual([{ behavior: 'smooth', top: 186 }]);
  });
});
