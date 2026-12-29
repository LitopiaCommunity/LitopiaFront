import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  Injector,
  input,
} from '@angular/core';
import { Motion } from './motion.service';
import { UnfoldListDirective } from './unfold-list.directive';

/** The part of the window that a panel can ask for when it opens too low. */
const SEEN_PART = 0.45;

/**
 * For a <details> that only holds its <summary>: what it unfolds is the panel that follows it, that opens and
 * closes as a drawer. What comes after the panel slides, and nothing else moves, so that the visitor
 * does not lose the card that he has just touched. The styles of the two are in _unfold.scss, and they work
 * without JavaScript.
 */
@Directive({
  selector: 'details[appUnfold]',
  host: { '(click)': 'onClick($event)' },
})
export class UnfoldDirective {
  readonly panel = input.required<HTMLElement>({ alias: 'appUnfold' });

  private readonly details =
    inject<ElementRef<HTMLDetailsElement>>(ElementRef).nativeElement;
  private readonly list = inject(UnfoldListDirective, { optional: true });
  private readonly motion = inject(Motion);
  private readonly injector = inject(Injector);
  private animation?: Animation;

  constructor() {
    this.list?.add(this);
    inject(DestroyRef).onDestroy(() => {
      this.list?.remove(this);
      this.animation?.cancel();
    });
  }

  get isOpen(): boolean {
    return this.details.open;
  }

  get place(): DOMRect {
    return this.details.getBoundingClientRect();
  }

  /** The panel gets another content: it goes from its height to the next one. */
  resize(change: () => void) {
    const from = this.height();
    change();
    afterNextRender(
      () => {
        if (this.isOpen) {
          this.slide(from);
          this.bringIntoView();
        }
      },
      { injector: this.injector },
    );
  }

  fold() {
    const from = this.height();
    this.details.open = false;
    this.slide(from);
  }

  protected onClick(event: Event) {
    // The browser would open it at once
    event.preventDefault();
    if (this.isOpen) {
      this.fold();
    } else {
      this.unfold();
    }
  }

  private unfold() {
    this.list?.foldRowOf(this);
    const from = this.height();
    this.details.open = true;
    this.slide(from);
    this.bringIntoView();
  }

  /** In the middle of a slide, where it is. */
  private height(): number {
    return this.panel().getBoundingClientRect().height;
  }

  private slide(from: number) {
    this.animation?.cancel();
    if (!this.motion.isAllowed()) {
      return;
    }
    // Its button is in the window: what is further than a window below is not seen
    const [start, end] = [from, this.height()].map((height) =>
      Math.min(height, window.innerHeight),
    );
    const way = Math.abs(end - start) / window.innerHeight;
    const short = this.motion.value('--motion-base');
    const long = this.motion.value('--motion-slow');
    // Closed, it is still there until the end. The sides are left to the shadows
    const drawer = { display: 'block', clipPath: 'inset(0 -12px)' };
    this.animation = this.panel().animate(
      [
        { ...drawer, height: `${start}px` },
        { ...drawer, height: `${end}px` },
      ],
      {
        duration: short + (long - short) * way,
        easing: this.motion.easing('--motion-slide'),
      },
    );
  }

  /** At the bottom of the window, a panel would open without a sign. */
  private bringIntoView() {
    const wanted = Math.min(
      this.panel().scrollHeight,
      window.innerHeight * SEEN_PART,
    );
    const missing = this.place.bottom + wanted - window.innerHeight;
    if (missing > 0) {
      window.scrollBy({
        top: missing,
        behavior: this.motion.isAllowed() ? 'smooth' : 'instant',
      });
    }
  }
}
