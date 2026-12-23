import {
  Component,
  Signal,
  TemplateRef,
  WritableSignal,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBar } from '@angular/material/snack-bar';

import {
  TableColumn,
  TableComponent,
  TableSortChangeEvent,
} from 'src/app/public/public';
import { jsonSafeReplacer, quickSort } from 'src/app/public/utilities';

import {
  COLUMNS,
  CustomData,
  CustomDataExpandable,
  DATA,
  EXPANDABLE_COLUMN,
} from './table-example-data';

/** Shows a table with a checkbox for each of its options. */
@Component({
  selector: 'pro-table-example',
  imports: [MatCheckboxModule, TableComponent],
  templateUrl: './table-example.component.html',
  styleUrl: './table-example.component.scss',
})
export class TableExampleComponent {
  private readonly matSnackBar: MatSnackBar = inject(MatSnackBar);

  public readonly expendableRow: Signal<TemplateRef<unknown>> =
    viewChild.required<TemplateRef<unknown>>('expendableRow');

  protected readonly copyEmail: WritableSignal<boolean> =
    signal<boolean>(false);
  protected readonly enableExpandableRows: WritableSignal<boolean> =
    signal<boolean>(false);
  protected readonly sortableHeaders: WritableSignal<boolean> =
    signal<boolean>(false);
  protected readonly columns: Signal<Array<TableColumn<CustomDataExpandable>>> =
    computed((): Array<TableColumn<CustomDataExpandable>> => {
      const columns: Array<TableColumn<CustomDataExpandable>> = COLUMNS.map(
        (
          column: TableColumn<CustomDataExpandable>,
        ): TableColumn<CustomDataExpandable> => ({
          ...column,
          copyable: column.key === 'email' && this.copyEmail(),
          isSortable: this.sortableHeaders(),
        }),
      );

      return this.enableExpandableRows()
        ? [...columns, EXPANDABLE_COLUMN]
        : columns;
    });
  /** Built once, because the table finds the open row by its template object. */
  protected readonly dataExpandable: Signal<readonly CustomDataExpandable[]> =
    computed((): readonly CustomDataExpandable[] => {
      const templateRef: TemplateRef<unknown> = this.expendableRow();

      return DATA.map((item: CustomData): CustomDataExpandable => ({
        ...item,
        template: { context: { data: item }, isExpanded: false, templateRef },
      }));
    });
  protected readonly sort: WritableSignal<
    TableSortChangeEvent<CustomDataExpandable>
  > = signal<TableSortChangeEvent<CustomDataExpandable>>({
    direction: null,
    key: null,
  });
  /** The table only asks for another order, so the page sorts the rows. */
  protected readonly data: Signal<readonly CustomDataExpandable[]> = computed(
    (): readonly CustomDataExpandable[] => {
      const rows: readonly CustomDataExpandable[] = this.enableExpandableRows()
        ? this.dataExpandable()
        : DATA;
      const { direction, key }: TableSortChangeEvent<CustomDataExpandable> =
        this.sort();

      return key === null ? rows : quickSort(rows, key, direction);
    },
  );
  protected readonly enableMaxSelect: WritableSignal<boolean> =
    signal<boolean>(false);
  protected readonly highlightOddRows: WritableSignal<boolean> =
    signal<boolean>(false);
  protected readonly rowClickEnabled: WritableSignal<boolean> =
    signal<boolean>(false);

  protected readonly selectable: WritableSignal<boolean> =
    signal<boolean>(false);
  protected readonly selectedRows: WritableSignal<
    readonly CustomDataExpandable[]
  > = signal<readonly CustomDataExpandable[]>([]);
  protected readonly selectedRowsWithoutTemplate: Signal<CustomData[]> =
    computed((): CustomData[] =>
      this.selectedRows().map(
        ({ template: _template, ...row }: CustomDataExpandable): CustomData =>
          row,
      ),
    );
  protected readonly stickyHeader: WritableSignal<boolean> =
    signal<boolean>(false);

  protected onRowClick(row: CustomDataExpandable): void {
    this.matSnackBar.open(`Row clicked with ID: ${row.id}`, 'Close', {
      duration: 3000,
    });
  }

  protected pretifyJson(value: unknown): string {
    return JSON.stringify(value, jsonSafeReplacer, 2);
  }
}
