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

/** The slice of blocks that a map leaves out, to see inside the Nether, and the map that keeps it. */
export interface MapRoof {
  minY: number;
  maxY: number;
  /** With all its blocks. Null: not published. */
  full: string | null;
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
  return roof.full ? ['bati', 'plein', 'masque'] : ['masque'];
}

/**
 * What this map shows of its roof. `wanted` is the choice of the visitor, or the one made for the camera of a
 * place. Without any: what was built in the roof, without its rock. Null for a map without a roof.
 */
export function roofShownOn(
  { roof }: ArchiveMap,
  wanted?: NetherRoof | null,
): NetherRoof | null {
  if (!roof) {
    return null;
  }
  return roof.full ? (wanted ?? 'bati') : 'masque';
}
