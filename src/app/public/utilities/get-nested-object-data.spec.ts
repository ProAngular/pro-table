import { getNestedObjectData } from './get-nested-object-data';

interface Person {
  address?: { city: string; zip?: string } | null;
  age?: null | number;
  name: string;
}

const PERSON: Person = { address: { city: 'Austin' }, age: 30, name: 'Cara' };

describe('getNestedObjectData', (): void => {
  it('reads a top level value', (): void => {
    expect(getNestedObjectData(PERSON, 'name')).toBe('Cara');
    expect(getNestedObjectData(PERSON, 'age')).toBe(30);
  });

  it('reads a nested value', (): void => {
    expect(getNestedObjectData(PERSON, 'address.city')).toBe('Austin');
  });

  it('returns objects as they are', (): void => {
    expect(getNestedObjectData(PERSON, 'address')).toBe(PERSON.address);
  });

  it('returns null for a null value and a null parent', (): void => {
    const person: Person = { address: null, age: null, name: 'Cara' };

    expect(getNestedObjectData(person, 'age')).toBeNull();
    expect(getNestedObjectData(person, 'address.city')).toBeNull();
  });

  it('returns null when the row leaves out an optional field', (): void => {
    const person: Person = { name: 'Cara' };

    expect(getNestedObjectData(person, 'age')).toBeNull();
    expect(getNestedObjectData(person, 'address.city')).toBeNull();
    expect(getNestedObjectData(PERSON, 'address.zip')).toBeNull();
  });

  it('returns null for a field that is there without a value', (): void => {
    const person: Person = { age: undefined, name: 'Cara' };

    expect(getNestedObjectData(person, 'age')).toBeNull();
  });
});
