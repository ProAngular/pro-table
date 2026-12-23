import { DateTime } from 'luxon';

import { getDate } from './get-date';

describe('getDate', (): void => {
  it('returns a Date as it is', (): void => {
    const date: Date = new Date(2025, 0, 5);

    expect(getDate(date)).toBe(date);
  });

  it.each(['2025-01-05', DateTime.local(2025, 1, 5), null])(
    'returns null for %s',
    (value: unknown): void => {
      expect(getDate(value)).toBeNull();
    },
  );
});
