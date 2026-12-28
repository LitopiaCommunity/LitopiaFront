import { HttpClient } from '@angular/common/http';
import {
  afterNextRender,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, timeout } from 'rxjs';
import { ArchivePubliqueService } from '../../../apis/archive-api';
import { counted } from '../../../archive/french-text';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { ElytraGame } from '../../../elytra/elytra-game.service';
import { RankedPlayer, rankedPlayers, readStandings } from './standings';

const SHOWN_PLAYERS = 5;
const MAX_WAIT_MS = 8000;

const MEDALS = [
  { icon: 'gold', name: 'or' },
  { icon: 'silver', name: 'argent' },
  { icon: 'bronze', name: 'bronze' },
];

/**
 * The first players of the game, read from its server in the browser: they change all the time, and the page
 * is kept. Nothing as long as the site does not know this server, when it does not answer, or before the
 * first flight.
 */
@Component({
  selector: 'app-leaderboard',
  imports: [PlayerHeadComponent, RouterLink],
  templateUrl: './leaderboard.component.html',
  styleUrl: './leaderboard.component.scss',
})
export class LeaderboardComponent {
  private readonly http = inject(HttpClient);
  private readonly archive = inject(ArchivePubliqueService);
  private readonly destroyRef = inject(DestroyRef);

  readonly players = signal<readonly RankedPlayer[]>([]);

  protected readonly medals = MEDALS;
  protected readonly counted = counted;

  constructor() {
    const { standings } = inject(ElytraGame);
    if (standings) {
      afterNextRender(() => this.load(standings));
    }
  }

  private load(address: string) {
    this.http
      .get<unknown>(address)
      .pipe(
        timeout(MAX_WAIT_MS),
        map((answer) => readStandings(answer, SHOWN_PLAYERS)),
        switchMap((standings) =>
          standings.length > 0
            ? this.archive.getPlayerCards().pipe(
                // The names are enough
                catchError(() => of({ players: [] })),
                map(({ players }) => rankedPlayers(standings, players)),
              )
            : of([]),
        ),
        catchError(() => of([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((players) => this.players.set(players));
  }
}
