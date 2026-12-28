import { inject, Injectable } from '@angular/core';
import { catchError, combineLatest, map, Observable, of, startWith } from 'rxjs';
import { GameServerService, OnlinePlayersDto } from '../apis/litopia-api';
import { LiveState, LiveStreamService } from './live-stream.service';
import { injectRequestBudget } from './request-budget';

export type OnlinePlayersState =
  | { status: 'loading' | 'error' }
  | { status: 'known'; game: OnlinePlayersDto; live: boolean };

/** Who is playing right now: a first answer from the API, then the live stream. */
@Injectable({ providedIn: 'root' })
export class OnlinePlayersService {
  private readonly api = inject(GameServerService);
  private readonly streams = inject(LiveStreamService);
  private readonly budget = injectRequestBudget();

  watch(): Observable<OnlinePlayersState> {
    const live$ = this.streams.watch<OnlinePlayersDto>(
      '/api/game-server/players/stream',
      'players',
    );
    return combineLatest([this.read(), live$]).pipe(
      map(([answer, live]) => this.merge(answer, live)),
    );
  }

  private read(): Observable<OnlinePlayersState> {
    return this.api.gameServerControllerGetOnlinePlayers().pipe(
      this.budget.limit(),
      map((game): OnlinePlayersState => ({ status: 'known', game, live: false })),
      // The browser will ask again: the server does not announce a failure
      catchError(() =>
        of<OnlinePlayersState>({
          status: this.budget.isServer ? 'loading' : 'error',
        }),
      ),
      startWith<OnlinePlayersState>({ status: 'loading' }),
    );
  }

  /**
   * The stream always wins: the first answer may come from the page rendered by the server.
   * After a long cut, neither says who is playing now.
   */
  private merge(
    answer: OnlinePlayersState,
    live: LiveState<OnlinePlayersDto>,
  ): OnlinePlayersState {
    if (live.outdated) {
      return { status: live.status === 'interrupted' ? 'error' : 'loading' };
    }
    if (!live.value) {
      return answer;
    }
    return { status: 'known', game: live.value, live: live.status === 'live' };
  }
}
