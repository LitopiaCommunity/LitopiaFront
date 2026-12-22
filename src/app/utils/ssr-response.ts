import { inject, InjectionToken } from '@angular/core';

/** The HTTP response being rendered. Provided by server.ts; absent in the browser. */
export const SSR_RESPONSE = new InjectionToken<{ status(code: number): unknown }>(
  'SSR_RESPONSE',
);

/** A function that sets the status of the rendered page; does nothing in the browser. */
export function injectPageStatus(): (code: number) => void {
  const response = inject(SSR_RESPONSE, { optional: true });
  return (code) => void response?.status(code);
}
