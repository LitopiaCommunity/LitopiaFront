import { ErrorHandler, inject, Injectable } from '@angular/core';
import { SSR_RESPONSE } from './ssr-response';

/**
 * On the server only. Angular writes an error in the console and goes on: the page would be sent
 * half empty with the status 200, then kept in the cache and indexed.
 */
@Injectable()
export class SsrErrorHandler extends ErrorHandler {
  private readonly response = inject(SSR_RESPONSE, { optional: true });

  override handleError(error: unknown) {
    super.handleError(error);
    this.response?.status(500);
  }
}
