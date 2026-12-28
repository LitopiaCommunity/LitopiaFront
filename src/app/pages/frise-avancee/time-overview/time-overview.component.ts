import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { MONTHS } from '../../../archive/dates';
import { Band } from '../time-stage/time-bands';
import { DatedEvent } from '../timeline-layout';
import { dateOf, Day, monthsOf, Period } from '../time-view';

/** Which part of the window of the overview the hand holds. */
type Grip = 'start' | 'end' | 'all';

/** Around an edge of the window, in pixels. */
const EDGE = 14;
/** In days: the window cannot be closed. */
const MIN_DAYS = 6;
/** The height of a bar, in blocks. */
const MAX_BLOCKS = 10;
/** Part of the window, for each arrow key. */
const STEP = 0.25;

/**
 * All the story in one line, under the time: a hill of blocks per month, as high as it has events. The
 * window is what the time shows; it slides, and its edges stretch it.
 */
@Component({
  selector: 'app-time-overview',
  templateUrl: './time-overview.component.html',
  styleUrl: './time-overview.component.scss',
  host: {
    '(pointerdown)': 'hold($event)',
    '(pointermove)': 'follow($event)',
    '(pointerup)': 'letGo()',
    '(pointercancel)': 'letGo()',
  },
})
export class TimeOverviewComponent {
  readonly whole = input.required<Period>();
  readonly shown = input.required<Period>();
  readonly events = input.required<readonly DatedEvent[]>();
  readonly bands = input.required<readonly Band[]>();

  /** Under the hand: at once. */
  readonly moved = output<Period>();
  /** A click beside the window: it goes there. */
  readonly called = output<Period>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private held: { grip: Grip; at: Day; period: Period } | null = null;

  protected readonly hills = computed(() => {
    const whole = this.whole();
    const months = monthsOf(whole);
    const counts = months.map(() => 0);
    for (const { day } of this.events()) {
      const next = months.findIndex((month) => month > day);
      counts[(next < 0 ? months.length : next) - 1]++;
    }
    const most = Math.max(1, ...counts);
    return months.map((month, index) => ({
      month,
      // Softened, so that a month with a single event is still a hill
      blocks:
        counts[index] > 0
          ? Math.max(
              1,
              Math.round(MAX_BLOCKS * Math.sqrt(counts[index] / most)),
            )
          : 0,
      color:
        this.bands()
          .filter(({ from }) => from <= month + 15)
          .at(-1)?.color ?? null,
      left: this.part(month),
      width: 100 / months.length,
    }));
  });
  protected readonly window = computed(() => {
    const { from, to } = this.shown();
    const left = this.part(from);
    return { left, width: Math.max(0.4, this.part(to) - left) };
  });
  /** « de mars 2020 à juin 2021 » */
  protected readonly spoken = computed(() => {
    const { from, to } = this.shown();
    return `De ${monthOf(from)} à ${monthOf(to)}`;
  });

  protected hold(event: PointerEvent) {
    if (event.button !== 0) {
      return;
    }
    const at = this.dayAt(event.clientX);
    const { from, to } = this.shown();
    const reach = EDGE / this.pixelsPerDay();
    const isInside = at >= from - reach && at <= to + reach;
    if (!isInside) {
      const half = (to - from) / 2;
      this.called.emit({ from: at - half, to: at + half });
      return;
    }
    // A narrow window is rather slid than stretched
    const isWide = to - from > reach * 3;
    const grip =
      isWide && at - from < reach
        ? 'start'
        : isWide && to - at < reach
          ? 'end'
          : 'all';
    this.held = { grip, at, period: { from, to } };
    this.element.setPointerCapture(event.pointerId);
  }

  protected follow(event: PointerEvent) {
    if (!this.held) {
      return;
    }
    const { grip, at, period } = this.held;
    const shift = this.dayAt(event.clientX) - at;
    this.moved.emit(this.stretched(period, grip, shift));
  }

  protected letGo() {
    this.held = null;
  }

  protected onKey(event: KeyboardEvent) {
    const direction = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!direction) {
      return;
    }
    event.preventDefault();
    // The keys of the page would jump to another moment
    event.stopPropagation();
    const { from, to } = this.shown();
    const shift = direction * STEP * (to - from);
    this.called.emit({ from: from + shift, to: to + shift });
  }

  private stretched({ from, to }: Period, grip: Grip, shift: number): Period {
    const whole = this.whole();
    switch (grip) {
      case 'start':
        return {
          from: Math.max(whole.from, Math.min(from + shift, to - MIN_DAYS)),
          to,
        };
      case 'end':
        return {
          from,
          to: Math.min(whole.to, Math.max(to + shift, from + MIN_DAYS)),
        };
      case 'all': {
        // It keeps its width against the ends
        const kept = Math.max(
          whole.from - from,
          Math.min(whole.to - to, shift),
        );
        return { from: from + kept, to: to + kept };
      }
    }
  }

  private part(day: Day): number {
    const { from, to } = this.whole();
    return (100 * (Math.max(from, Math.min(to, day)) - from)) / (to - from);
  }

  private pixelsPerDay(): number {
    const { from, to } = this.whole();
    return Math.max(1, this.element.clientWidth) / (to - from);
  }

  private dayAt(clientX: number): Day {
    const { left } = this.element.getBoundingClientRect();
    return this.whole().from + (clientX - left) / this.pixelsPerDay();
  }
}

function monthOf(day: Day): string {
  const [year, month] = dateOf(day).split('-');
  return `${MONTHS[Number(month) - 1]} ${year}`;
}
