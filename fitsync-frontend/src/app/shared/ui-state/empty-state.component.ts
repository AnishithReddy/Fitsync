import { Component, input, output } from '@angular/core';

import { MATERIAL_IMPORTS } from '../material/material.imports';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [...MATERIAL_IMPORTS],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.css',
})
export class EmptyStateComponent {
  readonly icon = input<string>('inbox');
  readonly title = input<string>('No data found');
  readonly message = input<string>('There is nothing to display right now.');
  readonly actionLabel = input<string>('');

  readonly actionClick = output<void>();
}
