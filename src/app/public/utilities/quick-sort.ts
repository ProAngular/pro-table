import { SortDirection } from '@angular/material/sort';

function hasKey<T extends object>(row: T, key: PropertyKey): key is keyof T {
  return key in row;
}

function readValue<T extends object>(
  row: T,
  key: string,
): T[keyof T] | undefined {
  return hasKey(row, key) ? row[key] : undefined;
}

/**
 * Returns a sorted copy. The key can be any string, as in a sort event of the
 * table. Rows without a value come last in both directions.
 */
export function quickSort<T extends object>(
  data: readonly T[],
  key: string,
  direction: null | SortDirection,
): readonly T[] {
  return [...data].sort((a: T, b: T): number => {
    const valueA: T[keyof T] | undefined = readValue(a, key);
    const valueB: T[keyof T] | undefined = readValue(b, key);

    if (valueA === null || valueA === undefined) {
      return 1;
    }
    if (valueB === null || valueB === undefined) {
      return -1;
    }

    if (valueA < valueB) {
      return direction === 'asc' ? -1 : 1;
    }
    if (valueA > valueB) {
      return direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
}
