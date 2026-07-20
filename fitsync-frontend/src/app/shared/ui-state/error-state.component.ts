import { Component, input, output } from '@angular/core';

import { MATERIAL_IMPORTS } from '../material/material.imports';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [...MATERIAL_IMPORTS],
  templateUrl: './error-state.component.html',
  styleUrl: './error-state.component.css',
})
export class ErrorStateComponent {
  readonly title = input<string>('Something went wrong');
  readonly message = input<string>('Unable to load this section right now.');
  readonly actionLabel = input<string>('Try again');

  readonly retry = output<void>();
}
