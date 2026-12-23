import { ComponentFixture } from '@angular/core/testing';

/** Renders, waits for the work that started, then renders its result. */
export async function settle(
  fixture: ComponentFixture<unknown>,
): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}
