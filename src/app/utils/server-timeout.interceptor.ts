import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

const SERVER_TIMEOUT = 5_000;

/** On the server only: an API that does not answer must not hold the page for ever. */
@Injectable()
export class ServerTimeoutInterceptor implements HttpInterceptor {
  intercept(
    request: HttpRequest<unknown>,
    next: HttpHandler,
  ): Observable<HttpEvent<unknown>> {
    return next.handle(request.clone({ timeout: SERVER_TIMEOUT }));
  }
}
