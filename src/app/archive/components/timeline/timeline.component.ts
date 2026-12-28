import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  NgZone,
  output,
  signal,
  viewChildren,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { Motion } from '../../../motion/motion.service';
import { RevealDirective } from '../../../motion/reveal.directive';
import { ficheDate, machineDate } from '../../dates';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { eventRef } from '../../refs';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { FichePreviewDirective } from '../fiche-preview/fiche-preview.directive';
import { LanternComponent } from './lantern/lantern.component';
import { watchPassed } from './passed-events';
import { timelineGroups, TimelineUnit } from './timeline-groups';

/** The last priority that has a summary on its card; the others only have it in their preview. */
const LAST_TOLD = 2;

/**
 * Events on both sides of a line, that a lantern lights as the visitor goes down: the line fills, the
 * milestones light up, the pictures find their colours. Without JavaScript or with reduced motion,
 * everything is lit. The colour comes from --season-color.
 */
@Component({
  selector: 'app-timeline',
  imports: [
    ArchiveImageComponent,
    FichePreviewDirective,
    LanternComponent,
    RevealDirective,
    RouterLink,
  ],
  templateUrl: './timeline.component.html',
  styleUrl: './timeline.component.scss',
  host: { '[class.asleep]': 'isAsleep()' },
})
export class TimelineComponent {
  /** In the order to show them. */
  readonly events = input.required<readonly EventCard[]>();
  readonly unit = input<TimelineUnit>('year');
  /** The last event that the lantern has lit; null above the first one. */
  readonly reached = output<EventCard | null>();

  readonly groups = computed(() => timelineGroups(this.events(), this.unit()));

  /** What the lantern has not passed yet sleeps: only once a browser can light it again. */
  protected readonly isAsleep = signal(false);

  private readonly items = viewChildren<ElementRef<HTMLElement>>('item');
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    const motion = inject(Motion);
    const zone = inject(NgZone);

    afterRenderEffect((onCleanup) => {
      const items = this.items().map(({ nativeElement }) => nativeElement);
      if (typeof IntersectionObserver === 'undefined') {
        return;
      }
      onCleanup(zone.runOutsideAngular(() => this.light(items)));
      this.isAsleep.set(motion.isAllowed());
    });
  }

  /**
   * After events have joined the others: leads to the first one that the visitor did not know, wherever it
   * is on the line. The button that asked for them is gone, and the focus with it.
   */
  goToFirstNew(known: ReadonlySet<string>) {
    const index = this.events().findIndex(({ id }) => !known.has(id));
    const item = this.items()[index]?.nativeElement;
    item?.querySelector('a')?.focus({ preventScroll: true });
    item?.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  /** On the elements themselves: a season has 200 of them, that Angular would check at each step. */
  private light(items: HTMLElement[]): () => void {
    const passed = new Set<Element>();
    let last: number | undefined;
    return watchPassed([this.element, ...items], (changes) => {
      for (const { element, isPassed } of changes) {
        element.classList.toggle('lit', isPassed);
        if (isPassed) {
          passed.add(element);
        } else {
          passed.delete(element);
        }
      }
      const index = items.map((item) => passed.has(item)).lastIndexOf(true);
      if (index !== last) {
        last = index;
        this.reached.emit(this.events()[index] ?? null);
      }
    });
  }

  protected isTold({ level }: EventCard): boolean {
    return level <= LAST_TOLD;
  }

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }

  protected readonly eventRef = eventRef;
  protected readonly ficheDate = ficheDate;
  protected readonly machineDate = machineDate;
  protected readonly typeset = typeset;
}
