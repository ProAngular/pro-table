import { DateTime } from 'luxon';

import { ValueTypeEnum } from './enums';
import { isPrimitive } from './type-checks';

/** Tells dates from other objects, which `typeof` does not. */
export function getTypeOf(value: unknown): ValueTypeEnum {
  if (value instanceof Date) {
    return ValueTypeEnum.DATE;
  }

  if (value instanceof DateTime) {
    return ValueTypeEnum.DATE_TIME;
  }

  return isPrimitive(value) ? ValueTypeEnum.PRIMITIVE : ValueTypeEnum.OBJECT;
}
