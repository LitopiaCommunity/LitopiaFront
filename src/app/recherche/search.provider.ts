import { isPlatformBrowser } from '@angular/common';
import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  PLATFORM_ID,
  provideEnvironmentInitializer,
} from '@angular/core';
import { SITE_SEARCH } from '../layout/site-search';
import { RecentFiches } from './recent-fiches.service';
import { SearchLauncher } from './search-launcher.service';

/** The keyboard shortcut of the search and the memory of the last fiches, on every page. The header gets its search here. */
export function provideSearch(): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: SITE_SEARCH, useExisting: SearchLauncher },
    provideEnvironmentInitializer(() => {
      if (isPlatformBrowser(inject(PLATFORM_ID))) {
        inject(SearchLauncher).listenToShortcut();
        inject(RecentFiches).record();
      }
    }),
  ]);
}
