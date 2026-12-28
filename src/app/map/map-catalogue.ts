import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { Dimension, NetherRoof } from '../apis/archive-api';
import { RuntimeConfigService } from '../runtime-config.service';

/** In milliseconds: beyond, the server of the maps is out of order. */
const PATIENCE = 10_000;

/** A map of the archive of the maps: one world, one dimension. */
export interface ArchiveMap {
  /** « litopia_s4_nether »: the name of its folder. */
  id: string;
  /** « Litopia Saison 4 - Nether » */
  name: string;
  /** « litopia-s4 » */
  season: string;
  /** Besides those of the game, « nether_complet »: the Nether with its roof. */
  dimension: string;
  roof: MapRoof | null;
}

/** The slice of blocks that a map leaves out, to see inside the Nether, and the maps that keep it. */
export interface MapRoof {
  minY: number;
  maxY: number;
  /** With all its blocks. Null: not published. */
  full: string | null;
  /** Only what the players built in it, without the rock. */
  built?: string | null;
  /**
   * Whether `built` has tiles of its own. Its address always answers: without them, the server gives the
   * tiles of the usual map, and nothing in the answer tells it.
   */
  isBuiltReady?: boolean;
}

/** Where maps come from: the archive of the past seasons, or the server that is open now. */
export interface MapSource {
  /** The folder that holds one folder per map. */
  readonly folder: string;
  /** After a failure, the next call tries again. */
  load(): Promise<readonly ArchiveMap[]>;
  /** For a list without the map that was looked for: the next call asks for it again. */
  forget(): void;
}

/** The maps that can be opened. Their list is read once, when the first map is asked for. */
@Injectable({ providedIn: 'root' })
export class MapCatalogue implements MapSource {
  private readonly http = inject(HttpClient);
  private readonly config = inject(RuntimeConfigService);
  private maps?: Promise<readonly ArchiveMap[]>;

  get folder(): string {
    return `${this.config.mapArchiveUrl}/maps`;
  }

  load(): Promise<readonly ArchiveMap[]> {
    this.maps ??= firstValueFrom(
      this.http
        .get<{ maps: ArchiveMap[] }>(`${this.config.mapArchiveUrl}/`)
        .pipe(timeout(PATIENCE)),
    ).then(
      ({ maps }) => maps,
      (error: unknown) => {
        this.maps = undefined;
        throw error;
      },
    );
    return this.maps;
  }

  forget() {
    this.maps = undefined;
  }
}

/** Those of the Nether and of the End never change: at night, their maps would only be darker. */
export function hasNight(dimension: string): boolean {
  return dimension !== 'nether' && dimension !== 'end';
}

export function findMap(
  maps: readonly ArchiveMap[],
  season: string,
  dimension: Dimension,
): ArchiveMap | undefined {
  return maps.find(
    (map) => map.season === season && map.dimension === dimension,
  );
}

/** What can be shown of the roof on this map, in the order of the buttons. Empty: it has no roof. */
export function roofChoices({ roof }: ArchiveMap): NetherRoof[] {
  if (!roof) {
    return [];
  }
  return [
    ...(builtMapOf(roof) ? (['bati'] as const) : []),
    ...(roof.full ? (['plein'] as const) : []),
    'masque',
  ];
}

/** What a map of the Nether shows of its roof. Null for a map without a roof. */
export function roofShownBy(
  { id, roof }: ArchiveMap,
  mapId: string,
): NetherRoof | null {
  if (!roof) {
    return null;
  }
  if (mapId === roof.full) {
    return 'plein';
  }
  return mapId !== id && mapId === roof.built ? 'bati' : 'masque';
}

/**
 * The map where a place can be seen. The usual map of the Nether is cut under its roof. `wanted` is the
 * choice of the visitor, or the one made for the camera of the place. Without any, or when its map is not
 * published: what was built in the roof, without its rock; failing that, the height decides, because a place
 * in the roof is then only on the full map.
 */
export function mapIdAt(
  { id, roof }: ArchiveMap,
  y: number | null,
  wanted?: NetherRoof,
): string {
  if (!roof || wanted === 'masque') {
    return id;
  }
  if (wanted === 'plein' && roof.full) {
    return roof.full;
  }
  const isInRoof = y !== null && y >= roof.minY && y <= roof.maxY;
  return builtMapOf(roof) ?? (isInRoof ? roof.full : null) ?? id;
}

function builtMapOf(roof: MapRoof): string | null {
  return roof.isBuiltReady ? (roof.built ?? null) : null;
}
