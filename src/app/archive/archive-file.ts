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

/**
 * The face of a player, flat, with the hat on: a square without any empty corner, to be shown with
 * `image-rendering: pixelated`. 64 pixels are enough up to 32 pixels on the screen.
 */
export function playerFaceFile(mcUuid: string, size: 64 | 128 = 64): string {
  return `skins/${bareUuid(mcUuid)}/face.png?size=${size}`;
}

/** The skin itself, as Mojang gave it: 64 × 64 pixels, or 64 × 32 for an old one. */
export function playerSkinFile(mcUuid: string): string {
  return `skins/${bareUuid(mcUuid)}/skin.png`;
}

/** Only for those who wear one: see playerOutfitFile. */
export function playerCapeFile(mcUuid: string): string {
  return `skins/${bareUuid(mcUuid)}/cape.png`;
}

/** What a character in 3D must know: `{ model: 'classic' | 'slim', isDefault, hasCape }`. */
export function playerOutfitFile(mcUuid: string): string {
  return `skins/${bareUuid(mcUuid)}/outfit.json`;
}

/** The whole player, seen in 3D: 256 × 512 pixels. */
export function playerBodyFile(mcUuid: string): string {
  return `skins/${bareUuid(mcUuid)}/body-3d.png?size=512`;
}
