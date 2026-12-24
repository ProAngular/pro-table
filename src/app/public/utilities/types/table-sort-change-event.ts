import { SortDirection } from '@angular/material/sort';

import { NestedKeysOfString } from './keys';

/** Says how the data should be sorted. The table never sorts it on its own. */
export interface TableSortChangeEvent<T> {
  /** The direction of the sort, or null if cleared */
  direction: null | SortDirection;
  /** The column key being sorted */
  key: NestedKeysOfString<T> | null | string;
}
