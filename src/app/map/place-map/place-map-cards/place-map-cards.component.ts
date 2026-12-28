import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  FicheRef,
  PlaceSeason,
  PlaceType,
  PlaceView,
} from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { typeset } from '../../../archive/french-text';
import { refDetail, RefTable } from '../../../archive/refs';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { AtlasLink, atlasLinkTo } from '../../atlas-link';
import { PlaceMapComponent } from '../place-map.component';

interface PlaceMapCard {
  fiche: FicheRef;
  /** As the map wants it: a list, that stays the same as long as the card does. */
  views: readonly PlaceView[];
  type: PlaceType;
  /** Null: a night sky, until the map comes. */
  thumb: string | null;
  color: string | null;
  atlas: AtlasLink | null;
}

/** A few places that can be seen in 3D, on a click: one with its text beside it, two side by side, or one large and two small. */
@Component({
  selector: 'app-place-map-cards',
  imports: [
    ArchiveImageComponent,
    FicheLinkComponent,
    PlaceMapComponent,
    RouterLink,
  ],
  templateUrl: './place-map-cards.component.html',
  styleUrl: './place-map-cards.component.scss',
})
export class PlaceMapCardsComponent {
  /** Three at most. */
  readonly views = input.required<readonly PlaceView[]>();
  readonly refs = input.required<RefTable>();
  /** The picture that the page already shows in large. */
  readonly seen = input<string | null>(null);

  readonly cards = computed<PlaceMapCard[]>(() =>
    this.views().flatMap((view) => {
      const fiche = this.refs().get(view.place);
      return fiche ? [cardOf(view, fiche, this.seen())] : [];
    }),
  );

  protected readonly refDetail = refDetail;
  protected readonly typeset = typeset;
}

function cardOf(
  view: PlaceView,
  fiche: FicheRef,
  seen: string | null,
): PlaceMapCard {
  const season: PlaceSeason | null = fiche.season;
  return {
    fiche,
    views: [view],
    type: (fiche.kind ?? 'autre') as PlaceType,
    thumb: fiche.thumb === seen ? null : fiche.thumb,
    color: season && SEASON_COLORS[season],
    // On a map without its constructions, there is nothing to look for
    atlas: season && !view.map.terrainOnly ? atlasLinkTo(view, season) : null,
  };
}
