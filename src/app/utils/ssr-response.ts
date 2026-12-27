import { inject, InjectionToken } from '@angular/core';

export interface SsrResponse {
  status(code: number): unknown;
  /** The page lacks something that did not arrive: the server must not keep it for the next visitors. */
  doNotKeep(): void;
}

/** The HTTP response being rendered. Provided by server.ts; absent in the browser. */
export const SSR_RESPONSE = new InjectionToken<SsrResponse>('SSR_RESPONSE');

/** A function that sets the status of the rendered page; does nothing in the browser. */
export function injectPageStatus(): (code: number) => void {
  const response = inject(SSR_RESPONSE, { optional: true });
  return (code) => void response?.status(code);
}

/** A function that says that the rendered page is incomplete; does nothing in the browser. */
export function injectDoNotKeepPage(): () => void {
  const response = inject(SSR_RESPONSE, { optional: true });
  return () => response?.doNotKeep();
}
