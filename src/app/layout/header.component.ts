import { Component } from '@angular/core';
import { MatToolbarModule } from '@angular/material/toolbar';

/** Links to the website and to the repository. */
@Component({
  selector: 'pro-header',
  imports: [MatToolbarModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {}
