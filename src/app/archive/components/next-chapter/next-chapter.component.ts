import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  ArchivePubliqueService,
  FicheRef,
  PlaceSeason,
  PlayerCard,
} from '../../../apis/archive-api';
import { OnScreen } from '../../../motion/on-screen.service';
import { RevealDirective } from '../../../motion/reveal.directive';
import { fichePath, LIST_PATHS } from '../../fiche-path';
import { enumerate, typeset } from '../../french-text';
import { refDetail } from '../../refs';
import { SEASON_COLORS } from '../../season-colors';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { PlayerHeadComponent } from '../player-head/player-head.component';
import { SeasonPreloadDirective } from '../season-preload.directive';

/** The heads that hold on one line. */
const MAX_HEADS = 9;
const MAX_NAMES = 3;

/**
 * The end of a season, that leads to the next one: its picture, its colour, and those who go on. They
 * are counted when the visitor gets there, from the list of all the players.
 */
@Component({
  selector: 'app-next-chapter',
  imports: [
    ArchiveImageComponent,
    PlayerHeadComponent,
    RevealDirective,
    RouterLink,
    SeasonPreloadDirective,
  ],
  templateUrl: './next-chapter.component.html',
  styleUrl: './next-chapter.component.scss',
})
export class NextChapterComponent {
  readonly previous = input.required<FicheRef | null>();
  readonly next = input.required<FicheRef | null>();
  /** Nothing comes after this season: without it, `next` can also be a season that is not known. */
  readonly isLast = input(false);
  readonly isOpen = input(false);
  /** Those of the season that ends. */
  readonly players = input<readonly FicheRef[]>([]);

  private readonly cards = signal<readonly PlayerCard[]>([]);

  /** Those who were also there in the next season, in the order of `players`. */
  readonly returning = computed(() => {
    const next = this.next();
    const ids = new Set(
      this.cards()
        .filter(({ seasons }) => seasons.some((id) => id === next?.id))
        .map(({ id }) => id),
    );
    return this.players().filter(({ id }) => ids.has(id));
  });
  readonly heads = computed(() => this.returning().slice(0, MAX_HEADS));
  /** « 34 des 95 joueurs reprennent l’aventure, dont Dreidro, mumix_ et Ixil_. » */
  readonly sentence = computed(() => {
    const names = this.returning().map(({ name }) => name);
    const total = this.players().length;
    switch (names.length) {
      case 0:
        return '';
      case 1:
        return `${names[0]} reprend l’aventure.`;
      case total:
        return `Les ${total} joueurs reprennent tous l’aventure.`;
      default:
        return names.length <= MAX_NAMES
          ? `${enumerate(names)} reprennent l’aventure.`
          : `${names.length} des ${total} joueurs reprennent l’aventure, dont ${enumerate(names.slice(0, MAX_NAMES))}.`;
    }
  });

  protected readonly storyPath = LIST_PATHS.chronicles;
  protected readonly refDetail = refDetail;
  protected readonly typeset = typeset;

  constructor() {
    const archive = inject(ArchivePubliqueService);
    const onScreen = inject(OnScreen);
    const destroyRef = inject(DestroyRef);
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    afterNextRender(() => {
      if (!this.next() || this.players().length === 0) {
        return;
      }
      const stop = onScreen.once(element, () =>
        archive
          .getPlayerCards()
          .pipe(takeUntilDestroyed(destroyRef))
          .subscribe({
            next: ({ players }) => this.cards.set(players),
            // The way to the next season is enough
            error: () => undefined,
          }),
      );
      destroyRef.onDestroy(stop);
    });
  }

  protected pathOf({ type, slug }: FicheRef): string {
    return fichePath(type, slug);
  }

  protected colorOf({ id }: FicheRef): string {
    return SEASON_COLORS[id as PlaceSeason];
  }

  protected seasonOf({ id }: FicheRef): PlaceSeason {
    return id as PlaceSeason;
  }
}
