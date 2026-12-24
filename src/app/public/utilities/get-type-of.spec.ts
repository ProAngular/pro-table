import { DateTime } from 'luxon';

import { ValueTypeEnum } from './enums';
import { getTypeOf } from './get-type-of';

describe('getTypeOf', (): void => {
  it('tells dates from other objects', (): void => {
    expect(getTypeOf(new Date(2025, 0, 5))).toBe(ValueTypeEnum.DATE);
    expect(getTypeOf(DateTime.local(2025, 1, 5))).toBe(ValueTypeEnum.DATE_TIME);
    expect(getTypeOf({})).toBe(ValueTypeEnum.OBJECT);
  });

  it.each(['a', '', 1, 0, true, null, undefined])(
    'counts %s as a primitive',
    (value: unknown): void => {
      expect(getTypeOf(value)).toBe(ValueTypeEnum.PRIMITIVE);
    },
  );
});
