import { DateTime } from 'luxon';

import { getData } from './get-data';

interface Person {
  active: boolean;
  age: null | number;
  name: string;
}

const PERSON: Person = { active: true, age: 30, name: 'Cara' };

describe('getData', (): void => {
  it('returns strings and numbers as they are', (): void => {
    expect(getData(PERSON, 'name', 'N/A')).toBe('Cara');
    expect(getData(PERSON, 'age', 'N/A')).toBe(30);
  });

  it('turns zero into a string so it is not treated as empty', (): void => {
    expect(getData({ ...PERSON, age: 0 }, 'age', 'N/A')).toBe('0');
  });

  it('turns booleans into True and False', (): void => {
    expect(getData(PERSON, 'active', 'N/A')).toBe('True');
    expect(getData({ ...PERSON, active: false }, 'active', 'N/A')).toBe(
      'False',
    );
  });

  it('uses the placeholder for null', (): void => {
    expect(getData({ ...PERSON, age: null }, 'age', '--')).toBe('--');
  });

  it('uses the placeholder for dates that are not valid', (): void => {
    const row: { date: Date; dateTime: DateTime } = {
      date: new Date('unknown'),
      dateTime: DateTime.invalid('unknown'),
    };

    expect(getData(row, 'date', '--')).toBe('--');
    expect(getData(row, 'dateTime', '--')).toBe('--');
  });

  it('returns dates and DateTime values untouched', (): void => {
    const row: { date: Date; dateTime: DateTime } = {
      date: new Date(2025, 0, 5),
      dateTime: DateTime.local(2025, 1, 5),
    };

    expect(getData(row, 'date', 'N/A')).toBe(row.date);
    expect(getData(row, 'dateTime', 'N/A')).toBe(row.dateTime);
  });
});
