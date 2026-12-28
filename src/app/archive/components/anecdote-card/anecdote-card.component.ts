import {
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

/** From the first picture to the last one of the page that turns. */
const TURN = { duration: 320, easing: 'steps(8)' };

interface LeftPage {
  story: EventCard;
  page: number;
}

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

  /** How many the visitor has turned. */
  private readonly told = linkedSignal({
    source: this.anecdotes,
    computation: () => 0,
  });
  /** The picture of the story, and its place among all of them, from 1. */
  private readonly current = computed(() => ({
    story: this.shown(),
    page: (this.told() % this.anecdotes().length) + 1,
  }));
  /** The left page stays as it was until the page that turns covers it. */
  private readonly before = signal<LeftPage | null>(null);
  readonly leftPage = computed<LeftPage>(() => this.before() ?? this.current());

  readonly path = computed(() => fichePath('event', this.shown().slug));

  protected readonly ficheDate = ficheDate;
  protected readonly typeset = typeset;

  private readonly archiveFile = injectArchiveFile();
  private readonly motion = inject(Motion);
  private readonly book = viewChild.required<ElementRef<HTMLElement>>('book');
  private readonly leaf = viewChild.required<ElementRef<HTMLElement>>('leaf');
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
    try {
      await this.turnPage();
    } catch {
      // The visitor left while the page was turning
    } finally {
      this.leaf().nativeElement.replaceChildren();
      this.before.set(null);
      this.isTurning = false;
    }
  }

  /** The new story is under the page that turns, that takes the old one away. */
  private async turnPage() {
    const leaf = this.leaf().nativeElement;
    const pages = [...this.book().nativeElement.children];
    leaf.replaceChildren(
      ...pages
        .filter((page) => page !== leaf)
        .map((page) => page.cloneNode(true)),
    );
    const end = getComputedStyle(leaf).getPropertyValue('--turn-end').trim();
    // On a phone, there is no left page
    this.before.set(end === '-180deg' ? this.current() : null);
    this.draw();
    const { thumb } = this.shown();
    if (thumb) {
      new Image().src = this.archiveFile(thumb);
    }
    const turned = (angle: string) => ({
      visibility: 'visible',
      transform: `perspective(1400px) rotateY(${angle})`,
    });
    await leaf.animate([turned('0deg'), turned(end)], TURN).finished;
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
      this.told.update((told) => told + 1);
    }
  }
}
