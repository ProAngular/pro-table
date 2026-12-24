import { Clipboard } from '@angular/cdk/clipboard';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';

import { DateTime } from 'luxon';
import type { MockInstance } from 'vitest';

import {
  TableHost,
  TestRow,
  createRow,
  createRows,
  expectAccessibleNames,
  getHost,
  getText,
  queryElement,
  queryElements,
} from 'src/app/testing';

type Fixture = ComponentFixture<TableHost>;

interface Rendered {
  fixture: Fixture;
  host: TableHost;
}

/** Renders the table after `prepare` has changed its inputs. */
async function setup(prepare?: (host: TableHost) => void): Promise<Rendered> {
  const fixture: Fixture = TestBed.createComponent(TableHost);
  const host: TableHost = fixture.componentInstance;
  prepare?.(host);
  await fixture.whenStable();

  return { fixture, host };
}

function findAll(fixture: Fixture, selector: string): HTMLElement[] {
  return queryElements(getHost(fixture), selector, HTMLElement);
}

function find(fixture: Fixture, selector: string, index?: number): HTMLElement {
  return queryElement(getHost(fixture), selector, HTMLElement, index);
}

function headerCells(fixture: Fixture): HTMLElement[] {
  return findAll(fixture, 'tr.mat-mdc-header-row > *');
}

function headerCell(fixture: Fixture, index: number): HTMLElement {
  return find(fixture, 'tr.mat-mdc-header-row > *', index);
}

const BODY_ROW: string = 'tr.mat-mdc-row:not(.expandable-row)';

/** The text of every cell in each body row. */
function bodyRows(fixture: Fixture): string[][] {
  return findAll(fixture, BODY_ROW).map((row: HTMLElement): string[] =>
    [...row.querySelectorAll('td')].map(getText),
  );
}

function names(fixture: Fixture): Array<string | undefined> {
  return bodyRows(fixture).map(([name]: string[]): string | undefined => name);
}

function headerCheckbox(fixture: Fixture): HTMLInputElement {
  return queryElement(
    getHost(fixture),
    'th mat-checkbox input',
    HTMLInputElement,
  );
}

function rowCheckboxes(fixture: Fixture): HTMLInputElement[] {
  return queryElements(
    getHost(fixture),
    'td mat-checkbox input',
    HTMLInputElement,
  );
}

function rowCheckbox(fixture: Fixture, index: number): HTMLInputElement {
  return queryElement(
    getHost(fixture),
    'td mat-checkbox input',
    HTMLInputElement,
    index,
  );
}

function checkState(input: HTMLInputElement): string {
  if (input.indeterminate) {
    return 'mixed';
  }

  return input.checked ? 'checked' : 'unchecked';
}

const EXTRA_ROW: TestRow = createRow({
  address: { city: 'Denver' },
  age: 41,
  id: 4,
  name: 'Dee',
});

