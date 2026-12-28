import { Params } from '@angular/router';
import { PlaceType } from '../../../apis/archive-api';
import { BadgeTone } from '../../../archive/components/badge/badge.component';
import { seasonYears } from '../../../archive/dates';
import { atlasPath, fichePath, worldPath } from '../../../archive/fiche-path';
import { capitalized, counted } from '../../../archive/french-text';
import { placeType } from '../../../archive/labels';
import { Circle } from '../circle-tree';

export interface PanelLink {
  label: string;
  /** On a phone, beside the first link. */
  short: string;
  path: string;
  query?: Params;
}

/** A few words with their drawing. */
export interface PanelFact {
  icon: 'clock' | 'download' | 'event' | 'place';
  text: string;
}

export interface PanelTexts {
  kicker: string;
  tone: BadgeTone;
  /** Of a place: its badge has its icon. */
  placeType: PlaceType | null;
  title: string;
  /** « 39 lieux à l’intérieur », « 24 événements » */
  facts: PanelFact[];
  /** The first one is the page of the circle. */
  links: PanelLink[];
}

/** What the panel says of a circle before anything else is loaded. */
export function panelTexts(circle: Circle): PanelTexts {
  const { id, kind, name, type, world, place, placeCount } = circle;
  if (kind === 'place') {
    return {
      kicker: placeType(type).label,
      tone: 'place',
      placeType: type ?? 'autre',
      title: name,
      facts: facts(
        placeCount > 0 && {
          icon: 'place',
          text: `${counted(placeCount, 'lieu', 'lieux')} à l’intérieur`,
        },
        !!place?.eventCount && {
          icon: 'event',
          text: counted(place.eventCount, 'événement'),
        },
      ),
      links: [
        {
          label: 'Ouvrir sa fiche',
          short: 'Fiche',
          path: fichePath('place', id),
        },
        ...atlasLinks(circle),
      ],
    };
  }
  const listed = {
    label: 'Voir en liste',
    short: 'Liste',
    path: worldPath(world?.id ?? id),
  };
  const count: PanelFact = {
    icon: 'place',
    text: counted(placeCount, 'lieu', 'lieux'),
  };
  if (kind === 'shelf' || !world) {
    return {
      kicker: 'Lieux',
      tone: 'place',
      placeType: null,
      title: name,
      facts: [count],
      links: [listed],
    };
  }
  const { start, startPrecision, end, mcVersion } = world;
  const isSeason = world.type === 'season';
  return {
    kicker: isSeason ? 'Saison' : 'Serveur créatif',
    tone: 'neutral',
    placeType: null,
    title: world.name,
    facts: facts(
      !!start &&
        !!startPrecision && {
          icon: 'clock',
          text: capitalized(seasonYears({ start, startPrecision, end })),
        },
      !!mcVersion && { icon: 'download', text: `Minecraft ${mcVersion}` },
      count,
    ),
    links: [
      listed,
      ...(isSeason
        ? [
            {
              label: 'Lire la saison',
              short: 'Saison',
              path: fichePath('season', id),
            },
          ]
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
          short: 'Atlas',
          path: atlasPath(world.id),
          ...(place && { query: { lieu: id } }),
        },
      ]
    : [];
}

function facts(...parts: (PanelFact | false)[]): PanelFact[] {
  return parts.filter((part) => part !== false);
}
