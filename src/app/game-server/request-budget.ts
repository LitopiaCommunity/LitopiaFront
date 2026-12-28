import { isPlatformServer } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { MonoTypeOperatorFunction, timeout } from 'rxjs';

const SERVER_BUDGET_MS = 400;
const BROWSER_BUDGET_MS = 15_000;

export interface RequestBudget {
  isServer: boolean;
  /** Fails when the answer takes too long. */
  limit<T>(): MonoTypeOperatorFunction<T>;
}

/**
 * The game server is a bonus on the page: the server rendering gives up on it quickly, and
 * the browser asks again.
 */
export function injectRequestBudget(): RequestBudget {
  const isServer = isPlatformServer(inject(PLATFORM_ID));
  return {
    isServer,
    limit: () => timeout(isServer ? SERVER_BUDGET_MS : BROWSER_BUDGET_MS),
  };
}
