import { Clipboard } from '@angular/cdk/clipboard';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';

import type { MockInstance } from 'vitest';

import {
  getHost,
  getNamelessControls,
  getText,
  queryElement,
  queryElements,
  settle,
} from 'src/app/testing';

import { TableExampleComponent } from './table-example.component';

const BODY_ROW: string = 'tr.mat-mdc-row:not(.expandable-row)';
const ROW_CHECKBOX: string = 'td mat-checkbox input';

interface Rendered {
  fixture: ComponentFixture<TableExampleComponent>;
  host: HTMLElement;
}

async function setup(...options: string[]): Promise<Rendered> {
  const fixture: ComponentFixture<TableExampleComponent> =
    TestBed.createComponent(TableExampleComponent);
  const rendered: Rendered = { fixture, host: getHost(fixture) };
  await settle(fixture);
  for (const option of options) {
    await toggle(rendered, option);
  }

  return rendered;
}

/** Clicks the checkbox of the option with this label. */
async function toggle(
  { fixture, host }: Rendered,
  label: string,
): Promise<void> {
  const option: HTMLElement | undefined = queryElements(
    host,
    '.options-group mat-checkbox',
    HTMLElement,
  ).find((checkbox: HTMLElement): boolean => getText(checkbox) === label);

  if (!option) {
    throw new Error(`There is no option "${label}".`);
  }

  queryElement(option, 'input', HTMLInputElement).click();
  await settle(fixture);
}

async function click(
  { fixture, host }: Rendered,
  selector: string,
  index?: number,
): Promise<void> {
  queryElement(host, selector, HTMLElement, index).click();
  await settle(fixture);
}

/** The text of the first cells of a column, from the top. */
function column({ host }: Rendered, index: number): string[] {
  return queryElements(host, BODY_ROW, HTMLTableRowElement)
    .slice(0, 3)
    .map((row: HTMLTableRowElement): string =>
      getText(queryElement(row, 'td', HTMLElement, index)),
    );
}

function selectedRows({ host }: Rendered): string {
  return queryElement(host, 'textarea', HTMLTextAreaElement).value;
}

describe('TableExampleComponent', (): void => {
  it('lists every row by ID', async (): Promise<void> => {
    const rendered: Rendered = await setup();

    expect(rendered.host.querySelectorAll(BODY_ROW)).toHaveLength(20);
    expect(column(rendered, 0)).toEqual(['1', '2', '3']);
    expect(column(rendered, 2)).toEqual([
      'Luke Skywalker',
      'Darth Vader',
      'Leia Organa',
    ]);
  });

  it('gives every control an accessible name', async (): Promise<void> => {
    const { host }: Rendered = await setup(
      'Selectable Rows',
      'Enable Expandable Rows',
    );

    expect(getNamelessControls(host)).toEqual([]);
  });

  it('sorts by a header and returns to the first order', async (): Promise<void> => {
    const rendered: Rendered = await setup('Sortable Headers');
    const AGE_HEADER: string = 'th.mat-column-age';

    await click(rendered, AGE_HEADER);
    expect(column(rendered, 1)).toEqual(['19', '19', '19']);

    await click(rendered, AGE_HEADER);
    expect(column(rendered, 1)).toEqual(['900', '600', '200']);

    await click(rendered, AGE_HEADER);
    expect(column(rendered, 0)).toEqual(['1', '2', '3']);
  });

  it('ignores a click on a header until sorting is on', async (): Promise<void> => {
    const rendered: Rendered = await setup();

    await click(rendered, 'th.mat-column-age');

    expect(column(rendered, 0)).toEqual(['1', '2', '3']);
  });

  it('shows the selected rows without their templates', async (): Promise<void> => {
    const rendered: Rendered = await setup(
      'Enable Expandable Rows',
      'Selectable Rows',
    );
    expect(selectedRows(rendered)).toBe('[]');

    await click(rendered, ROW_CHECKBOX, 1);

    expect(JSON.parse(selectedRows(rendered))).toEqual([
      {
        age: 45,
        email: 'vader@sith.com',
        homePlanet: 'Tatooine',
        id: 2,
        lightsaberColor: 'Red',
        name: 'Darth Vader',
      },
    ]);
  });

  it('limits the selection to three rows', async (): Promise<void> => {
    const rendered: Rendered = await setup(
      'Selectable Rows',
      'Max Select of 3',
    );

    for (const index of [0, 1, 2]) {
      await click(rendered, ROW_CHECKBOX, index);
    }

    expect(
      queryElement(rendered.host, ROW_CHECKBOX, HTMLInputElement, 3).disabled,
    ).toBe(true);
  });

  it('opens the details of a row', async (): Promise<void> => {
    const rendered: Rendered = await setup('Enable Expandable Rows');

    await click(rendered, '.expandable-row-button', 4);

    expect(
      JSON.parse(getText(queryElement(rendered.host, 'pre', HTMLPreElement))),
    ).toMatchObject({ id: 5, name: 'Yoda' });
  });

  it('says which row was clicked', async (): Promise<void> => {
    const rendered: Rendered = await setup('Row Click Event');
    const open: MockInstance<MatSnackBar['open']> = vi.spyOn(
      TestBed.inject(MatSnackBar),
      'open',
    );

    await click(rendered, BODY_ROW, 2);

    expect(open).toHaveBeenCalledWith('Row clicked with ID: 3', 'Close', {
      duration: 3000,
    });
  });

  it('copies an email', async (): Promise<void> => {
    const rendered: Rendered = await setup('Copy Email on Click');
    const copy: MockInstance<Clipboard['copy']> = vi
      .spyOn(TestBed.inject(Clipboard), 'copy')
      .mockReturnValue(true);

    await click(rendered, 'td.mat-column-email');

    expect(copy).toHaveBeenCalledWith('luke@jedi.com');
  });

  it.each([
    ['Highlight Odd Rows', 'pro-table.highlight-odd-rows'],
    ['Sticky Header', 'th.mat-mdc-table-sticky'],
  ])(
    'turns on "%s"',
    async (label: string, selector: string): Promise<void> => {
      const { host }: Rendered = await setup(label);

      expect(host.querySelector(selector)).not.toBeNull();
    },
  );
});
