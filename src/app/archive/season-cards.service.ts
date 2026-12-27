import { HttpContext } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { map } from 'rxjs';
import {
  ArchivePubliqueService,
  PlaceSeason,
  WorldCard,
} from '../apis/archive-api';
import { FRESH_REQUEST } from '../pages/profil/fresh-request';
import { injectTransferred } from '../utils/transferred';
import { seasonYears } from './dates';

/** The little that is needed to go from a season to another. */
export interface SeasonCard {
  id: PlaceSeason;
  slug: string;
  name: string;
  /** In a few letters: « S4 », « Pirate ». */
  label: string;
  years: string;
  thumb: string | null;
  eventCount: number;
  placeCount: number;
}

/** The 14 seasons, in their order. They are on every page of the chronicles: asked for once. */
@Injectable({ providedIn: 'root' })
export class SeasonCards {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly transferred = injectTransferred();
  private readonly context = new HttpContext().set(FRESH_REQUEST, true);

  private readonly cards = signal<readonly SeasonCard[]>([]);
  /** Empty until `load`, and when the archive does not answer: the pages go on without them. */
  readonly all = this.cards.asReadonly();
  private isAsked = false;

  load() {
    if (this.isAsked) {
      return;
    }
    this.isAsked = true;
    // On the first page, what the server hands over is there at once
    this.transferred('season-cards', () =>
      this.archive
        .getWorldCards('body', false, { context: this.context })
        .pipe(map(seasonCards)),
    ).subscribe({
      next: (cards) => this.cards.set(cards),
      // The next page asks again
      error: () => (this.isAsked = false),
    });
  }
}

/** Without the creative servers, that come under no season. */
export function seasonCards(worlds: readonly WorldCard[]): SeasonCard[] {
  return worlds
    .filter(({ type }) => type === 'season')
    .sort((a, b) => a.order - b.order)
    .map((world) => ({
      id: world.id as PlaceSeason,
      slug: world.slug,
      name: world.name,
      label: shortLabel(world.shortName),
      years:
        world.start && world.startPrecision
          ? seasonYears({
              start: world.start,
              startPrecision: world.startPrecision,
              end: world.end,
            })
          : '',
      thumb: world.image?.thumb ?? null,
      eventCount: world.eventCount,
      placeCount: world.placeCount,
    }));
}

/** « Saison 4 » → « S4 », « Saison Pirate » → « Pirate », « LitoronaVirus » → « Litorona » */
function shortLabel(name: string): string {
  return name
    .replace(/^Saison (?=\d)/, 'S')
    .replace(/^Saison | Saison$/, '')
    .replace(/Virus$/, '');
}

/** The season of the page that is shown, when its address does not tell it: the one of an event. */
@Injectable({ providedIn: 'root' })
export class PageSeason {
  private readonly season = signal<PlaceSeason | null>(null);
  readonly current = this.season.asReadonly();

  set(season: PlaceSeason | null) {
    this.season.set(season);
  }

  /** The page goes away. The next one may already have written its own. */
  clear(season: PlaceSeason | null) {
    if (this.season() === season) {
      this.season.set(null);
    }
  }
}
