import { PlayerCards } from '../app/apis/archive-api';
import {
  LinkedEvent,
  timelineLinks,
  TimelineLinks,
} from '../app/archive/timeline-links';
import { ArchiveDirectoryLoader } from './archive-directory-loader';
import { ArchiveFileLoader } from './archive-file-loader';
import { PlaceTreesLoader } from './place-trees-loader';

/**
 * Who and where each event happened, for the search and the sheets of the timeline. Made again only when one
 * of the files of the archive has changed.
 */
export class TimelineLinksLoader {
  private readonly events: ArchiveFileLoader<LinkedEvent[], LinkedEvent[]>;
  private readonly players: ArchiveFileLoader<PlayerCards, PlayerCards>;
  private links?: TimelineLinks;
  /** How many times the links have been forgotten. */
  private changes = 0;

  constructor(
    archiveUrl: string,
    private readonly directory: Pick<ArchiveDirectoryLoader, 'getDirectory'>,
    private readonly placeTrees: Pick<PlaceTreesLoader, 'treeOf'>,
  ) {
    const forget = () => this.forget();
    // Only what the links need: the texts of the events weigh ten times more
    this.events = new ArchiveFileLoader(
      `${archiveUrl}/events.json`,
      (events) =>
        events.map((event) => ({
          id: event.id,
          season: event.season,
          players: event.players,
          groups: event.groups,
          places: event.places,
          related: event.related,
          details: event.details,
          detailOf: event.detailOf,
        })),
      forget,
    );
    this.players = new ArchiveFileLoader(
      `${archiveUrl}/pages/players.json`,
      (cards) => cards,
      forget,
    );
  }

  start() {
    this.events.start();
    this.players.start();
  }

  /** The names of the fiches, or which place holds which, have changed. */
  forget() {
    this.changes++;
    this.links = undefined;
  }

  /** Undefined if the archive has never answered. */
  async get(): Promise<TimelineLinks | undefined> {
    if (this.links) {
      return this.links;
    }
    const [events, players, directory] = await Promise.all([
      this.events.get(),
      this.players.get(),
      this.directory.getDirectory(),
    ]);
    if (!events || !players || !directory) {
      return undefined;
    }
    // After the files: the first time that they come is a change too
    const { changes } = this;
    const seasons = [...new Set(events.map(({ season }) => season))];
    const trees = await Promise.all(
      seasons.map((season) => this.placeTrees.treeOf(season)),
    );
    const links = timelineLinks({
      events,
      fiches: directory.entries,
      players: players.players,
      trees: trees.filter((tree) => tree !== undefined),
    });
    // Without the trees, or made from files that have changed since: good for once, but not to be kept
    if (!trees.includes(undefined) && changes === this.changes) {
      this.links = links;
    }
    return links;
  }
}
