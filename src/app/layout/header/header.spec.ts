import { ComponentFixture, TestBed } from '@angular/core/testing';

import { expectAccessibleNames, getHost, queryElements } from 'src/app/testing';

import { Header } from './header';

describe('Header', (): void => {
  it('links to the website and to the repository', async (): Promise<void> => {
    const fixture: ComponentFixture<Header> = TestBed.createComponent(Header);
    await fixture.whenStable();
    const host: HTMLElement = getHost(fixture);

    expect(
      queryElements(host, 'header > a', HTMLAnchorElement).map(
        (link: HTMLAnchorElement): string => link.href,
      ),
    ).toEqual([
      'https://www.proangular.com/',
      'https://github.com/ProAngular/pro-table',
    ]);
    expectAccessibleNames(host);
  });
});
