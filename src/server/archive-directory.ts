import { FicheType } from '../app/archive/fiche-path';

/** What the server needs to know about a fiche: a part of each line of the archive's search.json. */
export interface DirectoryEntry {
  type: FicheType;
  id: string;
  slug: string;
  name: string;
  aliases: string[];
  /** The ids of the fiches merged into this one. */
  oldIds: string[];
  /** The season or the creative world of an event or a place. */
  season: string | null;
}

/** Every fiche of the archive, arranged to be found from what an address says. */
export class ArchiveDirectory {
  private readonly bySlug = new Map<string, DirectoryEntry>();
  private readonly byId = new Map<string, DirectoryEntry>();
  private readonly playersByName = new Map<string, DirectoryEntry>();

  constructor(readonly entries: readonly DirectoryEntry[]) {
    for (const entry of entries) {
      this.bySlug.set(`${entry.type}/${entry.slug}`, entry);
      this.byId.set(`${entry.type}/${entry.id}`, entry);
    }
    this.addOldIds();
    this.addPlayerNames();
  }

  findBySlug(type: FicheType, slug: string): DirectoryEntry | undefined {
    return this.bySlug.get(`${type}/${slug}`);
  }

  /** Also finds a merged fiche by its old id. */
  findById(type: FicheType, id: string): DirectoryEntry | undefined {
    return this.byId.get(`${type}/${id}`);
  }

  /** By slug, name or alias, in any case. */
  findPlayerByName(name: string): DirectoryEntry | undefined {
    return this.playersByName.get(name.toLowerCase());
  }

  /** An old id never hides the fiche that uses it today. */
  private addOldIds() {
    for (const entry of this.entries) {
      for (const oldId of entry.oldIds) {
        addIfAbsent(this.byId, `${entry.type}/${oldId}`, entry);
      }
    }
  }

  /** The name of a player comes before the alias of another one. */
  private addPlayerNames() {
    const players = this.entries.filter((entry) => entry.type === 'player');
    for (const player of players) {
      addIfAbsent(this.playersByName, player.slug.toLowerCase(), player);
      addIfAbsent(this.playersByName, player.name.toLowerCase(), player);
    }
    for (const player of players) {
      for (const alias of player.aliases) {
        addIfAbsent(this.playersByName, alias.toLowerCase(), player);
      }
    }
  }
}

function addIfAbsent<Value>(map: Map<string, Value>, key: string, value: Value) {
  if (!map.has(key)) {
    map.set(key, value);
  }
}
