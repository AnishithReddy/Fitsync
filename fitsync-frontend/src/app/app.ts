import { Component, inject } from '@angular/core';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { RouterOutlet } from '@angular/router';

import { SeoService } from './core/seo/seo.service';
import { LoadingService } from './services/loading.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatProgressBarModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  readonly loadingService = inject(LoadingService);
  private readonly seoService = inject(SeoService);

  constructor() {
    this.seoService.init();
  }
}
