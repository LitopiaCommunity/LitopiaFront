import { inject, Injectable, NgZone } from '@angular/core';
import {
  distinctUntilChanged,
  last,
  map,
  Observable,
  of,
  scan,
  startWith,
  switchMap,
  takeWhile,
  timer,
} from 'rxjs';
import { OnlinePlayerDto } from '../apis/litopia-api';
import { OnlinePlayersService, OnlinePlayersState } from './online-players.service';
import { injectRequestBudget } from './request-budget';

/**
 * A player without an account on the site, who has a page while they play.
 * "member": the guest who was shown has just been given an account.
 */
export type GuestState =
  | { status: 'loading' | 'missing' }
  | { status: 'member' }
  | { status: 'guest'; guest: OnlinePlayerDto; isPlaying: boolean };

/** What the list of the players says of a nickname; "unknown" when there is no list to read. */
type Sighting = OnlinePlayerDto | 'loading' | 'unknown' | 'server-off' | 'gone' | 'member';

/** "unsure": shown as missing, but the guest may still be found. */
type Progress = GuestState | { status: 'unsure' };

const LOADING: GuestState = { status: 'loading' };
const MISSING: GuestState = { status: 'missing' };

/** The site can lose the game server for a moment: its players have not left. */
const LONGEST_CUT_MS = 60_000;

/** Finds a guest by nickname among the connected players, then follows their comings and goings. */
@Injectable({ providedIn: 'root' })
export class GuestService {
  private readonly onlinePlayers = inject(OnlinePlayersService);
  private readonly budget = injectRequestBudget();
  private readonly zone = inject(NgZone);

  /** Ends when no such guest is playing at first, or when they become a member. */
  watch(nickname: string): Observable<GuestState> {
    return this.sightings(nickname).pipe(
      scan<Sighting, Progress>(follow, LOADING),
      takeWhile(({ status }) => status !== 'missing' && status !== 'member', true),
      map((progress) => (progress.status === 'unsure' ? MISSING : progress)),
      distinctUntilChanged(),
    );
  }

  private sightings(nickname: string): Observable<Sighting> {
    const sightings$ = this.onlinePlayers
      .watch()
      .pipe(map((players) => lookFor(nickname, players)));
    if (this.budget.isServer) {
      // Nothing more will come: a list still loading at the end is a failure
      return sightings$.pipe(
        last(),
        map((sighting) => (sighting === 'loading' ? 'unknown' : sighting)),
      );
    }
    return sightings$.pipe(
      distinctUntilChanged(isSameSighting),
      switchMap((sighting) =>
        sighting === 'server-off' ? this.waitForServer() : of(sighting),
      ),
    );
  }

  /** Outside Angular: the wait would otherwise keep the application from being stable. */
  private waitForServer(): Observable<Sighting> {
    const wait$ = new Observable<Sighting>((subscriber) =>
      this.zone.runOutsideAngular(() =>
        timer(LONGEST_CUT_MS)
          .pipe(map((): Sighting => 'gone'))
          .subscribe(subscriber),
      ),
    );
    return wait$.pipe(startWith<Sighting>('unknown'));
  }
}

function lookFor(nickname: string, players: OnlinePlayersState): Sighting {
  if (players.status !== 'known') {
    return players.status === 'loading' ? 'loading' : 'unknown';
  }
  if (!players.game.serverOnline) {
    return 'server-off';
  }
  const wanted = nickname.toLowerCase();
  const player = players.game.players.find(
    ({ minecraftNickname }) => minecraftNickname.toLowerCase() === wanted,
  );
  if (!player) {
    return 'gone';
  }
  if (player.guest === undefined) {
    return 'gone'; // The API does not know the guests yet
  }
  return player.guest ? player : 'member';
}

function isSameSighting(before: Sighting, now: Sighting): boolean {
  if (typeof before === 'string' || typeof now === 'string') {
    return before === now;
  }
  return before.minecraftUUID === now.minecraftUUID;
}

/** A guest already shown stays on the page as long as their leaving is not certain. */
function follow(shown: Progress, sighting: Sighting): Progress {
  if (typeof sighting !== 'string') {
    return { status: 'guest', guest: sighting, isPlaying: true };
  }
  if (shown.status === 'guest' && sighting === 'member') {
    return { status: 'member' };
  }
  if (shown.status === 'guest') {
    return sighting === 'gone' ? { ...shown, isPlaying: false } : shown;
  }
  if (sighting === 'loading') {
    return LOADING;
  }
  return sighting === 'unknown' ? { status: 'unsure' } : MISSING;
}
