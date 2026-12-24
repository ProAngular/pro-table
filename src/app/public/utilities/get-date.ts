/** Narrows a cell value for Angular's `date` pipe, which rejects `unknown`. */
export function getDate(value: unknown): Date | null {
  return value instanceof Date ? value : null;
}
