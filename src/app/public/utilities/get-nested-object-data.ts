import { isNonEmptyPrimitive } from './type-checks';
import { DefinedPrimitive, NestedKeysOfString } from './types';

/**
 * Follows a dotted key such as `address.city` into a row. Returns `null` when a
 * part of the way is missing, because optional fields can be left out.
 */
export function getNestedObjectData<T>(
  data: T,
  stringKeys: NestedKeysOfString<T>,
): DefinedPrimitive | null | object {
  let value: unknown = data;

  for (const key of stringKeys.split('.')) {
    if (
      !(value instanceof Object) ||
      !Object.prototype.hasOwnProperty.call(value, key)
    ) {
      return null;
    }

    value = Reflect.get(value, key);
  }

  return isNonEmptyPrimitive(value) || typeof value === 'object' ? value : null;
}
