import { Component, computed, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { FicheChipsComponent } from '../../../archive/components/fiche-chips/fiche-chips.component';
import { fanSizeOf } from '../../../archive/components/picture-fan/picture-fan.component';
import { PictureCardComponent } from '../../../archive/components/picture-card/picture-card.component';
import { formatNumber } from '../../../archive/french-text';
import { refDetail } from '../../../archive/refs';
import { picturedPlaces } from './pictured-places';
import { PlaceFanComponent } from './place-fan.component';

/** Longer lists of names are closed. */
const MAX_OPEN = 8;

interface PlaceList {
  title: string;
  places: readonly FicheRef[];
}

/** What a player built: the first pictures in large, the names of all the others. */
@Component({
  selector: 'app-member-buildings',
  imports: [
    BadgeComponent,
    FicheChipsComponent,
    PictureCardComponent,
    PlaceFanComponent,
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

  readonly pictured = computed(() => picturedPlaces(this.built()));
  readonly isFan = computed(() => fanSizeOf(this.pictured().length) > 0);
  /** Those that are only named. */
  readonly lists = computed<PlaceList[]>(() => {
    const pictured = this.pictured();
    return [
      {
        // Without pictures, it is what the section is about
        title: pictured.length > 0 ? 'Et aussi' : '',
        places: this.built().filter((place) => !pictured.includes(place)),
      },
      { title: 'Lieux de vie et coups de main', places: this.lived() },
      { title: 'En créatif', places: this.creative() },
    ].filter(({ places }) => places.length > 0);
  });

  protected readonly maxOpen = MAX_OPEN;
  protected readonly formatNumber = formatNumber;
  protected readonly refDetail = refDetail;
}
