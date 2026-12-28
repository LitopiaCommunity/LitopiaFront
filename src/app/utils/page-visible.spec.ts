import { TestBed } from '@angular/core/testing';
import { injectIsPageVisible } from './page-visible';

describe('injectIsPageVisible', () => {
  afterEach(() => vi.restoreAllMocks());

  it('suit l’onglet que l’on cache puis que l’on retrouve', () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
    const isVisible = TestBed.runInInjectionContext(injectIsPageVisible);
    expect(isVisible()).toBe(true);
    hidden.mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(isVisible()).toBe(false);
  });
});
