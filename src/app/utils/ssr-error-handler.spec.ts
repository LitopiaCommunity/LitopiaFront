import { TestBed } from '@angular/core/testing';
import { SsrErrorHandler } from './ssr-error-handler';
import { SSR_RESPONSE } from './ssr-response';

describe('SsrErrorHandler', () => {
  it('répond 500 et écrit l’erreur dans le journal', () => {
    const log = vi.spyOn(console, 'error').mockReturnValue();
    const response = { status: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        SsrErrorHandler,
        { provide: SSR_RESPONSE, useValue: response },
      ],
    });
    const error = new Error('gabarit en échec');
    TestBed.inject(SsrErrorHandler).handleError(error);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(log).toHaveBeenCalledWith('ERROR', error);
    log.mockRestore();
  });
});
