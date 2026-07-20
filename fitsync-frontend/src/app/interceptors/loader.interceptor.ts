import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';

import { BYPASS_GLOBAL_LOADER } from '../core/http/http-context-tokens';
import { LoadingService } from '../services/loading.service';

export const loaderInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.context.get(BYPASS_GLOBAL_LOADER)) {
    return next(request);
  }

  const loadingService = inject(LoadingService);
  loadingService.start();

  return next(request).pipe(finalize(() => loadingService.stop()));
};
