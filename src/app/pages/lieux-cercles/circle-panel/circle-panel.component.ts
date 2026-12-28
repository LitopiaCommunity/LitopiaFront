import { isPlatformBrowser } from '@angular/common';
import {
  Component,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  PLATFORM_ID,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Params, RouterLink } from '@angular/router';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import {
  ArchivePubliqueService,
  FicheRef,
  PlacePage,
  PlaceType,
  PlaceView,
} from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import {
  BadgeComponent,
  BadgeTone,
} from '../../../archive/components/badge/badge.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { seasonYears } from '../../../archive/dates';
import { atlasPath, fichePath, worldPath } from '../../../archive/fiche-path';
import {
  capitalized,
  counted,
  plainText,
  typeset,
} from '../../../archive/french-text';
import { placeType } from '../../../archive/labels';
import { RecentViews } from '../../../archive/recent-views.service';
import { refsOf, refTable } from '../../../archive/refs';
import { SEASON_COLORS } from '../../../archive/season-colors';
import {
  PlaceMapComponent,
  PlaceMapStart,
} from '../../../map/place-map/place-map.component';
import { shortenDescription } from '../../../utils/seo.service';
import { Circle, isLost } from '../circle-tree';

const MAX_OWNERS = 3;

/** What only the page of a place tells. */
interface PlaceDetails {
  id: string;
  views: readonly PlaceView[];
  summary: string;
  owners: FicheRef[];
}

/** What the picture, or the map in its stead, shows. */
interface Scene {
  id: string;
  name: string;
  poster: string | null;
  type: PlaceType;
  views: readonly PlaceView[];
}

const NO_VIEW: readonly PlaceView[] = [];

/** The chosen circle, beside the others: its picture or its map, a few words, and the way to its page. */
@Component({
  selector: 'app-circle-panel',
  imports: [
    ArchiveImageComponent,
    BadgeComponent,
    FicheLinkComponent,
    PlaceMapComponent,
    RouterLink,
  ],
  templateUrl: './circle-panel.component.html',
  styleUrl: './circle-panel.component.scss',
  host: { '[style.--season-color]': 'color()' },
})
export class CirclePanelComponent {
  readonly circle = input.required<Circle>();
  /** When the map of a place opens. */
  readonly start = input<PlaceMapStart>('click');

  readonly closed = output();

  private readonly archive = inject(ArchivePubliqueService);
  private readonly recent = inject(RecentViews);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly details = toSignal(
    toObservable(computed(() => this.circle().place?.id ?? null)).pipe(
      switchMap((id) => (id && this.isBrowser ? this.detailsOf(id) : of(null))),
    ),
    { initialValue: null },
  );

  /**
   * The same one until the next place is known: the map that is open then flies there, instead of closing
   * and opening again.
   */
  protected readonly scene = linkedSignal<
    { circle: Circle; details: PlaceDetails | null },
    Scene | null
  >({
    source: () => ({ circle: this.circle(), details: this.details() }),
    computation: ({ circle, details }, previous) => {
      const { place, id, name } = circle;
      if (!place) {
        return null;
      }
      const isKnown = details?.id === id;
      const before = previous?.value;
      if (!isKnown && before && before.views.length > 0) {
        return before;
      }
      return {
        ...{ id, name, poster: place.thumb, type: place.type },
        views: isKnown ? details.views : NO_VIEW,
      };
    },
  });

  protected readonly content = computed(() => {
    const circle = this.circle();
    const details = this.details();
    return {
      ...textsOf(circle),
      isPlace: !!circle.place,
      picture: circle.world?.image?.thumb ?? null,
      details: details?.id === circle.id ? details : null,
      isLost: isLost(circle),
    };
  });
  protected readonly color = computed(
    () =>
      (SEASON_COLORS as Record<string, string>)[
        this.circle().world?.id ?? ''
      ] ?? null,
  );
  protected readonly typeset = typeset;

  /** Never fails: without them, the circles already know the name and the picture. */
  private detailsOf(id: string): Observable<PlaceDetails> {
    return this.recent
      .get(`place/${id}`, () => this.archive.getPlacePage(id))
      .pipe(
        map((view) => detailsIn(id, view)),
        catchError(() => of({ id, views: NO_VIEW, summary: '', owners: [] })),
      );
  }
}

function detailsIn(
  id: string,
  { place, placeViews, refs }: PlacePage,
): PlaceDetails {
  return {
    id,
    views: placeViews.slice(0, 1),
    summary: shortenDescription(plainText(place.description ?? '')),
    owners: refsOf(place.owners, refTable(refs)).slice(0, MAX_OWNERS),
  };
}

interface PanelLink {
  label: string;
  path: string;
  query?: Params;
}

interface PanelTexts {
  kicker: string;
  tone: BadgeTone;
  title: string;
  /** « Saison 4 · 39 lieux à l’intérieur » */
  detail: string;
  links: PanelLink[];
}

function textsOf(circle: Circle): PanelTexts {
  const { id, kind, name, type, world, place, placeCount } = circle;
  if (kind === 'place') {
    return {
      kicker: placeType(type).label,
      tone: 'place',
      title: name,
      detail: joined(
        world?.shortName,
        placeCount > 0 &&
          `${counted(placeCount, 'lieu', 'lieux')} à l’intérieur`,
        !!place?.eventCount && counted(place.eventCount, 'événement'),
      ),
      links: [
        { label: 'Ouvrir sa fiche', path: fichePath('place', id) },
        ...atlasLinks(circle),
      ],
    };
  }
  const listed = {
    label: 'Voir en liste',
    path: worldPath(world?.id ?? id),
  };
  if (kind === 'shelf' || !world) {
    return {
      kicker: 'Lieux',
      tone: 'place',
      title: name,
      detail: joined(world?.shortName, counted(placeCount, 'lieu', 'lieux')),
      links: [listed],
    };
  }
  const { start, startPrecision, end, mcVersion } = world;
  const isSeason = world.type === 'season';
  return {
    kicker: isSeason ? 'Saison' : 'Serveur créatif',
    tone: 'neutral',
    title: world.name,
    detail: joined(
      start &&
        startPrecision &&
        capitalized(seasonYears({ start, startPrecision, end })),
      mcVersion && `Minecraft ${mcVersion}`,
      counted(placeCount, 'lieu', 'lieux'),
    ),
    links: [
      listed,
      ...(isSeason
        ? [{ label: 'Lire la saison', path: fichePath('season', id) }]
        : []),
      ...atlasLinks(circle),
    ],
  };
}

/** None for a world whose map is lost, nor for a place that nobody can find on it any more. */
function atlasLinks({ id, world, place }: Circle): PanelLink[] {
  const isThere = place
    ? place.hasCoord && !world?.map?.terrainOnly
    : world?.id === id;
  return world?.map && isThere
    ? [
        {
          label: 'Voir dans l’Atlas',
          path: atlasPath(world.id),
          ...(place && { query: { lieu: id } }),
        },
      ]
    : [];
}

function joined(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' · ');
}
