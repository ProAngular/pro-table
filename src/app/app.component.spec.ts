import { ComponentFixture, TestBed } from '@angular/core/testing';

import {
  getHost,
  getNamelessControls,
  getText,
  queryElement,
  settle,
} from 'src/app/testing';

import { AppComponent } from './app.component';
import { appConfig } from './app.config';

async function setup(): Promise<HTMLElement> {
  TestBed.configureTestingModule({ providers: appConfig.providers });
  const fixture: ComponentFixture<AppComponent> =
    TestBed.createComponent(AppComponent);
  await settle(fixture);

  return getHost(fixture);
}

describe('AppComponent', (): void => {
  it('shows the example between the header and the footer', async (): Promise<void> => {
    const host: HTMLElement = await setup();

    expect(
      [...host.children].map((element: Element): string => element.tagName),
    ).toEqual(['PRO-HEADER', 'PRO-BODY', 'PRO-FOOTER']);
    expect(getText(queryElement(host, 'pro-body h2', HTMLElement))).toBe(
      '@proangular/pro-table',
    );
    expect(
      queryElement(host, 'pro-body pro-table-example', HTMLElement),
    ).toBeTruthy();
  });

  it('gives every control an accessible name', async (): Promise<void> => {
    expect(getNamelessControls(await setup())).toEqual([]);
  });
});
