import { DateTime } from 'luxon';

/** Works like `typeof`, but tells `date` and `datetime` from other objects. */
export function getTypeOf(value: unknown): string {
  if (value instanceof Date) {
    return 'date';
  }

  if (value instanceof DateTime) {
    return 'datetime';
  }

  return typeof value;
}
