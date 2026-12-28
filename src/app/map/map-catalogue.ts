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
  /** The slice of blocks that this map leaves out, to see inside the Nether, and the map that keeps it. */
  roof: { full: string; minY: number; maxY: number } | null;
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

export function findMap(
  maps: readonly ArchiveMap[],
  season: string,
  dimension: Dimension,
): ArchiveMap | undefined {
  return maps.find(
    (map) => map.season === season && map.dimension === dimension,
  );
}

/**
 * The map where a place can be seen. The usual map of the Nether is cut under its roof: a place in the
 * roof is only on the full map. `wanted` is the choice made for the camera of the place; « bati » (only
 * what was built in the roof) is not published, so the height decides.
 */
export function mapIdAt(
  map: ArchiveMap,
  y: number | null,
  wanted?: NetherRoof,
): string {
  const { roof } = map;
  if (!roof || wanted === 'masque') {
    return map.id;
  }
  const isInRoof = y !== null && y >= roof.minY && y <= roof.maxY;
  return isInRoof || wanted === 'plein' ? roof.full : map.id;
}
