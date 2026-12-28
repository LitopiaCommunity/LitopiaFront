import { PlaceCoordinates } from '../../apis/archive-api';
import { Fact } from '../../archive/components/infobox/infobox.component';
import { DIMENSIONS } from '../../archive/labels';

/** Where a place is, with the command that leads there. */
export function coordinateFacts(coord: PlaceCoordinates | null): Fact[] {
  return coord
    ? [
        {
          label: 'Coordonnées',
          text: [coord.x, coord.y ?? '?', coord.z].join(' / '),
          // Without a known height, ~ keeps the one of the player
          copy: `/tp ${coord.x} ${coord.y ?? '~'} ${coord.z}`,
        },
        // Almost all of them are in the Overworld
        {
          label: 'Dimension',
          text:
            coord.dimension === 'overworld'
              ? null
              : DIMENSIONS[coord.dimension],
        },
      ]
    : [];
}
