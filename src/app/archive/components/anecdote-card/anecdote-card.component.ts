import {
  Component,
  computed,
  ElementRef,
  input,
  inject,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { Motion } from '../../../motion/motion.service';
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

/**
 * « Le saviez-vous ? »: a small story, and a die that turns the card over to tell another one. None comes
 * back before all the others have been told. The stories come from `anecdotesOf`.
 */
@Component({
  selector: 'app-anecdote-card',
  imports: [ArchiveImageComponent, MatIconModule, RouterLink],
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

  private readonly motion = inject(Motion);
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  private readonly die = viewChild.required('die', { read: ElementRef });
  private isTurning = false;

  protected async next() {
    if (this.isTurning) {
      return;
    }
    if (!this.motion.isAllowed()) {
      this.draw();
      return;
    }
    this.isTurning = true;
    const duration = this.motion.value('--motion-base') / 2;
    const easing = this.motion.easing('--motion-ease');
    this.die().nativeElement.animate(
      [{ transform: 'none' }, { transform: 'rotate(360deg)' }],
      { duration: duration * 2, easing },
    );
    const turn = (from: string, to: string) =>
      this.card().nativeElement.animate(
        [
          { transform: `perspective(900px) rotateX(${from})` },
          { transform: `perspective(900px) rotateX(${to})` },
        ],
        { duration, easing },
      ).finished;
    try {
      await turn('0deg', '-90deg');
      this.draw();
      await turn('90deg', '0deg');
    } catch {
      // The page went away while the card was turning
    } finally {
      this.isTurning = false;
    }
  }

  private draw() {
    if (this.left().length === 0) {
      this.left.set(
        shuffled(this.anecdotes()).filter((one) => one !== this.shown()),
      );
    }
    const next = this.left().at(-1);
    if (next) {
      this.left.update((left) => left.slice(0, -1));
      this.shown.set(next);
    }
  }
}
