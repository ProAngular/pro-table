import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  expectAccessibleNames,
  getHost,
  getText,
  queryElement,
} from 'src/app/testing';

import { App } from './app';
import { appConfig } from './app.config';

async function setup(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture: ComponentFixture<App> = TestBed.createComponent(App);
  await fixture.whenStable();

  return getHost(fixture);
}

describe('App', (): void => {
  it('shows the example between the header and the footer', async (): Promise<void> => {
    const host: HTMLElement = await setup();

    expect(
      [...host.children].map((element: Element): string => element.tagName),
    ).toEqual(['PRO-HEADER', 'MAIN', 'PRO-FOOTER']);
    expect(getText(queryElement(host, 'main > h1', HTMLElement))).toBe(
      '@proangular/pro-table',
    );
    expect(host.querySelector('main > pro-table-example')).not.toBeNull();
    expectAccessibleNames(host);
  });
});
