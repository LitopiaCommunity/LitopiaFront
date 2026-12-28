import { Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { LiveNumberComponent } from '../live-number/live-number.component';
import { Measure } from '../stat-formats';

export interface StatBar {
  id: string;
  label: string;
  value: number;
  /** The value as it is read: "12,43 km". */
  format: (value: number) => Measure;
  /** Before the label: a Material icon, or a small block of this color. */
  icon?: string;
  blockColor?: string;
}

/** Bars compared to the longest one, notched like the experience bar of the game. */
@Component({
  selector: 'app-stat-bars',
  standalone: true,
  imports: [LiveNumberComponent, MatIconModule],
  templateUrl: './stat-bars.component.html',
  styleUrls: ['./stat-bars.component.scss'],
})
export class StatBarsComponent {
  readonly bars = input.required<StatBar[]>();

  private readonly longest = computed(() =>
    Math.max(...this.bars().map((bar) => bar.value)),
  );

  protected width(bar: StatBar): number {
    return (bar.value / this.longest()) * 100;
  }
}
