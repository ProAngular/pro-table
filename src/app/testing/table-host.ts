import {
  Component,
  Signal,
  TemplateRef,
  TrackByFunction,
  WritableSignal,
  signal,
  viewChild,
} from '@angular/core';

import { DateTime } from 'luxon';

import {
  TableColumn,
  TableComponent,
  TableSortChangeEvent,
  TableTemplateReferenceExpandableObject,
  TableTemplateReferenceObject,
} from 'src/app/public/public';
import { quickSort } from 'src/app/public/utilities';

/** A row with each kind of value that a cell can show. */
export interface TestRow {
  active: boolean;
  address: { city: string };
  age: null | number;
  badge: null | TableTemplateReferenceObject;
  details: null | TableTemplateReferenceExpandableObject;
  id: number;
  joined: Date | DateTime | null;
  name: string;
}

/** Builds a row that differs from the others only in what a test needs. */
export function createRow(row: Partial<TestRow>): TestRow {
  return {
    active: true,
    address: { city: 'Austin' },
    age: 30,
    badge: null,
    details: null,
    id: 1,
    joined: null,
    name: 'Cara',
    ...row,
  };
}

/** Three rows with a nested field, a boolean, a zero and a null. */
export function createRows(): TestRow[] {
  return [
    createRow({}),
    createRow({
      active: false,
      address: { city: 'Boston' },
      age: 0,
      id: 2,
      name: 'Abe',
    }),
    createRow({ address: { city: 'Chicago' }, age: null, id: 3, name: 'Bo' }),
  ];
}

/** Columns for the default rows. Name and city sort, age does not. */
export function createColumns(): Array<TableColumn<TestRow>> {
  return [
    { isSortable: true, key: 'name', label: 'Name' },
    {
      isSortable: true,
      key: 'address.city',
      label: 'City',
      sortKey: 'cityName',
    },
    { key: 'age', label: 'Age' },
    { key: 'active', label: 'Active' },
  ];
}

/**
 * Binds `pro-table[columns][data]` to signals so a spec can change any input
 * and read every emitted event.
 */
@Component({
  imports: [TableComponent],
  selector: 'pro-test-host',
  template: `
    <ng-template #detail let-name="name">Details for {{ name }}</ng-template>
    <ng-template #badge let-label="label"
      ><b>{{ label }}</b></ng-template
    >
    <pro-table
      #table
      [columns]="columns()"
      [data]="data()"
      [highlightOddRows]="highlightOddRows()"
      [initialSort]="initialSort()"
      [maxSelectableRows]="maxSelectableRows()"
      [placeholderEmptyData]="placeholderEmptyData()"
      [placeholderEmptyList]="placeholderEmptyList()"
      [placeholderLoading]="placeholderLoading()"
      [rowClickEnabled]="rowClickEnabled()"
      [selectable]="selectable()"
      [stickyHeader]="stickyHeader()"
      [trackByFn]="trackByFn()"
      (rowClick)="rowClicks.push($event)"
      (rowSelectChange)="selections.push($event)"
      (sortChange)="onSortChange($event)"
    />
  `,
})
export class TableHost {
  /** When true, a sort event reorders `data` like a real consumer would. */
  public readonly autoSort: WritableSignal<boolean> = signal<boolean>(false);
  public readonly badgeTemplate: Signal<TemplateRef<unknown>> =
    viewChild.required<TemplateRef<unknown>>('badge');
  public readonly columns: WritableSignal<ReadonlyArray<TableColumn<TestRow>>> =
    signal<ReadonlyArray<TableColumn<TestRow>>>(createColumns());
  public readonly data: WritableSignal<null | readonly TestRow[] | undefined> =
    signal<null | readonly TestRow[] | undefined>(createRows());
  public readonly detailTemplate: Signal<TemplateRef<unknown>> =
    viewChild.required<TemplateRef<unknown>>('detail');
  public readonly highlightOddRows: WritableSignal<boolean> =
    signal<boolean>(false);
  public readonly initialSort: WritableSignal<null | TableSortChangeEvent<TestRow>> =
    signal<null | TableSortChangeEvent<TestRow>>(null);
  public readonly maxSelectableRows: WritableSignal<unknown> =
    signal<unknown>(null);
  public readonly placeholderEmptyData: WritableSignal<string> =
    signal<string>('N/A');
  public readonly placeholderEmptyList: WritableSignal<string> = signal<string>(
    'No items to display.',
  );
  public readonly placeholderLoading: WritableSignal<string> =
    signal<string>('Loading...');
  public readonly rowClickEnabled: WritableSignal<boolean> =
    signal<boolean>(false);
  public readonly rowClicks: TestRow[] = [];
  public readonly selectable: WritableSignal<boolean> = signal<boolean>(false);
  public readonly selections: Array<readonly TestRow[]> = [];
  public readonly sorts: Array<TableSortChangeEvent<TestRow>> = [];
  public readonly stickyHeader: WritableSignal<boolean> =
    signal<boolean>(false);
  public readonly table: Signal<TableComponent<TestRow>> =
    viewChild.required<TableComponent<TestRow>>('table');
  public readonly trackByFn: WritableSignal<TrackByFunction<TestRow>> = signal<
    TrackByFunction<TestRow>
  >((_index: number, item: TestRow): number => item.id);

  protected onSortChange(event: TableSortChangeEvent<TestRow>): void {
    this.sorts.push(event);
    const { direction, key }: TableSortChangeEvent<TestRow> = event;
    const rows: null | readonly TestRow[] | undefined = this.data();

    if (this.autoSort() && key !== null && rows) {
      this.data.set(quickSort(rows, key, direction));
    }
  }
}
