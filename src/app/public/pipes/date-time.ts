import { Pipe, PipeTransform } from '@angular/core';

import { DateTime } from 'luxon';

import { DateTimeFormat } from './date-time-format';

/** Formats Luxon values, which Angular's own `date` pipe does not accept. */
@Pipe({ name: 'dateTime' })
export class DateTimePipe implements PipeTransform {
  private readonly defaultFormat: DateTimeFormat = 'MM/dd/yyyy';

  /** Returns an empty string for anything that is not a `DateTime`. */
  public transform(
    value: unknown,
    format: DateTimeFormat = this.defaultFormat,
  ): string {
    return value instanceof DateTime ? value.toFormat(format) : '';
  }
}
