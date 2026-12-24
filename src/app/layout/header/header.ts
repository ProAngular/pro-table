import { NgOptimizedImage } from '@angular/common';
import { Component } from '@angular/core';

/** Links to the website and to the repository. */
@Component({
  imports: [NgOptimizedImage],
  selector: 'pro-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {}
