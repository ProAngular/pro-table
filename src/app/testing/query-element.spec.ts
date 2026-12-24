import { queryElement, queryElements } from './query-element';

function setup(): HTMLElement {
  const root: HTMLElement = document.createElement('div');
  root.innerHTML = '<input id="a" /><input id="b" />';

  return root;
}

describe('queryElement', (): void => {
  it('returns the first match with its type', (): void => {
    const input: HTMLInputElement = queryElement(
      setup(),
      'input',
      HTMLInputElement,
    );

    expect(input.id).toBe('a');
  });

  it('returns the match at an index', (): void => {
    expect(queryElement(setup(), 'input', HTMLInputElement, 1).id).toBe('b');
  });

  it('throws when nothing matches', (): void => {
    expect((): void => {
      queryElement(setup(), 'button', HTMLButtonElement);
    }).toThrow('No HTMLButtonElement matches "button".');
  });

  it('throws when the element has another type', (): void => {
    expect((): void => {
      queryElement(setup(), 'input', HTMLButtonElement);
    }).toThrow('No HTMLButtonElement matches "input".');
  });
});

describe('queryElements', (): void => {
  it('returns every match', (): void => {
    const inputs: HTMLInputElement[] = queryElements(
      setup(),
      'input',
      HTMLInputElement,
    );

    expect(inputs.map(({ id }: HTMLInputElement): string => id)).toEqual([
      'a',
      'b',
    ]);
  });

  it('returns an empty list when nothing matches', (): void => {
    expect(queryElements(setup(), 'button', HTMLButtonElement)).toEqual([]);
  });

  it('throws when a match has another type', (): void => {
    expect((): void => {
      queryElements(setup(), 'input', HTMLButtonElement);
    }).toThrow('No HTMLButtonElement matches "input".');
  });
});
