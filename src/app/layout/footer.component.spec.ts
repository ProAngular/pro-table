import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  getHost,
  getNamelessControls,
  getText,
  queryElement,
  settle,
} from 'src/app/testing';

import { FooterComponent } from './footer.component';

async function setup(): Promise<HTMLElement> {
  const fixture: ComponentFixture<FooterComponent> =
    TestBed.createComponent(FooterComponent);
  await settle(fixture);

  return getHost(fixture);
}

describe('FooterComponent', (): void => {
  beforeEach((): void => {
    vi.useFakeTimers({ now: new Date(2031, 5, 15), toFake: ['Date'] });
  });

  afterEach((): void => {
    vi.useRealTimers();
  });

  it('ends the copyright in the current year', async (): Promise<void> => {
    const host: HTMLElement = await setup();

    expect(getText(queryElement(host, 'p', HTMLElement))).toBe(
      'Copyright © Pro Angular 2022 - 2031',
    );
  });

  it('gives every link an accessible name', async (): Promise<void> => {
    expect(getNamelessControls(await setup())).toEqual([]);
  });
});
