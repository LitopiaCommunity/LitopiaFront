import { HttpContext, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable, NgZone } from '@angular/core';
import {
  catchError,
  combineLatest,
  connect,
  delay,
  distinctUntilChanged,
  EMPTY,
  expand,
  filter,
  map,
  merge,
  Observable,
  of,
  scan,
  startWith,
  switchMap,
  tap,
  timer,
} from 'rxjs';
import {
  LivePlayerStatsDto,
  MinecraftUsersService,
  PlayerStatsDto,
} from '../apis/litopia-api';
import { FRESH_REQUEST } from '../pages/profil/fresh-request';
import { LiveState, LiveStreamService } from './live-stream.service';
import { injectRequestBudget } from './request-budget';

export type PlayerStatsState =
  | { status: 'loading' | 'none' | 'error' }
  | { status: 'known'; stats: PlayerStatsDto; live: boolean };

/** The full statistics are saved just after the player joins or leaves. */
const SAVE_DELAY_MS = 2_000;
/** Between two readings while the API is in error. */
const RETRY_DELAY_MS = 30_000;

/** The statistics of a player: the full record from the API, kept up to date by the live stream. */
@Injectable({ providedIn: 'root' })
export class PlayerStatsService {
  private readonly api = inject(MinecraftUsersService);
  private readonly streams = inject(LiveStreamService);
  private readonly budget = injectRequestBudget();
  private readonly zone = inject(NgZone);

  watch(uuid: string): Observable<PlayerStatsState> {
    const path = `/api/minecraft-users/${encodeURIComponent(uuid)}/stats/stream`;
    return this.streams.watch<LivePlayerStatsDto>(path, 'stats').pipe(
      connect((live$) =>
        combineLatest([this.readRecords(uuid, live$), live$]).pipe(
          map(([record, live]) => this.merge(record, live)),
        ),
      ),
    );
  }

  /** The record, read again each time the player joins or leaves the game. */
  private readRecords(
    uuid: string,
    live$: Observable<LiveState<LivePlayerStatsDto>>,
  ): Observable<PlayerStatsState> {
    let onlineWhenRead: boolean | undefined;
    const remember = (record: PlayerStatsState) => {
      onlineWhenRead =
        record.status === 'known' ? record.stats.online : undefined;
    };
    const outdated$ = live$.pipe(
      map((live) => live.value?.online),
      filter((online) => online !== undefined),
      distinctUntilChanged(),
      delay(SAVE_DELAY_MS),
      filter((online) => online !== onlineWhenRead),
    );
    const firstReading$ = of(this.read(uuid));
    const nextReadings$ = outdated$.pipe(map(() => this.readAgain(uuid)));
    return merge(firstReading$, nextReadings$).pipe(
      switchMap((reading) => this.untilAnswered(uuid, reading)),
      // A failed reading does not erase what the page already shows
      scan((shown, record) =>
        shown.status === 'known' && record.status !== 'known' ? shown : record,
      ),
      tap(remember),
      startWith<PlayerStatsState>({ status: 'loading' }),
    );
  }

  /** Gives the error, then reads again until the API answers. */
  private untilAnswered(
    uuid: string,
    reading: Observable<PlayerStatsState>,
  ): Observable<PlayerStatsState> {
    return reading.pipe(
      expand((record) =>
        record.status === 'error'
          ? this.waitForRetry().pipe(switchMap(() => this.readAgain(uuid)))
          : EMPTY,
      ),
    );
  }

  /** Outside Angular: the wait would otherwise keep the application from being stable. */
  private waitForRetry(): Observable<unknown> {
    return new Observable((subscriber) =>
      this.zone.runOutsideAngular(() =>
        timer(RETRY_DELAY_MS).subscribe(subscriber),
      ),
    );
  }

  private readAgain(uuid: string): Observable<PlayerStatsState> {
    return this.read(uuid, new HttpContext().set(FRESH_REQUEST, true));
  }

  private read(
    uuid: string,
    context?: HttpContext,
  ): Observable<PlayerStatsState> {
    return this.api
      .playerStatsControllerGetPlayerStats(uuid, undefined, 'body', false, {
        context,
      })
      .pipe(
        this.budget.limit(),
        map((stats): PlayerStatsState => ({ status: 'known', stats, live: false })),
        catchError((error: unknown) => of(this.failure(error))),
      );
  }

  private failure(error: unknown): PlayerStatsState {
    if (error instanceof HttpErrorResponse && error.status === 404) {
      return { status: 'none' };
    }
    // The browser will ask again: the server does not announce a failure
    return { status: this.budget.isServer ? 'loading' : 'error' };
  }

  /**
   * The stream always wins: the record may come from the page rendered by the server.
   * After a long cut, the player is no longer said to be in the game.
   */
  private merge(
    record: PlayerStatsState,
    live: LiveState<LivePlayerStatsDto>,
  ): PlayerStatsState {
    if (record.status !== 'known') {
      return record;
    }
    if (!live.value) {
      const online = record.stats.online && !live.outdated;
      return { ...record, stats: { ...record.stats, online } };
    }
    const { at, distanceCm, blocksMined, playTimeTicks } = live.value;
    const online = live.value.online && !live.outdated;
    const summary = {
      ...record.stats.summary,
      distanceCm,
      blocksMined,
      playTimeTicks,
    };
    const updatedAt = live.value.online ? at : record.stats.updatedAt;
    return {
      status: 'known',
      stats: { ...record.stats, online, updatedAt, summary },
      live: live.status === 'live',
    };
  }
}
