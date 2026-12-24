import {
  Primitive,
  TableTemplateReferenceExpandableObject,
  TableTemplateReferenceObject,
} from './types';

/** An array counts too, as long as it has items. */
export function isNonEmptyObject(value: unknown): value is object {
  return value instanceof Object && Object.keys(value).length > 0;
}

/** Zero, `false` and an empty string are values, so they count. */
export function isNonEmptyPrimitive(
  value: unknown,
): value is NonNullable<Primitive> {
  return isPrimitive(value) && value !== null && value !== undefined;
}

/** Text with only whitespace counts as empty. */
export function isNonEmptyString(value: unknown): value is string {
  return isString(value) && !isWhitespaceString(value);
}

/** Includes `null` and `undefined`. */
export function isPrimitive(value: unknown): value is Primitive {
  return (
    value === null ||
    value === undefined ||
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'symbol' ||
    typeof value === 'bigint'
  );
}

/** Accepts `String` objects as well. */
export function isString(value: unknown): value is string {
  return typeof value === 'string' || value instanceof String;
}

/** Finds the values that open a row below their own. */
export function isTableTemplateRefExpandableObject(
  value: unknown,
): value is TableTemplateReferenceExpandableObject {
  return (
    value instanceof Object &&
    'context' in value &&
    'templateRef' in value &&
    'isExpanded' in value
  );
}

/** Finds the values that render inside their cell, so not the expandable ones. */
export function isTableTemplateRefObject(
  value: unknown,
): value is TableTemplateReferenceObject {
  return (
    value instanceof Object &&
    'context' in value &&
    'templateRef' in value &&
    !('isExpanded' in value)
  );
}

/** An empty string counts too. */
export function isWhitespaceString(value: unknown): boolean {
  return typeof value === 'string' && value.trim() === '';
}
