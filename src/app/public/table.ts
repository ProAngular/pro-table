import { Clipboard } from '@angular/cdk/clipboard';
import { DatePipe, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  EffectRef,
  InputSignal,
  InputSignalWithTransform,
  OutputEmitterRef,
  Signal,
  TrackByFunction,
  WritableSignal,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  numberAttribute,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';
import {
  MatSort,
  MatSortModule,
  Sort,
  SortDirection,
} from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { DateTimePipe } from './pipes';
import {
  copyToClipboard,
  getData,
  getDate,
  getTypeOf,
  isNonEmptyObject,
  isNonEmptyString,
  isTableTemplateRefExpandableObject,
  isTableTemplateRefObject,
} from './utilities';
import { ValueTypeEnum } from './utilities/enums';
import {
  TableColumn,
  TableSortChangeEvent,
  TableTemplateReferenceExpandableObject,
} from './utilities/types';

/** Turns the input into a number, or `null` when it isn't a number. */
function nullableNumberAttribute(value: unknown): null | number {
  const result: number = numberAttribute(value);

  return Number.isNaN(result) ? null : result;
}

/**
 * A custom table component wrapper for Angular Material's table component.
 *
 * @see https://material.angular.dev/components/table/overview
 */
@Component({
  host: {
    '[class.clickable]': 'rowClickEnabled()',
    '[class.highlight-odd-rows]': 'highlightOddRows()',
  },
  imports: [
    DatePipe,
    DateTimePipe,
    MatCheckboxModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    NgTemplateOutlet,
  ],
  selector: 'pro-table[columns][data]',
  styleUrl: './table.scss',
  templateUrl: './table.html',
})
export class TableComponent<T extends object & { id: number | string }> {
  private lastAnnouncedSort: MatSort | null = null;
  private readonly matSort: Signal<MatSort | undefined> =
    viewChild<MatSort>('sorting');
  /** Marks a column as sorted and emits `sortChange` once for it. */
  public readonly initialSort: InputSignal<null | TableSortChangeEvent<T>> =
    input<null | TableSortChangeEvent<T>>(null);
  /**
   * The sort header state comes from the bound inputs above, so the header has
   * the right `aria-sort` on its first render. This only tells the consumer.
   * It runs once per table element, so it also runs when `data` arrives after
   * the first render.
   */
  private readonly announceInitialSort: EffectRef = effect((): void => {
    const matSort: MatSort | undefined = this.matSort();
    const active: null | string | undefined = this.initialSort()?.key;
    const direction: null | SortDirection | undefined =
      this.initialSort()?.direction;

    if (
      !matSort ||
      !active ||
      !direction ||
      this.lastAnnouncedSort === matSort
    ) {
      return;
    }

    this.lastAnnouncedSort = matSort;
    untracked((): void => {
      this.onSortChange({ active, direction });
    });
  });

  private readonly clipboard: Clipboard = inject(Clipboard);
  private readonly matSnackBar: MatSnackBar = inject(MatSnackBar);
  /** Which fields of a row to show, from left to right. */
  public readonly columns: InputSignal<ReadonlyArray<TableColumn<T>>> =
    input.required<ReadonlyArray<TableColumn<T>>>();
  /** The rows in the order to show them. Without a value the table is loading. */
  public readonly data: InputSignal<null | readonly T[] | undefined> =
    input.required<null | readonly T[] | undefined>();
  /** Gives every other row a darker background. */
  public readonly highlightOddRows: InputSignal<boolean> =
    input<boolean>(false);
  /** Anything that isn't a number means there is no limit. */
  public readonly maxSelectableRows: InputSignalWithTransform<
    null | number,
    unknown
  > = input<null | number, unknown>(null, {
    transform: nullableNumberAttribute,
  });
  /** Stands in for a value that a row doesn't have. */
  public readonly placeholderEmptyData: InputSignal<string> =
    input<string>('N/A');
  /** Shown instead of rows when there are none. */
  public readonly placeholderEmptyList: InputSignal<string> = input<string>(
    'No items to display.',
  );
  /** Shown instead of the table until `data` has a value. */
  public readonly placeholderLoading: InputSignal<string> =
    input<string>('Loading...');
  /** Emits a row when somebody clicks it, unless the click copied a cell. */
  public readonly rowClick: OutputEmitterRef<T> = output<T>();
  /** Turns `rowClick` on. */
  public readonly rowClickEnabled: InputSignal<boolean> = input<boolean>(false);
  /** Emits all the selected rows after every change. */
  public readonly rowSelectChange: OutputEmitterRef<readonly T[]> =
    output<readonly T[]>();
  /** Adds a checkbox to every row, and one to the header for all of them. */
  public readonly selectable: InputSignalWithTransform<boolean, unknown> =
    input<boolean, unknown>(false, { transform: booleanAttribute });
  /** Asks for the data in another order. The table never sorts it itself. */
  public readonly sortChange: OutputEmitterRef<TableSortChangeEvent<T>> =
    output<TableSortChangeEvent<T>>();
  /** Keeps the header in view while the rows scroll. */
  public readonly stickyHeader: InputSignalWithTransform<boolean, unknown> =
    input<boolean, unknown>(false, { transform: booleanAttribute });

  /** Identifies a row, so its selection survives a new object for the same row. */
  public readonly trackByFn: InputSignal<TrackByFunction<T>> = input<
    TrackByFunction<T>
  >((_index: number, item: T): number | string => item.id);
  protected readonly columnKeys: Signal<string[]> = computed((): string[] => {
    const keys: string[] = this.columns().map(
      ({ key }: TableColumn<T>): string => key,
    );

    return this.selectable() ? ['select', ...keys] : keys;
  });
  /** The table data source, or `null` while the data is still loading. */
  protected readonly dataSource: Signal<MatTableDataSource<T> | null> =
    computed((): MatTableDataSource<T> | null => {
      const values: null | readonly T[] | undefined = this.data();

      return values ? new MatTableDataSource<T>([...values]) : null;
    });
  protected readonly expandableObject: WritableSignal<null | TableTemplateReferenceExpandableObject> =
    signal<null | TableTemplateReferenceExpandableObject>(null);
  protected readonly getData: typeof getData = getData;
  protected readonly getDate: typeof getDate = getDate;
  protected readonly getTypeOf: typeof getTypeOf = getTypeOf;
  protected readonly rows: Signal<T[]> = computed(
    (): T[] => this.dataSource()?.data ?? [],
  );
  protected readonly isAllSelected: Signal<boolean> = computed(
    (): boolean =>
      this.rows().length > 0 &&
      this.rows().every((row: T): boolean => this.isSelected(row)),
  );
  protected readonly selectedKeys: WritableSignal<ReadonlySet<unknown>> =
    signal<ReadonlySet<unknown>>(new Set<unknown>());
  protected readonly isLimitReached: Signal<boolean> = computed((): boolean => {
    const max: null | number = this.maxSelectableRows();

    return max !== null && this.selectedKeys().size >= max;
  });
  protected readonly isNonEmptyObject: typeof isNonEmptyObject =
    isNonEmptyObject;
  /** Some rows are selected, which the header checkbox shows as a dash. */
  protected readonly isPartlySelected: Signal<boolean> = computed(
    (): boolean => !this.isAllSelected() && this.selectedKeys().size > 0,
  );
  protected readonly isTableTemplateRefExpandableObject: typeof isTableTemplateRefExpandableObject =
    isTableTemplateRefExpandableObject;
  protected readonly isTableTemplateRefObject: typeof isTableTemplateRefObject =
    isTableTemplateRefObject;
  /** The column the sort header marks as sorted, read by `matSortActive`. */
  protected readonly sortActive: Signal<string> = computed(
    (): string => this.initialSort()?.key ?? '',
  );
  /** The direction the sort header shows, read by `matSortDirection`. */
  protected readonly sortDirection: Signal<SortDirection> = computed(
    (): SortDirection => this.initialSort()?.direction ?? '',
  );

  protected readonly ValueTypeEnum = ValueTypeEnum;

  /** Deselects every row and emits `rowSelectChange`. */
  public clearSelected(): void {
    this.select(new Set<unknown>());
  }

  protected isRowExpanded(
    rowObjectData: T,
    expandableObject: null | TableTemplateReferenceExpandableObject,
  ): boolean {
    const values: unknown[] = Object.values(rowObjectData);

    return expandableObject !== null && values.includes(expandableObject);
  }

  protected isSelected(row: T): boolean {
    return this.selectedKeys().has(this.keyOf(row));
  }

  protected masterToggle(): void {
    // This also clears rows that are not in the data anymore. They count toward
    // the limit, and nobody can deselect them one by one.
    if (this.isLimitReached()) {
      this.clearSelected();
      return;
    }

    const rows: T[] = this.rows();
    const max: null | number = this.maxSelectableRows();
    const next: Set<unknown> = new Set<unknown>(this.selectedKeys());

    if (this.isAllSelected()) {
      for (const row of rows) {
        next.delete(this.keyOf(row));
      }
    } else {
      for (const row of rows) {
        if (max !== null && next.size >= max) {
          this.notifyMaxSelected(max);
          break;
        }
        next.add(this.keyOf(row));
      }
    }

    this.select(next);
  }

  protected onRowClick(
    rowObjectData: T,
    event: MouseEvent,
    column?: TableColumn<T>,
    item?: HTMLTableCellElement,
  ): void {
    event.stopPropagation();

    const content: string =
      column?.copyable && item ? item.textContent.trim() : '';

    // A blank cell has nothing to copy, so its click counts for the row.
    if (content) {
      this.copyToClipboard(content);
      return;
    }

    if (this.rowClickEnabled()) {
      this.rowClick.emit(rowObjectData);
    }
  }

  protected onSortChange(sort: Sort): void {
    const key: string = sort.active;
    const direction: null | SortDirection = isNonEmptyString(sort.direction)
      ? sort.direction
      : null;
    const column: TableColumn<T> | undefined = this.columns().find(
      (candidate: TableColumn<T>): boolean => candidate.key === key,
    );

    if (!column?.isSortable) {
      return;
    }

    this.sortChange.emit({
      direction,
      key: direction ? (column.sortKey ?? column.key) : null,
    });
  }

  protected toggleExpandable(
    value: TableTemplateReferenceExpandableObject,
  ): void {
    this.expandableObject.update(
      (
        current: null | TableTemplateReferenceExpandableObject,
      ): null | TableTemplateReferenceExpandableObject =>
        current === value ? null : value,
    );
  }

  protected toggleSelection(row: T): void {
    const key: unknown = this.keyOf(row);
    const max: null | number = this.maxSelectableRows();
    const next: Set<unknown> = new Set<unknown>(this.selectedKeys());

    if (next.has(key)) {
      next.delete(key);
    } else {
      // A second click can arrive before the other checkboxes are disabled.
      if (max !== null && next.size >= max) {
        this.notifyMaxSelected(max);
        return;
      }
      next.add(key);
    }

    this.select(next);
  }

  private copyToClipboard(content: string): void {
    const message: string = copyToClipboard(content, this.clipboard)
      ? `Copied "${content}" to clipboard!`
      : `Failed to copy "${content}" to clipboard!`;

    this.matSnackBar.open(message, 'Close', { duration: 3000 });
  }

  private keyOf(row: T): unknown {
    return this.trackByFn()(0, row);
  }

  private notifyMaxSelected(max: number): void {
    this.matSnackBar.open(`You can only select up to ${max} rows.`, 'Close', {
      duration: 3000,
    });
  }

  private select(keys: ReadonlySet<unknown>): void {
    this.selectedKeys.set(keys);
    this.rowSelectChange.emit(
      this.rows().filter((row: T): boolean => this.isSelected(row)),
    );
  }
}
