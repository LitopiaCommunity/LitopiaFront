import { PlacePage, PlaceView } from '../../../apis/archive-api';
import { capitalized } from '../../../archive/french-text';
import { ofWorld, theWorld } from '../../../archive/labels';
import { RefTable } from '../../../archive/refs';
import { worldName } from '../../../archive/trail';

/** A place as one of the worlds shows it. */
export interface PlaceSight {
  view: PlaceView;
  /** The name of the place in that world: a version often has one of its own. */
  name: string;
  world: string;
  isCreative: boolean;
  /** Says which world the map shows, and why it is not always the one of the place. */
  note: string;
}

/** Those of the archive: the place itself, if it is on a map, then its versions in the other worlds. */
export function sightsOf(
  { place, placeViews }: PlacePage,
  refs: RefTable,
): PlaceSight[] {
  const hasOwnMap = placeViews.some((view) => view.place === place.id);
  return placeViews.flatMap((view) => {
    const isItself = view.place === place.id;
    const fiche = refs.get(view.place);
    const season = isItself ? place.season : fiche?.season;
    if (!season) {
      return [];
    }
    const world = worldName(season, refs);
    const ofItsWorld = ofWorld(season, fiche?.seasonName ?? world);
    const home = theWorld(place.season, worldName(place.season, refs));
    return [
      {
        view,
        name: isItself ? place.name : (fiche?.name ?? place.name),
        world: fiche?.seasonName ?? world,
        isCreative: season.startsWith('crea-'),
        note: isItself
          ? `Carte ${ofItsWorld}`
          : hasOwnMap
            ? `Sa version ${ofItsWorld}`
            : `${whyElsewhere(home, !!place.coord)} : voici sa version ${ofItsWorld}.`,
      },
    ];
  });
}

function whyElsewhere(home: string, isPlaced: boolean): string {
  return isPlaced
    ? `${capitalized(home)} n’a plus de carte où le voir`
    : `Sa place dans ${home} n’est pas connue`;
}
