import { getNestedObjectData } from './get-nested-object-data';
import { DefinedPrimitive, NestedKeysOfString } from './types';

/**
 * Returns what a cell shows. Zero and booleans become text, so the template
 * does not mistake them for a missing value.
 */
export function getData<T>(
  dataSourceItem: T,
  columnKey: NestedKeysOfString<T>,
  placeholderEmptyData: string,
): DefinedPrimitive | object {
  const data: DefinedPrimitive | null | object = getNestedObjectData<T>(
    dataSourceItem,
    columnKey,
  );

  if (data === 0) {
    return '0';
  }

  if (typeof data === 'boolean') {
    return data ? 'True' : 'False';
  }

  return data ?? placeholderEmptyData;
}
