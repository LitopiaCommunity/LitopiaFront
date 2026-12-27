import {
  Component,
  computed,
  ElementRef,
  input,
  model,
  viewChild,
} from '@angular/core';
import { RevealDirective } from '../../../motion/reveal.directive';
import { capitalized, counted } from '../../french-text';
import { ActiveMonth } from './activity';

/** What a bar stands for, in the words of the chart. */
const UNITS = {
  month: {
    choose: 'Choisir un mois',
    all: 'Toute la saison',
  },
  season: {
    choose: 'Choisir une saison',
    all: 'Toutes les saisons',
  },
};

/** The height of the smallest bar, so that it can be seen, in percents of the highest one. */
const MIN_HEIGHT = 6;

/**
 * The pulse of a season: a bar per month, as high as what the archive tells of it. A click chooses a
 * month: the page then shows its events. The months come from `activityOf`. For what lasted longer, a bar
 * per season instead, from `activityBySeason`, with `unit="season"`.
 */
@Component({
  selector: 'app-activity-chart',
  imports: [RevealDirective],
  templateUrl: './activity-chart.component.html',
  styleUrl: './activity-chart.component.scss',
})
export class ActivityChartComponent {
  readonly months = input.required<readonly ActiveMonth[]>();
  /** The id of the chosen month; null for all of them. */
  readonly month = model<string | null>(null);

  readonly unit = input<keyof typeof UNITS>('month');
  protected readonly words = computed(() => UNITS[this.unit()]);

  readonly bars = computed(() => {
    const months = this.months();
    const highest = Math.max(...months.map(({ events }) => events.length));
    return months.map((month) => ({
      month,
      height: Math.max(MIN_HEIGHT, (month.events.length / highest) * 100),
      label: labelOf(month),
      diamonds: '◆'.repeat(Math.min(3, month.majorCount)),
    }));
  });
  readonly chosen = computed(() =>
    this.bars().find(({ month }) => month.id === this.month()),
  );

  readonly hasMajor = computed(() =>
    this.months().some(({ majorCount }) => majorCount > 0),
  );

  private readonly chart = viewChild.required<ElementRef<HTMLElement>>('chart');

  /** The button goes away: the keyboard goes back to the month, and not to the top of the page. */
  protected showAll() {
    this.chart()
      .nativeElement.querySelector<HTMLElement>('[aria-pressed=true]')
      ?.focus({ preventScroll: true });
    this.month.set(null);
  }

  protected toggle({ id }: ActiveMonth) {
    this.month.set(this.month() === id ? null : id);
  }
}

/** « Juillet 2020 : 41 événements, dont 2 essentiels » */
function labelOf({ label, events, majorCount }: ActiveMonth): string {
  const essential = majorCount && `, dont ${counted(majorCount, 'essentiel')}`;
  return `${capitalized(label)} : ${counted(events.length, 'événement')}${essential || ''}`;
}