describe('TableComponent', (): void => {
  describe('rendering', (): void => {
    it('renders a header cell per column and a row per data item', async (): Promise<void> => {
      const { fixture }: Rendered = await setup();

      expect(headerCells(fixture).map(getText)).toEqual([
        'Name',
        'City',
        'Age',
        'Active',
      ]);
      expect(bodyRows(fixture)).toEqual([
        ['Cara', 'Austin', '30', 'True'],
        ['Abe', 'Boston', '0', 'False'],
        ['Bo', 'Chicago', 'N/A', 'True'],
      ]);
    });

    it('updates the rows when data changes', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();

      host.data.set(createRows().slice(0, 1));
      await fixture.whenStable();

      expect(names(fixture)).toEqual(['Cara']);
    });

    it('updates the header when columns change', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();

      host.columns.set([{ key: 'name', label: 'Person' }]);
      await fixture.whenStable();

      expect(headerCells(fixture).map(getText)).toEqual(['Person']);
      expect(names(fixture)).toEqual(['Cara', 'Abe', 'Bo']);
    });

    it('formats DateTime and Date values and uses the placeholder for null', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();
      host.columns.set([{ key: 'joined', label: 'Joined' }]);
      host.data.set([
        createRow({ id: 1, joined: DateTime.local(2025, 1, 5, 13, 30) }),
        createRow({ id: 2, joined: new Date(2025, 0, 5) }),
        createRow({ id: 3, joined: null }),
      ]);
      await fixture.whenStable();

      expect(bodyRows(fixture)).toEqual([
        ['01/05/2025, 01:30 PM'],
        ['01/05/2025'],
        ['N/A'],
      ]);
      expect(find(fixture, 'td span[title]').title).toMatch(
        /^01\/05\/2025, 01:30 PM \(.+\)$/,
      );
    });

    it('uses the placeholder for a date that is not valid', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void => {
        h.columns.set([{ key: 'joined', label: 'Joined' }]);
        h.data.set([
          createRow({ joined: new Date('unknown') }),
          createRow({ id: 2, joined: DateTime.invalid('unknown') }),
        ]);
      });

      expect(bodyRows(fixture)).toEqual([['N/A'], ['N/A']]);
    });

    it('renders a template reference object in the cell', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();
      host.columns.set([{ key: 'badge', label: 'Badge' }]);
      host.data.set(
        createRows().map((row: TestRow): TestRow =>
          row.id === 1
            ? {
                ...row,
                badge: {
                  context: { label: 'VIP' },
                  templateRef: host.badgeTemplate(),
                },
              }
            : row,
        ),
      );
      await fixture.whenStable();

      expect(find(fixture, 'td b').textContent).toBe('VIP');
      expect(findAll(fixture, 'button.expandable-row-button')).toHaveLength(0);
      expect(
        bodyRows(fixture).map(([cell]: string[]): string | undefined => cell),
      ).toEqual(['VIP', 'N/A', 'N/A']);
    });
  });

  describe('placeholders', (): void => {
    it.each([null, undefined])(
      'shows the loading placeholder instead of the table when data is %s',
      async (value: null | undefined): Promise<void> => {
        const { fixture }: Rendered = await setup((host: TableHost): void =>
          host.data.set(value),
        );

        expect(getText(find(fixture, 'p.loading'))).toBe('Loading...');
        expect(getHost(fixture).querySelector('table')).toBeNull();
      },
    );

    it('uses placeholderLoading for the loading text', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((host: TableHost): void => {
        host.data.set(null);
        host.placeholderLoading.set('Fetching people...');
      });

      expect(getText(find(fixture, 'p.loading'))).toBe('Fetching people...');
    });

    it('renders the table once data arrives', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.data.set(null),
      );

      host.data.set(createRows());
      await fixture.whenStable();

      expect(getHost(fixture).querySelector('p.loading')).toBeNull();
      expect(names(fixture)).toEqual(['Cara', 'Abe', 'Bo']);
    });

    it('shows placeholderEmptyList for an empty list', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((host: TableHost): void =>
        host.data.set([]),
      );

      expect(getText(find(fixture, 'tr.empty td'))).toBe(
        'No items to display.',
      );
      expect(getHost(fixture).querySelector('p.loading')).toBeNull();
    });

    it('uses a custom placeholderEmptyList', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((host: TableHost): void => {
        host.data.set([]);
        host.placeholderEmptyList.set('Nobody here.');
      });

      expect(getText(find(fixture, 'tr.empty td'))).toBe('Nobody here.');
    });

    it('uses placeholderEmptyData for null values', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((host: TableHost): void =>
        host.placeholderEmptyData.set('--'),
      );

      expect(bodyRows(fixture)[2]).toEqual(['Bo', 'Chicago', '--', 'True']);
    });
  });

  describe('layout options', (): void => {
    it('applies highlight-odd-rows and the odd and even row classes', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();
      const element: HTMLElement = find(fixture, 'pro-table');
      expect(element.classList.contains('highlight-odd-rows')).toBe(false);

      host.highlightOddRows.set(true);
      await fixture.whenStable();

      expect(element.classList.contains('highlight-odd-rows')).toBe(true);
      expect(
        findAll(fixture, BODY_ROW).map((row: HTMLElement): 'even' | 'odd' =>
          row.classList.contains('odd') ? 'odd' : 'even',
        ),
      ).toEqual(['odd', 'even', 'odd']);
    });

    it('makes the header sticky only when stickyHeader is set', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();
      // The CDK always marks the hidden, empty <tfoot> as sticky, so only the
      // header cells say anything about stickyHeader.
      const STICKY_CELL: string = 'th.mat-mdc-table-sticky';
      expect(findAll(fixture, STICKY_CELL)).toHaveLength(0);

      host.stickyHeader.set(true);
      await fixture.whenStable();

      expect(findAll(fixture, STICKY_CELL)).toHaveLength(
        headerCells(fixture).length,
      );

      host.stickyHeader.set(false);
      await fixture.whenStable();

      expect(findAll(fixture, STICKY_CELL)).toHaveLength(0);
    });
  });

  describe('row click', (): void => {
    it('emits rowClick with the row when a row is clicked', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.rowClickEnabled.set(true),
      );

      expect(find(fixture, 'pro-table').classList.contains('clickable')).toBe(
        true,
      );

      find(fixture, BODY_ROW, 1).click();

      expect(host.rowClicks).toEqual([createRows()[1]]);
    });

    it('emits once when a cell is clicked', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.rowClickEnabled.set(true),
      );

      find(fixture, `${BODY_ROW} td`).click();

      expect(host.rowClicks).toEqual([createRows()[0]]);
    });

    it('emits nothing when rowClickEnabled is false', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();

      expect(find(fixture, 'pro-table').classList.contains('clickable')).toBe(
        false,
      );

      find(fixture, BODY_ROW, 0).click();
      find(fixture, `${BODY_ROW} td`).click();

      expect(host.rowClicks).toEqual([]);
    });

    it('copies a copyable cell instead of emitting rowClick', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.rowClickEnabled.set(true);
        h.columns.set([{ copyable: true, key: 'name', label: 'Name' }]);
      });
      const copy: MockInstance<Clipboard['copy']> = vi
        .spyOn(TestBed.inject(Clipboard), 'copy')
        .mockReturnValue(true);
      const open: MockInstance<MatSnackBar['open']> = vi.spyOn(
        TestBed.inject(MatSnackBar),
        'open',
      );

      find(fixture, `${BODY_ROW} td`).click();

      expect(copy).toHaveBeenCalledWith('Cara');
      expect(open).toHaveBeenCalledWith(
        'Copied "Cara" to clipboard!',
        'Close',
        {
          duration: 3000,
        },
      );
      expect(host.rowClicks).toEqual([]);
    });

    it('copies special characters as they are', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void => {
        h.columns.set([{ copyable: true, key: 'name', label: 'Name' }]);
        h.data.set([createRow({ name: 'Bo & <Cara>' })]);
      });
      const copy: MockInstance<Clipboard['copy']> = vi
        .spyOn(TestBed.inject(Clipboard), 'copy')
        .mockReturnValue(true);

      find(fixture, `${BODY_ROW} td`).click();

      expect(copy).toHaveBeenCalledWith('Bo & <Cara>');
    });

    it('treats a click on a blank copyable cell as a row click', async (): Promise<void> => {
      const row: TestRow = createRow({ name: ' ' });
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.rowClickEnabled.set(true);
        h.columns.set([{ copyable: true, key: 'name', label: 'Name' }]);
        h.data.set([row]);
      });
      const copy: MockInstance<Clipboard['copy']> = vi.spyOn(
        TestBed.inject(Clipboard),
        'copy',
      );

      find(fixture, `${BODY_ROW} td`).click();

      expect(copy).not.toHaveBeenCalled();
      expect(host.rowClicks).toEqual([row]);
    });

    it('tells the user when copying fails', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void =>
        h.columns.set([{ copyable: true, key: 'name', label: 'Name' }]),
      );
      vi.spyOn(TestBed.inject(Clipboard), 'copy').mockReturnValue(false);
      const open: MockInstance<MatSnackBar['open']> = vi.spyOn(
        TestBed.inject(MatSnackBar),
        'open',
      );

      find(fixture, `${BODY_ROW} td`).click();

      expect(open).toHaveBeenCalledWith(
        'Failed to copy "Cara" to clipboard!',
        'Close',
        { duration: 3000 },
      );
    });
  });

  describe('selection', (): void => {
    it('has no checkboxes unless selectable is set', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();
      expect(findAll(fixture, 'mat-checkbox')).toHaveLength(0);
      expect(headerCells(fixture)).toHaveLength(4);

      host.selectable.set(true);
      await fixture.whenStable();

      expect(headerCells(fixture)).toHaveLength(5);
      expect(rowCheckboxes(fixture)).toHaveLength(3);
    });

    it('selects and deselects a single row', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );

      rowCheckbox(fixture, 1).click();
      await fixture.whenStable();

      expect(host.selections).toEqual([[createRows()[1]]]);
      expect(rowCheckboxes(fixture).map(checkState)).toEqual([
        'unchecked',
        'checked',
        'unchecked',
      ]);
      expect(checkState(headerCheckbox(fixture))).toBe('mixed');

      rowCheckbox(fixture, 1).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual([]);
      expect(checkState(headerCheckbox(fixture))).toBe('unchecked');
    });

    it('does not emit rowClick when a row checkbox is clicked', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.rowClickEnabled.set(true);
      });

      rowCheckbox(fixture, 0).click();

      expect(host.rowClicks).toEqual([]);
      expect(host.selections).toHaveLength(1);
    });

    it('selects all rows and deselects all rows from the header', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual(createRows());
      expect(checkState(headerCheckbox(fixture))).toBe('checked');
      expect(
        rowCheckboxes(fixture).every(
          (box: HTMLInputElement): boolean => box.checked,
        ),
      ).toBe(true);

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual([]);
      expect(checkState(headerCheckbox(fixture))).toBe('unchecked');
      expect(
        rowCheckboxes(fixture).some(
          (box: HTMLInputElement): boolean => box.checked,
        ),
      ).toBe(false);
    });

    it('checks the header once every row is selected one by one', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );

      for (const box of rowCheckboxes(fixture)) {
        box.click();
      }
      await fixture.whenStable();

      expect(checkState(headerCheckbox(fixture))).toBe('checked');
    });

    it('keeps the header unchecked when there is nothing to select', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.data.set([]);
      });

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(checkState(headerCheckbox(fixture))).toBe('unchecked');
    });

    it('clears the selection with clearSelected()', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );
      headerCheckbox(fixture).click();
      await fixture.whenStable();

      host.table().clearSelected();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual([]);
      expect(checkState(headerCheckbox(fixture))).toBe('unchecked');
      expect(
        rowCheckboxes(fixture).some(
          (box: HTMLInputElement): boolean => box.checked,
        ),
      ).toBe(false);
    });

    it('clears the selection while other data is loading', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );
      headerCheckbox(fixture).click();
      host.data.set(null);
      await fixture.whenStable();

      host.table().clearSelected();
      host.data.set(createRows());
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual([]);
      expect(checkState(headerCheckbox(fixture))).toBe('unchecked');
    });

    it('keeps the all-selected state correct when data changes', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );
      headerCheckbox(fixture).click();
      await fixture.whenStable();
      expect(checkState(headerCheckbox(fixture))).toBe('checked');

      host.data.set([...createRows().slice(0, 2), EXTRA_ROW]);
      await fixture.whenStable();

      expect(checkState(headerCheckbox(fixture))).toBe('mixed');
      expect(rowCheckboxes(fixture).map(checkState)).toEqual([
        'checked',
        'checked',
        'unchecked',
      ]);

      host.data.set(createRows());
      await fixture.whenStable();

      expect(checkState(headerCheckbox(fixture))).toBe('checked');

      host.data.set([]);
      await fixture.whenStable();

      expect(checkState(headerCheckbox(fixture))).not.toBe('checked');
    });

    it('selects every row of the new data after the data changes', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );
      host.data.set([EXTRA_ROW]);
      await fixture.whenStable();

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual([EXTRA_ROW]);
      expect(checkState(headerCheckbox(fixture))).toBe('checked');
    });

    it('keeps a selection across new row objects with the same id', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );
      headerCheckbox(fixture).click();
      await fixture.whenStable();
      const replaced: TestRow[] = createRows();

      host.data.set(replaced);
      await fixture.whenStable();
      expect(
        rowCheckboxes(fixture).every(
          (box: HTMLInputElement): boolean => box.checked,
        ),
      ).toBe(true);

      rowCheckbox(fixture, 0).click();

      const last: readonly TestRow[] = host.selections.at(-1) ?? [];
      expect(last).toHaveLength(2);
      expect(
        last.every((row: TestRow): boolean => replaced.includes(row)),
      ).toBe(true);
    });
  });

  describe('maxSelectableRows', (): void => {
    it('disables the unselected checkboxes at the limit', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.maxSelectableRows.set(2);
      });

      rowCheckbox(fixture, 0).click();
      rowCheckbox(fixture, 1).click();
      await fixture.whenStable();

      expect(
        rowCheckboxes(fixture).map(
          (box: HTMLInputElement): boolean => box.disabled,
        ),
      ).toEqual([false, false, true]);

      rowCheckbox(fixture, 2).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual(createRows().slice(0, 2));

      rowCheckbox(fixture, 0).click();
      await fixture.whenStable();

      expect(rowCheckbox(fixture, 2).disabled).toBe(false);
    });

    it('refuses a click that arrives before the checkboxes are disabled', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.maxSelectableRows.set(1);
      });
      const open: MockInstance<MatSnackBar['open']> = vi.spyOn(
        TestBed.inject(MatSnackBar),
        'open',
      );

      rowCheckbox(fixture, 0).click();
      rowCheckbox(fixture, 1).click();
      await fixture.whenStable();

      expect(host.selections).toEqual([createRows().slice(0, 1)]);
      expect(open).toHaveBeenCalledWith(
        'You can only select up to 1 rows.',
        'Close',
        { duration: 3000 },
      );
    });

    it('stops select all at the limit and tells the user', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.maxSelectableRows.set(2);
      });
      const open: MockInstance<MatSnackBar['open']> = vi.spyOn(
        TestBed.inject(MatSnackBar),
        'open',
      );

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual(createRows().slice(0, 2));
      expect(open).toHaveBeenCalledWith(
        'You can only select up to 2 rows.',
        'Close',
        { duration: 3000 },
      );
      expect(checkState(headerCheckbox(fixture))).toBe('mixed');

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual([]);
    });

    it('shows a partial selection after select all fills up the limit', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.maxSelectableRows.set(2);
      });
      rowCheckbox(fixture, 0).click();
      await fixture.whenStable();

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(rowCheckboxes(fixture).map(checkState)).toEqual([
        'checked',
        'checked',
        'unchecked',
      ]);
      expect(checkState(headerCheckbox(fixture))).toBe('mixed');
    });

    it('clears rows that left the data when the limit is full', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.maxSelectableRows.set(2);
      });
      headerCheckbox(fixture).click();
      host.data.set([EXTRA_ROW]);
      await fixture.whenStable();
      expect(rowCheckbox(fixture, 0).disabled).toBe(true);
      expect(checkState(headerCheckbox(fixture))).toBe('mixed');

      headerCheckbox(fixture).click();
      await fixture.whenStable();

      expect(host.selections.at(-1)).toEqual([]);
      expect(rowCheckbox(fixture, 0).disabled).toBe(false);
      expect(checkState(headerCheckbox(fixture))).toBe('unchecked');

      host.data.set(createRows());
      await fixture.whenStable();

      expect(rowCheckboxes(fixture).map(checkState)).toEqual([
        'unchecked',
        'unchecked',
        'unchecked',
      ]);
    });

    it('unchecks the header after the last row is deselected', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.maxSelectableRows.set(2);
      });
      headerCheckbox(fixture).click();
      await fixture.whenStable();

      for (const index of [0, 1]) {
        rowCheckbox(fixture, index).click();
        await fixture.whenStable();
      }

      expect(checkState(headerCheckbox(fixture))).toBe('unchecked');
    });

    it('leaves a refused row unchecked', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.maxSelectableRows.set(1);
      });

      rowCheckbox(fixture, 0).click();
      rowCheckbox(fixture, 1).click();
      await fixture.whenStable();

      expect(rowCheckboxes(fixture).map(checkState)).toEqual([
        'checked',
        'unchecked',
        'unchecked',
      ]);
    });

    it('reads a numeric string as a number', async (): Promise<void> => {
      const { host }: Rendered = await setup((h: TableHost): void =>
        h.maxSelectableRows.set('2'),
      );

      expect(host.table().maxSelectableRows()).toBe(2);
    });

    it.each([null, undefined, 'abc', '', {}])(
      'maps %j to null and applies no limit',
      async (value: unknown): Promise<void> => {
        const { fixture, host }: Rendered = await setup(
          (h: TableHost): void => {
            h.selectable.set(true);
            h.maxSelectableRows.set(value);
          },
        );
        expect(host.table().maxSelectableRows()).toBeNull();

        headerCheckbox(fixture).click();
        await fixture.whenStable();

        expect(host.selections.at(-1)).toEqual(createRows());
        expect(
          rowCheckboxes(fixture).some(
            (box: HTMLInputElement): boolean => box.disabled,
          ),
        ).toBe(false);
      },
    );
  });

  describe('sorting', (): void => {
    it('emits sortChange with a TableSortChangeEvent on a header click', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();
      const nameHeader: HTMLElement = headerCell(fixture, 0);

      nameHeader.click();
      nameHeader.click();
      nameHeader.click();

      expect(host.sorts).toEqual([
        { direction: 'asc', key: 'name' },
        { direction: 'desc', key: 'name' },
        { direction: null, key: null },
      ]);
    });

    it('emits the sortKey when a column has one', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();

      headerCell(fixture, 1).click();

      expect(host.sorts).toEqual([{ direction: 'asc', key: 'cityName' }]);
    });

    it('does not emit for a column that is not sortable', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup();

      headerCell(fixture, 2).click();

      expect(host.sorts).toEqual([]);
    });

    it('applies initialSort on the first render', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.initialSort.set({ direction: 'desc', key: 'name' }),
      );

      expect(host.sorts).toEqual([{ direction: 'desc', key: 'name' }]);
      expect(headerCell(fixture, 0).getAttribute('aria-sort')).toBe(
        'descending',
      );
    });

    it('applies initialSort when the data arrives after the first render', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.data.set(null);
        h.initialSort.set({ direction: 'asc', key: 'name' });
      });
      expect(host.sorts).toEqual([]);

      host.data.set(createRows());
      await fixture.whenStable();

      expect(host.sorts).toEqual([{ direction: 'asc', key: 'name' }]);
      expect(headerCell(fixture, 0).getAttribute('aria-sort')).toBe(
        'ascending',
      );
      expect(headerCell(fixture, 1).getAttribute('aria-sort')).toBe('none');
    });

    it('does not emit on the first render without initialSort', async (): Promise<void> => {
      const { host }: Rendered = await setup();

      expect(host.sorts).toEqual([]);
    });

    it('changes the row order when the consumer sorts the data', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.autoSort.set(true),
      );
      expect(names(fixture)).toEqual(['Cara', 'Abe', 'Bo']);

      headerCell(fixture, 0).click();
      await fixture.whenStable();
      expect(names(fixture)).toEqual(['Abe', 'Bo', 'Cara']);

      headerCell(fixture, 0).click();
      await fixture.whenStable();
      expect(names(fixture)).toEqual(['Cara', 'Bo', 'Abe']);
      expect(host.sorts).toHaveLength(2);
    });
  });

  describe('expandable rows', (): void => {
    async function createExpandable(): Promise<Rendered> {
      const created: Rendered = await setup((h: TableHost): void =>
        h.rowClickEnabled.set(true),
      );
      const { fixture, host }: Rendered = created;
      host.columns.set([
        { key: 'name', label: 'Name' },
        { key: 'details', label: 'More' },
      ]);
      host.data.set(
        createRows().map((row: TestRow): TestRow =>
          row.id === 1
            ? row
            : {
                ...row,
                details: {
                  context: { name: row.name },
                  isExpanded: false,
                  templateRef: host.detailTemplate(),
                },
              },
        ),
      );
      await fixture.whenStable();
      return created;
    }

    const BUTTON: string = 'button.expandable-row-button';

    function button(fixture: Fixture, index: number): HTMLElement {
      return find(fixture, BUTTON, index);
    }

    function openRows(fixture: Fixture): string[] {
      return findAll(fixture, '.expandable-row-details.open').map(getText);
    }

    it('renders an expand button for each expandable object', async (): Promise<void> => {
      const { fixture }: Rendered = await createExpandable();

      expect(bodyRows(fixture)).toEqual([
        ['Cara', 'N/A'],
        ['Abe', 'Expand'],
        ['Bo', 'Expand'],
      ]);
      expect(openRows(fixture)).toEqual([]);
    });

    it('opens and closes the detail row without emitting rowClick', async (): Promise<void> => {
      const { fixture, host }: Rendered = await createExpandable();

      button(fixture, 0).click();
      await fixture.whenStable();

      expect(getText(button(fixture, 0))).toBe('Collapse');
      expect(openRows(fixture)).toEqual(['Details for Abe']);

      button(fixture, 0).click();
      await fixture.whenStable();

      expect(getText(button(fixture, 0))).toBe('Expand');
      expect(openRows(fixture)).toEqual([]);
      expect(host.rowClicks).toEqual([]);
    });

    it('keeps one detail row open at a time', async (): Promise<void> => {
      const { fixture }: Rendered = await createExpandable();

      button(fixture, 0).click();
      await fixture.whenStable();
      button(fixture, 1).click();
      await fixture.whenStable();

      expect(findAll(fixture, BUTTON).map(getText)).toEqual([
        'Expand',
        'Collapse',
      ]);
      expect(openRows(fixture)).toEqual(['Details for Bo']);
    });
  });

  describe('trackByFn', (): void => {
    it('defaults to the id of the row', async (): Promise<void> => {
      const { host }: Rendered = await setup();

      expect(host.table().trackByFn()(0, createRow({ id: 7 }))).toBe(7);
    });

    it('keys the selection by a custom trackByFn', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void => {
        h.selectable.set(true);
        h.trackByFn.set((_index: number, item: TestRow): string => item.name);
      });
      rowCheckbox(fixture, 0).click();
      await fixture.whenStable();

      host.data.set(
        createRows().map((row: TestRow): TestRow => ({
          ...row,
          id: row.id + 10,
        })),
      );
      await fixture.whenStable();

      expect(rowCheckboxes(fixture).map(checkState)).toEqual([
        'checked',
        'unchecked',
        'unchecked',
      ]);
    });

    it('loses the selection when the default key changes', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );
      rowCheckbox(fixture, 0).click();
      await fixture.whenStable();

      host.data.set(
        createRows().map((row: TestRow): TestRow => ({
          ...row,
          id: row.id + 10,
        })),
      );
      await fixture.whenStable();

      expect(
        rowCheckboxes(fixture).some(
          (box: HTMLInputElement): boolean => box.checked,
        ),
      ).toBe(false);
    });
  });

  describe('accessibility', (): void => {
    it('uses th elements for every header cell', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );

      const cells: HTMLElement[] = headerCells(fixture);
      expect(cells).toHaveLength(5);
      expect(
        cells.every((cell: HTMLElement): boolean => cell.tagName === 'TH'),
      ).toBe(true);
      expect(getHost(fixture).querySelector('table')).not.toBeNull();
    });

    it('gives every selection checkbox an accessible name', async (): Promise<void> => {
      const { fixture }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );

      expect(headerCheckbox(fixture).getAttribute('aria-label')).toBe(
        'Select all rows',
      );
      expect(
        rowCheckboxes(fixture).map((box: HTMLInputElement): null | string =>
          box.getAttribute('aria-label'),
        ),
      ).toEqual(['Select row 1', 'Select row 2', 'Select row 3']);
      expectAccessibleNames(getHost(fixture));
    });

    it('keeps row checkbox names unique after the data changes', async (): Promise<void> => {
      const { fixture, host }: Rendered = await setup((h: TableHost): void =>
        h.selectable.set(true),
      );

      host.data.set([EXTRA_ROW]);
      await fixture.whenStable();

      expect(
        rowCheckboxes(fixture).map((box: HTMLInputElement): null | string =>
          box.getAttribute('aria-label'),
        ),
      ).toEqual(['Select row 1']);
    });

    it('reports the sort state in aria-sort on a sortable header', async (): Promise<void> => {
      const { fixture }: Rendered = await setup();
      const nameHeader: HTMLElement = headerCell(fixture, 0);
      expect(nameHeader.getAttribute('aria-sort')).toBe('none');

      nameHeader.click();
      await fixture.whenStable();
      expect(nameHeader.getAttribute('aria-sort')).toBe('ascending');

      nameHeader.click();
      await fixture.whenStable();
      expect(nameHeader.getAttribute('aria-sort')).toBe('descending');

      nameHeader.click();
      await fixture.whenStable();
      expect(nameHeader.getAttribute('aria-sort')).toBe('none');
    });
  });
});
