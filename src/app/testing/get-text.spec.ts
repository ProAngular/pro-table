import { getText } from './get-text';

describe('getText', (): void => {
  it('returns the text without line breaks and spaces around it', (): void => {
    const root: HTMLElement = document.createElement('p');
    root.innerHTML = '\n  Two\n  <b>words</b> ';

    expect(getText(root)).toBe('Two words');
  });
});
