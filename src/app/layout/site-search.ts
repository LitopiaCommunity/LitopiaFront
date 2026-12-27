import { InjectionToken } from '@angular/core';

/** What the header asks of the search. The palette and its keyboard shortcut live elsewhere. */
export interface SiteSearch {
  /** Opens the palette. */
  open(): unknown;
  /** « Surprends-moi »: goes to a fiche at random. */
  openRandomFiche(): Promise<unknown>;
}

/**
 * Where the search plugs into the header: `{ provide: SITE_SEARCH, useExisting: SearchLauncher }`.
 * Without it, the button is there but turned off, and the die is not shown.
 */
export const SITE_SEARCH = new InjectionToken<SiteSearch | null>(
  'SITE_SEARCH',
  { providedIn: 'root', factory: () => null },
);
