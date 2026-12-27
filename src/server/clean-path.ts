import { SITE_URL } from '../app/utils/seo.service';

/**
 * One address per page: /archives/, //archives and /archives;a=1 are /archives. Without this,
 * each spelling would be rendered, kept in the cache and indexed as another page.
 */
export function cleanPath(path: string): string {
  const tidyPath = path
    // Angular would read « ;a=1 » as parameters, which the site does not use
    .replace(/;[^/]*/g, '')
    // First of all slashes: a browser would take //evil.com for another site
    .replace(/[/\\]+/g, '/');
  // The URL class also solves the « .. »
  const { pathname } = new URL(tidyPath, SITE_URL);
  return pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
}
