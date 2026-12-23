import { Clipboard } from '@angular/cdk/clipboard';
import { TestBed } from '@angular/core/testing';

import { copyToClipboard } from './copy-to-clipboard';

describe('copyToClipboard', (): void => {
  it.each([true, false])(
    'copies the text and returns %s from the browser',
    (copied: boolean): void => {
      const clipboard: Clipboard = TestBed.inject(Clipboard);
      const texts: string[] = [];
      vi.spyOn(clipboard, 'copy').mockImplementation(
        (text: string): boolean => {
          texts.push(text);

          return copied;
        },
      );

      expect(copyToClipboard('Cara', clipboard)).toBe(copied);
      expect(texts).toEqual(['Cara']);
    },
  );

  it.each(['', '   '])(
    'throws for %j and does not copy',
    (text: string): void => {
      const clipboard: Clipboard = TestBed.inject(Clipboard);
      const texts: string[] = [];
      vi.spyOn(clipboard, 'copy').mockImplementation(
        (copy: string): boolean => {
          texts.push(copy);

          return true;
        },
      );

      expect((): boolean => copyToClipboard(text, clipboard)).toThrow(
        'Failed to copy empty string to the clipboard!',
      );
      expect(texts).toEqual([]);
    },
  );
});
