import { inject, Injectable } from '@angular/core';
import { catchError, firstValueFrom, forkJoin, map, of } from 'rxjs';
import {
  ArchivePubliqueService,
  PlayerCard,
  SearchEntry,
} from '../apis/archive-api';
import { fichePath } from '../archive/fiche-path';
import { SearchDocument, toDocument } from './search-ranking';

/** Every fiche of the archive, ready to be searched. */
export class SearchIndex {
  private readonly documentsByPath: ReadonlyMap<string, SearchDocument>;
  private readonly groupNames: ReadonlyMap<string, string>;
  private readonly cards: ReadonlyMap<string, PlayerCard>;

  constructor(
    readonly documents: readonly SearchDocument[],
    cards: readonly PlayerCard[],
  ) {
    this.documentsByPath = new Map(
      documents.map((document) => [entryPath(document.entry), document]),
    );
    this.groupNames = new Map(
      documents
        .filter(({ entry }) => entry.type === 'group')
        .map(({ entry }) => [entry.id, entry.name]),
    );
    this.cards = new Map(cards.map((card) => [card.id, card]));
  }

  get entries(): SearchEntry[] {
    return this.documents.map(({ entry }) => entry);
  }

  /** The fiche of an address of the site. */
  findByPath(path: string): SearchEntry | undefined {
    return this.documentsByPath.get(path)?.entry;
  }

  /** For the head of a player. */
  mcUuidOf(playerId: string): string | null {
    return this.cards.get(playerId)?.mcUuids[0] ?? null;
  }

  /** The most recent group of a player. */
  groupNameOf(playerId: string): string | null {
    const group = this.cards.get(playerId)?.group;
    return (group && this.groupNames.get(group)) ?? null;
  }
}

export function entryPath({ type, slug }: SearchEntry): string {
  return fichePath(type, slug);
}

/** Loads the index the first time that it is needed, and keeps it for the whole visit. */
@Injectable({ providedIn: 'root' })
export class SearchIndexService {
  private readonly archive = inject(ArchivePubliqueService);
  private index: Promise<SearchIndex> | null = null;

  /** Rejected when the archive does not answer: the next call tries again. */
  load(): Promise<SearchIndex> {
    this.index ??= this.request().catch((error: unknown) => {
      this.index = null;
      throw error;
    });
    return this.index;
  }

  private request(): Promise<SearchIndex> {
    return firstValueFrom(
      forkJoin({
        entries: this.archive.getSearchIndex(),
        // Only for the heads and the groups of the players: the search works without them
        cards: this.archive.getPlayerCards().pipe(
          map(({ players }) => players),
          catchError(() => of([])),
        ),
      }).pipe(
        map(
          ({ entries, cards }) =>
            new SearchIndex(entries.map(toDocument), cards),
        ),
      ),
    );
  }
}
