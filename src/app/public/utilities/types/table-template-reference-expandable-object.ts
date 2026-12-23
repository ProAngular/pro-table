import { TableTemplateReferenceObject } from './table-template-reference-object';

/** A cell value that renders a button, which opens the template below the row. */
export interface TableTemplateReferenceExpandableObject<
  C = unknown, // Context type
  T = unknown, // Template type
> extends TableTemplateReferenceObject<C, T> {
  /** Whether the detail row is expanded */
  isExpanded: boolean;
}
