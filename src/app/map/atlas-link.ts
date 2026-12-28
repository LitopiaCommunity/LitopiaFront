import { Params } from '@angular/router';
import { FicheRef, PlaceCoordinates } from '../apis/archive-api';
import { atlasPath } from '../archive/fiche-path';

export interface AtlasLink {
  path: string;
  query: Params;
}

/** Where the Atlas shows a place, among those of its world. */
export function atlasLinkTo(
  {
    place,
    coord,
  }: { place: string; coord: Pick<PlaceCoordinates, 'dimension'> },
  season: NonNullable<FicheRef['season']>,
): AtlasLink {
  const { dimension } = coord;
  return {
    path: atlasPath(season),
    // The Atlas opens on the surface
    query: {
      lieu: place,
      ...(dimension !== 'overworld' && { dimension }),
    },
  };
}
