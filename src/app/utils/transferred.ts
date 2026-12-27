import { isPlatformServer } from '@angular/common';
import {
  inject,
  makeStateKey,
  PLATFORM_ID,
  TransferState,
} from '@angular/core';
import { defer, Observable, of, tap } from 'rxjs';

/**
 * What a page shows, handed over by the server to the browser. By default Angular copies every
 * answer of the APIs in the page: this only copies what `load` makes of them. Its requests must be
 * `freshRequest()`s, or they would be copied too.
 */
export function injectTransferred() {
  const state = inject(TransferState);
  const isServer = isPlatformServer(inject(PLATFORM_ID));

  return <Value>(
    name: string,
    load: () => Observable<Value>,
  ): Observable<Value> =>
    defer(() => {
      const key = makeStateKey<Value | null>(name);
      const value = state.get(key, null);
      if (value !== null) {
        // Only for the first page: a later visit asks again
        state.remove(key);
        return of(value);
      }
      return load().pipe(
        tap((loaded) => {
          if (isServer) {
            state.set(key, loaded);
          }
        }),
      );
    });
}
