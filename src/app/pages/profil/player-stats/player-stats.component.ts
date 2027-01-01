import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  NgZone,
  untracked,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import {
  PlayerStatsDto,
  PlayerVitalsDto,
  StatsSummaryDto,
} from '../../../apis/litopia-api';
import { PlayerStatsState } from '../../../game-server/player-stats.service';
import { LiveNumberComponent } from './live-number/live-number.component';
import { describeBlock, describeTravel, describeWorld } from './minecraft-names';
import { PlayerVitalsComponent } from './player-vitals/player-vitals.component';
import { StatBar, StatBarsComponent } from './stat-bars/stat-bars.component';
import {
  formatCount,
  formatDistance,
  measureCount,
  measureDistance,
  measurePlayTime,
  TICKS_PER_HOUR,
} from './stat-formats';

/** What the profile page knows about the statistics of its member. */
export type MemberStatsState = PlayerStatsState | { status: 'no-account' };

interface SmallNumber {
  icon: string;
  label: string;
  value: number;
}

const LONGEST_LIST = 8;
/** The play time comes at least once a minute: without news, its clock stops. */
const LONGEST_CLOCK_RUN_MS = 90_000;
const TICKS_PER_MS = 20 / 1000;

@Component({
  selector: 'app-player-stats',
  standalone: true,
  imports: [
    DatePipe,
    LiveNumberComponent,
    MatIconModule,
    PlayerVitalsComponent,
    StatBarsComponent,
  ],
  templateUrl: './player-stats.component.html',
  styleUrls: ['./player-stats.component.scss'],
})
export class PlayerStatsComponent {
  readonly state = input.required<MemberStatsState>();

  private readonly zone = inject(NgZone);

  readonly stats = computed<PlayerStatsDto | null>(() => {
    const state = this.state();
    return state.status === 'known' ? state.stats : null;
  });
  readonly season = computed(() => describeWorld(this.stats()?.world ?? ''));
  readonly isRunning = computed(() => {
    const state = this.state();
    return state.status === 'known' && state.live && state.stats.online;
  });

  /** Health and armor only mean something while the player is in the game. */
  readonly vitals = computed<PlayerVitalsDto | null>(() => {
    const stats = this.stats();
    return stats?.online ? (stats.vitals ?? null) : null;
  });

  /** The totals only compare for the same player in the same world. */
  private readonly followed = computed(() => {
    const stats = this.stats();
    return stats ? `${stats.minecraftUUID} ${stats.world}` : null;
  });

  private readonly playTimeTicks = computed(
    () => this.stats()?.summary.playTimeTicks ?? 0,
  );
  /** Moved forward by the clock of the page between two values; never goes back. */
  private readonly shownTicks = linkedSignal<
    { followed: string | null; ticks: number },
    number
  >({
    source: () => ({ followed: this.followed(), ticks: this.playTimeTicks() }),
    computation: ({ followed, ticks }, previous) =>
      followed === previous?.source.followed
        ? Math.max(ticks, previous.value)
        : ticks,
  });
  readonly playTime = computed(() =>
    measurePlayTime(this.shownTicks(), this.stats()?.online ?? false),
  );

  /** The numbers when the visitor started to follow this player. */
  private readonly start = linkedSignal<string | null, StatsSummaryDto | null>({
    source: this.followed,
    computation: () => untracked(this.stats)?.summary ?? null,
  });

  readonly distanceNote = computed(() =>
    this.note((summary) => summary.distanceCm, formatDistance),
  );
  readonly blocksNote = computed(() =>
    this.note((summary) => summary.blocksMined, formatCount),
  );

  readonly smallNumbers = computed<SmallNumber[]>(() => {
    const summary = this.stats()?.summary;
    if (!summary) {
      return [];
    }
    return [
      { icon: 'heart_broken', label: 'Morts', value: summary.deaths },
      { icon: 'pest_control', label: 'Créatures tuées', value: summary.mobKills },
      { icon: 'sports_kabaddi', label: 'Joueurs tués', value: summary.playerKills },
      { icon: 'keyboard_double_arrow_up', label: 'Sauts', value: summary.jumps },
    ];
  });

  readonly travels = computed<StatBar[]>(() => {
    const custom = this.stats()?.stats['minecraft:custom'] ?? {};
    const distances = Object.entries(custom).filter(([id]) =>
      id.endsWith('_one_cm'),
    );
    return longestFirst(distances).map(([id, distanceCm]) => {
      const { name, icon } = describeTravel(id);
      const format = measureDistance;
      return { id, label: name, icon, value: distanceCm, format };
    });
  });

  /** Stays the same object while no block is mined: the list is then not sorted again. */
  private readonly mined = computed(
    () => this.stats()?.stats['minecraft:mined'],
  );
  private readonly minedBlocks = computed(() =>
    Object.entries(this.mined() ?? {}),
  );
  readonly blockKinds = computed(() => this.minedBlocks().length);
  readonly blocks = computed<StatBar[]>(() =>
    longestFirst(this.minedBlocks()).map(([id, count]) => {
      const { name, color } = describeBlock(id);
      return {
        id,
        label: name,
        blockColor: color,
        value: count,
        format: measureCount,
      };
    }),
  );

  protected readonly formatCount = formatCount;
  protected readonly measureCount = measureCount;
  protected readonly measureDistance = measureDistance;

  constructor() {
    effect((onCleanup) => {
      const ticks = this.playTimeTicks();
      if (this.isRunning()) {
        onCleanup(this.runClock(ticks));
      }
    });
  }

  private runClock(ticks: number): () => void {
    const startedAt = performance.now();
    const tick = () => {
      const elapsed = performance.now() - startedAt;
      const counted = Math.min(elapsed, LONGEST_CLOCK_RUN_MS);
      const reached = ticks + counted * TICKS_PER_MS;
      this.shownTicks.update((shown) => Math.max(shown, reached));
    };
    const timer = this.zone.runOutsideAngular(() => setInterval(tick, 1000));
    return () => clearInterval(timer);
  }

  /** Under a big number: what was added while watching, else the average per hour. */
  private note(
    read: (summary: StatsSummaryDto) => number,
    format: (value: number) => string,
  ): string {
    const summary = this.stats()?.summary;
    if (!summary) {
      return '';
    }
    const start = this.start();
    const added = start ? read(summary) - read(start) : 0;
    if (added > 0) {
      return `+ ${format(added)} depuis l’ouverture de la page`;
    }
    const hours = summary.playTimeTicks / TICKS_PER_HOUR;
    return hours >= 1 ? `${format(read(summary) / hours)} par heure de jeu` : '';
  }
}

function longestFirst(entries: [string, number][]): [string, number][] {
  return entries
    .filter(([, value]) => value > 0)
    .sort(([, a], [, b]) => b - a)
    .slice(0, LONGEST_LIST);
}
