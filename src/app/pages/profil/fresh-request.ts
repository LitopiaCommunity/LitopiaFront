import { HttpContextToken } from '@angular/common/http';

/** A request that must not be answered from what the server rendered without a session. */
export const FRESH_REQUEST = new HttpContextToken<boolean>(() => false);
