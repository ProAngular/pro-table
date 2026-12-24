import { SortDirection } from '@angular/material/sort';

import { quickSort } from './quick-sort';

interface Row {
  id: number;
  value?: null | number | string;
}

function setup(...values: Array<Row['value']>): Row[] {
  return values.map((value: Row['value'], index: number): Row => ({
    id: index,
    value,
  }));
}

function readValues(rows: readonly Row[]): Array<Row['value']> {
  return rows.map((row: Row): Row['value'] => row.value);
}

describe('quickSort', (): void => {
  it('sorts numbers in both directions without changing the input', (): void => {
    const rows: Row[] = setup(2, 3, 1);

    expect(readValues(quickSort(rows, 'value', 'asc'))).toEqual([1, 2, 3]);
    expect(readValues(quickSort(rows, 'value', 'desc'))).toEqual([3, 2, 1]);
    expect(readValues(rows)).toEqual([2, 3, 1]);
  });

  it('sorts strings', (): void => {
    expect(
      readValues(quickSort(setup('Bo', 'Cara', 'Abe'), 'value', 'asc')),
    ).toEqual(['Abe', 'Bo', 'Cara']);
  });

  it('keeps the order of equal values', (): void => {
    const rows: readonly Row[] = quickSort(setup(2, 1, 1), 'value', 'asc');

    expect(rows.map((row: Row): number => row.id)).toEqual([1, 2, 0]);
  });

  it.each<[SortDirection, number[]]>([
    ['asc', [1, 2]],
    ['desc', [2, 1]],
  ])(
    'puts rows without a value last when it sorts %s',
    (direction: SortDirection, expected: number[]): void => {
      const rows: Row[] = [...setup(2, null, 1, undefined), { id: 4 }];

      expect(
        readValues(quickSort(rows, 'value', direction)).slice(0, 2),
      ).toEqual(expected);
    },
  );
});
