import { Component, computed, inject, input } from '@angular/core';
import { FicheRef, PlaceView } from '../../../apis/archive-api';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { FicheChipsComponent } from '../../../archive/components/fiche-chips/fiche-chips.component';
import { fanSizeOf } from '../../../archive/components/picture-fan/picture-fan.component';
import { PictureCardComponent } from '../../../archive/components/picture-card/picture-card.component';
import { formatNumber } from '../../../archive/french-text';
import { refDetail, RefTable } from '../../../archive/refs';
import { MapEngine } from '../../../map/map-engine';
import { PlaceMapCardsComponent } from '../../../map/place-map/place-map-cards/place-map-cards.component';
import { picturedPlaces } from './pictured-places';
import { PlaceFanComponent } from './place-fan.component';

/** Longer lists of names are closed. */
const MAX_OPEN = 8;

interface PlaceList {
  title: string;
  places: readonly FicheRef[];
}

/** What a player built: the most remarkable places in 3D, the first pictures in large, the names of all the others. */
@Component({
  selector: 'app-member-buildings',
  imports: [
    BadgeComponent,
    FicheChipsComponent,
    PictureCardComponent,
    PlaceFanComponent,
    PlaceMapCardsComponent,
  ],
  templateUrl: './buildings.component.html',
  styleUrl: './buildings.component.scss',
})
export class BuildingsComponent {
  /** His own. */
  readonly built = input.required<readonly FicheRef[]>();
  /** Those of others, where he lived or helped. */
  readonly lived = input.required<readonly FicheRef[]>();
  readonly creative = input.required<readonly FicheRef[]>();

  /** Those that a map can show: `placeViews` of the archive. */
  readonly views = input<readonly PlaceView[]>([]);
  /** Names them. */
  readonly refs = input<RefTable>(new Map());

  private readonly engine = inject(MapEngine);
  readonly onMap = computed(() =>
    this.engine.isOn
      ? this.views().filter(({ place }) => this.refs().has(place))
      : [],
  );
  readonly pictured = computed(() =>
    picturedPlaces(this.withoutMapped(this.built())),
  );
  readonly isFan = computed(() => fanSizeOf(this.pictured().length) > 0);
  /** Those that are only named. */
  readonly lists = computed<PlaceList[]>(() => {
    const pictured = this.pictured();
    return [
      {
        // Without pictures, it is what the section is about
        title: pictured.length + this.onMap().length > 0 ? 'Et aussi' : '',
        places: this.withoutMapped(this.built()).filter(
          (place) => !pictured.includes(place),
        ),
      },
      {
        title: 'Lieux de vie et coups de main',
        places: this.withoutMapped(this.lived()),
      },
      { title: 'En créatif', places: this.withoutMapped(this.creative()) },
    ].filter(({ places }) => places.length > 0);
  });

  /** Never twice the same place. */
  private withoutMapped(places: readonly FicheRef[]): readonly FicheRef[] {
    return places.filter(
      ({ id }) => !this.onMap().some(({ place }) => place === id),
    );
  }

  protected readonly maxOpen = MAX_OPEN;
  protected readonly formatNumber = formatNumber;
  protected readonly refDetail = refDetail;
}
