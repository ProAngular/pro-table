import { TemplateRef } from '@angular/core';

/** A cell value that renders a template instead of text. */
export interface TableTemplateReferenceObject<
  C = unknown, // Context type
  T = unknown, // Template type
> {
  /** The context object passed to the template */
  context: C;
  /** The template reference to render */
  templateRef: TemplateRef<T>;
}
