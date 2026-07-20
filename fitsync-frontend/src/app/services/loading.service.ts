import { computed, Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LoadingService {
  private readonly requestCount = signal<number>(0);

  readonly isLoading = computed<boolean>(() => this.requestCount() > 0);

  start(): void {
    this.requestCount.update((count) => count + 1);
  }

  stop(): void {
    this.requestCount.update((count) => Math.max(0, count - 1));
  }

  reset(): void {
    this.requestCount.set(0);
  }
}
