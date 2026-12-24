import { ElementRef } from '@angular/core';

/** Scrolls the page to an element. The offset leaves room for a fixed header. */
export function scrollTop(
  elementRef: ElementRef<HTMLElement>,
  { offset = 0 }: { offset?: number } = {},
): void {
  const top: number =
    elementRef.nativeElement.getBoundingClientRect().top +
    window.scrollY -
    offset;

  window.scrollTo({ behavior: 'smooth', top });
}
