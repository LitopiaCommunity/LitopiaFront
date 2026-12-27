import { DOCUMENT, inject, InjectionToken } from '@angular/core';

/** Leaves the application to ask a page to the server. A token, because tests cannot leave their page. */
export const LOAD_FROM_SERVER = new InjectionToken<(url: string) => void>(
  'LOAD_FROM_SERVER',
  {
    providedIn: 'root',
    factory: () => {
      const { location } = inject(DOCUMENT);
      // With an anchor, the browser would only scroll
      return (url) => location.assign(url.split('#')[0]);
    },
  },
);
