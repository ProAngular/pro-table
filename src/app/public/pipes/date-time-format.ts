/** The Luxon formats the pipe accepts, each with an example. */
export type DateTimeFormat =
  | 'a' // AM
  | 'ccc, LLLL dd, yyyy hh:mm a' // Wed, November 12, 2023 06:00 AM
  | 'h:mm a (ZZZZ)' // 1:00 AM (CDT)
  | 'h' // 1
  | 'hh:mm' // 01:00
  | 'hh:mm a' // 01:00 AM
  | 'hh' // 01
  | 'MM.dd.yyyy' // 01.01.2025
  | 'mm' // 00
  | 'MM/dd/yyyy, hh:mm a' // 01/01/2025, 01:00 AM
  | 'MM/dd/yyyy, hh:mm a (ZZZZ)' // 01/01/2025, 01:00 AM (CDT)
  | 'MM/dd/yyyy' // 01/01/2025
  | 'mm a' // 00 AM
  | 'yyyy-MM-dd' // 2025-01-01
  | 'yyyy-MM-dd h:mm:ss a' // 2025-01-01 1:00:00 AM
  | 'yyyy-MM-dd h:mm a' // 2025-01-01 1:00 AM
  | 'yyyy'; // Year only
