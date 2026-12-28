import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  catchError,
  combineLatest,
  defer,
  EMPTY,
  firstValueFrom,
  from,
  map,
  Observable,
  of,
  repeat,
  switchMap,
  tap,
  timeout,
  timer,
} from 'rxjs';
import { Dimension, WorldMap } from '../apis/archive-api';
import { RuntimeConfigService } from '../runtime-config.service';
import { ArchiveMap, MapSource } from './map-catalogue';

/** In milliseconds: beyond, the server of the game is out of order. */
const PATIENCE = 10_000;
/** Between two looks at who is there. */
const REFRESH = 5_000;
/** The same, once it has not answered: it may be closed for the night. */
const REFRESH_AFTER_FAILURE = 60_000;

/** The world where the players are now, for what draws the maps of the archive. */
export const LIVE_WORLD: WorldMap = { season: 'live', terrainOnly: false };

/** How BlueMap ends the name of a map, after the name of its world. */
const ENDINGS: readonly [string, Dimension][] = [
  ['_the_nether', 'nether'],
  ['_the_end', 'end'],
];

export interface OnlinePlayer {
  uuid: string;
  name: string;
  dimension: Dimension;
}

interface SettingsFile {
  maps?: string[];
}

interface PlayersFile {
  players?: { uuid?: string; name?: string; foreign?: boolean }[];
}

/** The map that BlueMap draws while the server runs, and the players who are on it. */
@Injectable({ providedIn: 'root' })
export class LiveWorld implements MapSource {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);
  private maps?: Promise<readonly ArchiveMap[]>;

  /** Its own site, for a visitor whose browser cannot show it here. */
  get siteUrl(): string {
    return this.config.blueMapUrl;
  }

  get folder(): string {
    return `${this.siteUrl.replace(/\/$/, '')}/maps`;
  }

  load(): Promise<readonly ArchiveMap[]> {
    this.maps ??= firstValueFrom(
      this.http
        .get<SettingsFile | null>(
          `${this.siteUrl.replace(/\/$/, '')}/settings.json`,
        )
        .pipe(
          timeout(PATIENCE),
          map((settings) => mapsOfFirstWorld(settings?.maps ?? [])),
        ),
    ).catch((error: unknown) => {
      this.maps = undefined;
      throw error;
    });
    return this.maps;
  }

  forget() {
    this.maps = undefined;
  }

  /**
   * Who is online, again and again as long as someone listens and looks at the page. Null: the server does
   * not answer. Never on the server of the site: it would not end.
   */
  watchPlayers(): Observable<readonly OnlinePlayer[] | null> {
    let delay = REFRESH;
    return defer(() =>
      document.hidden
        ? EMPTY
        : from(this.load()).pipe(
            switchMap((maps) =>
              combineLatest(maps.map((liveMap) => this.playersOn(liveMap))),
            ),
            map((lists) => {
              const known = lists.filter((list) => list !== null);
              return known.length > 0 ? byName(known.flat()) : null;
            }),
            catchError(() => of(null)),
            tap((players) => {
              delay = players ? REFRESH : REFRESH_AFTER_FAILURE;
            }),
          ),
    ).pipe(repeat({ delay: () => timer(delay) }));
  }

  /**
   * The file of each map names everybody: `foreign` for those who are in another dimension. Null: this map
   * does not answer, but the others may.
   */
  private playersOn({
    id,
    dimension,
  }: ArchiveMap): Observable<OnlinePlayer[] | null> {
    return this.http
      .get<PlayersFile | null>(`${this.folder}/${id}/live/players.json`)
      .pipe(
        timeout(PATIENCE),
        map((file) =>
          (file?.players ?? []).flatMap(({ uuid, name, foreign }) =>
            uuid && name && !foreign
              ? [{ uuid, name, dimension: dimension as Dimension }]
              : [],
          ),
        ),
        catchError(() => of(null)),
      );
  }
}

/** « litopias9 », then « litopias9_the_nether »: the maps of the world that comes first, one per dimension. */
function mapsOfFirstWorld(ids: readonly string[]): ArchiveMap[] {
  if (ids.length === 0) {
    throw new Error('The live map has no world');
  }
  const maps = ids.map((id) => {
    const [ending, dimension] = ENDINGS.find(([end]) => id.endsWith(end)) ?? [
      '',
      'overworld',
    ];
    return { id, dimension, world: id.slice(0, id.length - ending.length) };
  });
  return maps
    .filter(({ world }) => world === maps[0].world)
    .map(({ id, dimension }) => ({
      id,
      name: id,
      season: LIVE_WORLD.season,
      dimension,
      roof: null,
    }));
}

function byName(players: readonly OnlinePlayer[]): OnlinePlayer[] {
  return [...players].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
