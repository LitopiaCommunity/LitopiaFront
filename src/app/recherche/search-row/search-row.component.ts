import { Component, computed, input } from '@angular/core';
import { PlaceSeason, SearchEntry } from '../../apis/archive-api';
import { ArchiveImageComponent } from '../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../archive/components/badge/badge.component';
import { PlayerHeadComponent } from '../../archive/components/player-head/player-head.component';
import { typeset } from '../../archive/french-text';
import { FICHE_TYPES, groupType, placeType } from '../../archive/labels';
import { typeTone } from '../search-groups';

/** What a line of the palette shows. */
export interface SearchRow {
  entry: SearchEntry;
  /** The other name that was found. */
  alias: string | null;
  /** Of a player. */
  mcUuid: string | null;
  groupName: string | null;
}

/** A fiche in a line of the palette: its picture, its name, and what tells it apart. */
@Component({
  selector: 'app-search-row',
  imports: [ArchiveImageComponent, BadgeComponent, PlayerHeadComponent],
  templateUrl: './search-row.component.html',
  styleUrl: './search-row.component.scss',
})
export class SearchRowComponent {
  readonly row = input.required<SearchRow>();
  /** For a list that mixes the types. */
  readonly showType = input(false);

  readonly season = computed(() => {
    const { type, id, season } = this.row().entry;
    return type === 'season' ? (id as PlaceSeason) : season;
  });
  readonly typeLabel = computed(() => FICHE_TYPES[this.row().entry.type]);
  readonly tone = computed(() => typeTone(this.row().entry.type));
  readonly detail = computed(() => {
    const { alias } = this.row();
    return [ownDetail(this.row()), alias && `alias ${alias}`]
      .filter(Boolean)
      .join(' · ');
  });

  protected readonly typeset = typeset;
}

function ownDetail({ entry, groupName }: SearchRow): string | null {
  switch (entry.type) {
    case 'season':
      return entry.date && entry.date.slice(0, 4);
    case 'group':
      return groupType(entry.kind).label;
    case 'player':
      return groupName;
    case 'place':
      return [placeType(entry.kind).label, entry.seasonName]
        .filter(Boolean)
        .join(' · ');
    default:
      return entry.seasonName;
  }
}
