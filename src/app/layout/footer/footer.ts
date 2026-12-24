import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

import { DateTime } from 'luxon';
// The build keeps only what is named here, so the rest of the file
// never reaches the browser.
import { version } from 'package.json';

/** Names the owner, and says that Angular is a project of somebody else. */
@Component({
  imports: [NgOptimizedImage],
  selector: 'pro-footer',
  styleUrl: './footer.scss',
  templateUrl: './footer.html',
})
export class Footer {
  protected readonly currentYear: number = DateTime.now().year;
  protected readonly version: string = version;
}
