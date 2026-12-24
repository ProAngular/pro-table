import { ComponentFixture, TestBed } from '@angular/core/testing';

import { version } from 'package.json';

import {
  expectAccessibleNames,
  getHost,
  getText,
  queryElement,
} from 'src/app/testing';

import { Footer } from './footer';

async function setup(): Promise<HTMLElement> {
  const fixture: ComponentFixture<Footer> = TestBed.createComponent(Footer);
  await fixture.whenStable();

  return getHost(fixture);
}

describe('Footer', (): void => {
  afterEach((): void => {
    vi.useRealTimers();
  });

  it('ends the copyright in the current year', async (): Promise<void> => {
    vi.useFakeTimers({ now: new Date(2031, 5, 15), toFake: ['Date'] });
    const host: HTMLElement = await setup();

    expect(getText(queryElement(host, 'p', HTMLElement))).toBe(
      'Copyright © Pro Angular 2022 - 2031',
    );
  });

  it('shows the version', async (): Promise<void> => {
    const host: HTMLElement = await setup();

    expect(getText(queryElement(host, 'p', HTMLElement, 1))).toBe(
      `Pro Table v${version}`,
    );
    expectAccessibleNames(host);
  });
});
