import { DateTime } from 'luxon';

import { getTypeOf } from './get-type-of';

describe('getTypeOf', (): void => {
  it('tells dates from other objects', (): void => {
    expect(getTypeOf(new Date(2025, 0, 5))).toBe('date');
    expect(getTypeOf(DateTime.local(2025, 1, 5))).toBe('datetime');
  });

  it('falls back to typeof', (): void => {
    expect(getTypeOf('a')).toBe('string');
    expect(getTypeOf(1)).toBe('number');
    expect(getTypeOf({})).toBe('object');
    expect(getTypeOf(null)).toBe('object');
    expect(getTypeOf(undefined)).toBe('undefined');
  });
});
