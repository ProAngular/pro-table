import { Clipboard } from '@angular/cdk/clipboard';

import { isNonEmptyString } from './type-checks';

/** Returns whether the browser accepted the text. Throws when it is blank. */
export function copyToClipboard(
  content: string,
  clipboard: Clipboard,
): boolean {
  if (!isNonEmptyString(content)) {
    throw new Error('Failed to copy empty string to the clipboard!');
  }

  return clipboard.copy(content);
}
