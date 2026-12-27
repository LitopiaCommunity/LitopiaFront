import { inject } from '@angular/core';
import { ArchiveConfiguration } from '../apis/archive-api';
import { SITE_URL } from '../utils/seo.service';
import { bareUuid } from '../utils/user-default';

/** For a page: turns the path of an archive file (« vignettes/… ») into its address. */
export function injectArchiveFile(): (path: string) => string {
  const { basePath } = inject(ArchiveConfiguration);
  return (path) => `${basePath}/${path}`;
}

/** For search engines and social networks: always the address of the public site. */
export function publicArchiveFile(path: string): string {
  return `${SITE_URL}/api/archive/${path}`;
}

/**
 * The head of a player, seen in 3D: a square. The archive draws it from the skins that it keeps, so it
 * does not depend on Mojang or on another site.
 */
export function playerHeadFile(mcUuid: string, size: 128 | 256 = 128): string {
  return `skins/${bareUuid(mcUuid)}/head.png?size=${size}`;
}

/** The whole player, seen in 3D: 256 × 512 pixels. */
export function playerBodyFile(mcUuid: string): string {
  return `skins/${bareUuid(mcUuid)}/body-3d.png?size=512`;
}
