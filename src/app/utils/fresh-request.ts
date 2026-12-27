import { HttpContext, HttpContextToken } from '@angular/common/http';

/**
 * A request that must not be answered from what the server rendered without a session, nor be
 * copied whole in the page that the server sends.
 */
export const FRESH_REQUEST = new HttpContextToken<boolean>(() => false);

/** The last argument of the methods of the generated clients. */
export function freshRequest() {
  return { context: new HttpContext().set(FRESH_REQUEST, true) };
}
