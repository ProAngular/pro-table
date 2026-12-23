import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { BodyComponent, FooterComponent, HeaderComponent } from './layout';
import { TableExampleComponent } from './table-example/table-example.component';

/** The demo of the library. None of it is part of the package. */
@Component({
  selector: 'pro-root',
  imports: [
    BodyComponent,
    FooterComponent,
    HeaderComponent,
    RouterOutlet,
    TableExampleComponent,
  ],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {}
