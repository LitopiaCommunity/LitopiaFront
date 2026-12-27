import {
  HTTP_INTERCEPTORS,
  HttpClient,
  provideHttpClient,
  withInterceptorsFromDi,
  withXhr,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ServerTimeoutInterceptor } from './server-timeout.interceptor';

describe('ServerTimeoutInterceptor', () => {
  it('donne cinq secondes à chaque appel', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptorsFromDi(), withXhr()),
        provideHttpClientTesting(),
        {
          provide: HTTP_INTERCEPTORS,
          useClass: ServerTimeoutInterceptor,
          multi: true,
        },
      ],
    });
    TestBed.inject(HttpClient).get('/api/users').subscribe();

    const { request } = TestBed.inject(HttpTestingController).expectOne('/api/users');
    expect(request.timeout).toBe(5_000);
  });
});
