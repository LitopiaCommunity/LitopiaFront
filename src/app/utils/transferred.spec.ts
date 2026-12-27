import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { lastValueFrom, of } from 'rxjs';
import { injectTransferred } from './transferred';

const transferredOn = (platform: 'server' | 'browser') => {
  TestBed.configureTestingModule({
    providers: [{ provide: PLATFORM_ID, useValue: platform }],
  });
  return TestBed.runInInjectionContext(injectTransferred);
};

describe('ce que le serveur transmet au navigateur', () => {
  it('est lu une fois, sans refaire la demande', async () => {
    const load = vi.fn(() => of('lu'));
    const transferred = transferredOn('server');

    expect(await lastValueFrom(transferred('page', load))).toBe('lu');
    expect(await lastValueFrom(transferred('page', load))).toBe('lu');
    expect(load).toHaveBeenCalledTimes(1);

    await lastValueFrom(transferred('page', load));
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('n’est pas gardé par le navigateur', async () => {
    const load = vi.fn(() => of('lu'));
    const transferred = transferredOn('browser');

    await lastValueFrom(transferred('page', load));
    await lastValueFrom(transferred('page', load));
    expect(load).toHaveBeenCalledTimes(2);
  });
});
