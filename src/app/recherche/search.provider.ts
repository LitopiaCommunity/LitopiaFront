import { isPlatformBrowser } from '@angular/common';
import {
  EnvironmentProviders,
  inject,
  PLATFORM_ID,
  provideEnvironmentInitializer,
} from '@angular/core';
import { RecentFiches } from './recent-fiches.service';
import { SearchLauncher } from './search-launcher.service';

/** The keyboard shortcut of the search and the memory of the last fiches, on every page. */
export function provideSearch(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      inject(SearchLauncher).listenToShortcut();
      inject(RecentFiches).record();
    }
  });
}
