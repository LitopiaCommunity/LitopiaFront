import {
  ChangeDetectorRef,
  Component,
  computed,
  ElementRef,
  input,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { Motion } from '../../../motion/motion.service';
import { injectArchiveFile } from '../../archive-file';
import { ficheDate } from '../../dates';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import {
  anecdoteLabel,
  anecdoteOfTheDay,
  shuffled,
  todayInFrance,
} from './anecdotes';
import { STRIPS, turnPage } from './page-turn';

/** In milliseconds: the page does not wait longer for the next picture. */
const LONGEST_WAIT = 250;

/** The wind of the page: the drawings of the bookmark one after the other, by their ranks among five. */
const RIBBON_SWAY = [0, 1, 2, 2, 1, 0, 3, 4, 3, 0, 1, 0, 0].map((rank) => ({
  backgroundPositionX: `${rank * 25}%`,
  easing: 'steps(1)',
}));
/** In pixels, if the styles do not say it. */
const USUAL_DOT = 3;

/**
 * « Le saviez-vous ? »: a small story in an open book, and the page that turns to tell another one. None
 * comes back before all the others have been told. The stories come from `anecdotesOf`.
 */
@Component({
  selector: 'app-anecdote-card',
  imports: [ArchiveImageComponent, RouterLink],
  templateUrl: './anecdote-card.component.html',
  styleUrl: './anecdote-card.component.scss',
})
export class AnecdoteCardComponent {
  readonly anecdotes = input.required<readonly EventCard[]>();
  /** The picture that opens the page: the first story has another one. */
  readonly seenThumb = input<string | null>();
  readonly today = input(todayInFrance());

  /** The server and the browser must begin with the same one: chance only comes with the first click. */
  readonly shown = linkedSignal(() =>
    anecdoteOfTheDay(this.anecdotes(), this.today(), this.seenThumb()),
  );
  readonly label = computed(() => anecdoteLabel(this.shown(), this.today()));
  /** What is still to tell, the next one last. */
  private readonly left = linkedSignal<readonly EventCard[], EventCard[]>({
    source: this.anecdotes,
    computation: () => [],
  });

  readonly path = computed(() => fichePath('event', this.shown().slug));

  protected readonly ficheDate = ficheDate;
  protected readonly typeset = typeset;

  private readonly archiveFile = injectArchiveFile();
  private readonly motion = inject(Motion);
  private readonly changes = inject(ChangeDetectorRef);
  private readonly book = viewChild.required<ElementRef<HTMLElement>>('book');
  private readonly stage = viewChild<ElementRef<HTMLElement>>('stage');
  protected readonly strips = Array.from({ length: STRIPS }, (_, i) => i);
  protected readonly isTurning = signal(false);
  private isBusy = false;
  /** The visitor asked for another one while the page was turning. */
  private isHurried = false;

  /** The picture of the next story: it has to be there when the page turns. */
  protected prepare(): Promise<unknown> {
    const thumb = this.upcoming()?.thumb;
    if (!thumb || !this.motion.isAllowed()) {
      return Promise.resolve();
    }
    const image = new Image();
    image.src = this.archiveFile(thumb);
    // Without it, its frame takes its place
    return image.decode().catch(() => undefined);
  }

  protected async next() {
    this.isHurried = this.isBusy;
    if (this.isBusy) {
      return;
    }
    if (!this.motion.isAllowed()) {
      this.draw();
      return;
    }
    this.isBusy = true;
    try {
      do {
        this.isHurried = false;
        await Promise.race([this.prepare(), wait(LONGEST_WAIT)]);
        await this.turn();
      } while (this.isHurried);
    } catch {
      // The visitor left while the page was turning
    } finally {
      this.isBusy = false;
      this.isTurning.set(false);
    }
  }

  /** The new story is under the page that turns, and its picture on the back of it. */
  private async turn() {
    const book = this.book().nativeElement;
    const before = book.cloneNode(true) as HTMLElement;
    // A copy is never under the mouse: its corner would fall back
    const isHeld = !!book.querySelector('button:is(:hover, :focus-visible)');
    before.classList.toggle('held', isHeld);
    this.draw();
    this.isTurning.set(true);
    this.changes.detectChanges();
    const stage = this.stage()?.nativeElement;
    if (stage) {
      book.animate(RIBBON_SWAY, { duration: 900, pseudoElement: '::after' });
      const styles = getComputedStyle(stage);
      await turnPage({
        stage,
        before,
        after: book,
        isSingle: styles.getPropertyValue('--single').trim() === '1',
        dot: parseFloat(styles.getPropertyValue('--dot')) || USUAL_DOT,
      });
    }
    this.isTurning.set(false);
    this.changes.detectChanges();
  }

  /** The next story to tell. */
  private upcoming(): EventCard | undefined {
    if (this.left().length === 0) {
      this.left.set(
        // The last ones come first: those without a picture wait for the end
        shuffled(this.anecdotes())
          .filter((one) => one !== this.shown())
          .sort((a, b) => Number(!!a.thumb) - Number(!!b.thumb)),
      );
    }
    return this.left().at(-1);
  }

  private draw() {
    const next = this.upcoming();
    if (next) {
      this.left.update((left) => left.slice(0, -1));
      this.shown.set(next);
    }
  }
}

function wait(duration: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, duration));
}
