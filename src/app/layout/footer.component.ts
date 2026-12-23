import { Component } from '@angular/core';

import { DateTime } from 'luxon';

/** Names the owner, and says that Angular is a project of somebody else. */
@Component({
  selector: 'pro-footer',
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss',
})
export class FooterComponent {
  protected readonly currentYear: number = DateTime.now().year;
}
