import { Component } from '@angular/core';

import { TableExample } from 'src/app/components';

import { Footer, Header } from 'src/app/layout';

/** The demo of the library. None of it is part of the package. */
@Component({
  imports: [Footer, Header, TableExample],
  selector: 'pro-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
