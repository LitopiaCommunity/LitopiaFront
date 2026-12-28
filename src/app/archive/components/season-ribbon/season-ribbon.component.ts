import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef } from '../../../apis/archive-api';
import { fichePath } from '../../fiche-path';
import { counted } from '../../french-text';
import { SEASON_COLORS } from '../../season-colors';
import { SeasonCard } from '../../season-cards.service';
import { FichePreviewDirective } from '../fiche-preview/fiche-preview.directive';
import { SeasonPreloadDirective } from '../season-preload.directive';

/**
 * The ten years of Litopia in one band: a coloured block per season. The one of the page is put
 * forward, and slides to the next one. On a phone, the band slides under the finger.
 */
@Component({
  selector: 'app-season-ribbon',
  imports: [FichePreviewDirective, RouterLink, SeasonPreloadDirective],
  templateUrl: './season-ribbon.component.html',
  styleUrl: './season-ribbon.component.scss',
})
export class SeasonRibbonComponent {
  readonly seasons = input.required<readonly SeasonCard[]>();
  /** The id of the season of the page. */
  readonly current = input<string | null>(null);

  readonly index = computed(() =>
    this.seasons().findIndex(({ id }) => id === this.current()),
  );
  readonly items = computed(() =>
    this.seasons().map((season) => ({
      season,
      path: fichePath('season', season.slug),
      color: SEASON_COLORS[season.id],
      ref: previewOf(season),
    })),
  );

  private readonly band = viewChild.required<ElementRef<HTMLElement>>('band');

  constructor() {
    let isFirst = true;
    // Only the band moves: scrollIntoView() would move the page too
    afterRenderEffect(() => {
      const band = this.band().nativeElement;
      const block = band.querySelectorAll('li')[this.index()];
      if (block && band.scrollWidth > band.clientWidth) {
        band.scrollTo({
          left: block.offsetLeft - (band.clientWidth - block.offsetWidth) / 2,
          behavior: isFirst ? 'instant' : 'smooth',
        });
        isFirst = false;
      }
    });
  }
}

function previewOf(season: SeasonCard): FicheRef {
  return {
    type: 'season',
    id: season.id,
    slug: season.slug,
    name: season.name,
    kind: null,
    season: season.id,
    seasonName: null,
    date: null,
    datePrecision: null,
    dateLabel: season.years,
    thumb: season.thumb,
    picture: season.picture,
    mcUuid: null,
    summary: [
      counted(season.eventCount, 'événement'),
      counted(season.placeCount, 'lieu', 'lieux'),
    ].join(', '),
  };
}
