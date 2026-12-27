import { inject } from '@angular/core';
import { ArchiveConfiguration } from '../apis/archive-api';
import { SITE_URL } from '../utils/seo.service';

/** For a page: turns the path of an archive file (« vignettes/… ») into its address. */
export function injectArchiveFile(): (path: string) => string {
  const { basePath } = inject(ArchiveConfiguration);
  return (path) => `${basePath}/${path}`;
}

/** For search engines and social networks: always the address of the public site. */
export function publicArchiveFile(path: string): string {
  return `${SITE_URL}/api/archive/${path}`;
}
