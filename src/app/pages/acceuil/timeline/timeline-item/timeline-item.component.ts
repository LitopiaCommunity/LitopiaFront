import {
  Component,
  ViewEncapsulation,
  computed,
  input,
  signal,
} from '@angular/core';
import { fichePath } from '../../../../archive/fiche-path';
import { rightFadeInAnimation } from '../../../../animations/right-fade-in.animation';
import { leftFadeInAnimation } from '../../../../animations/left-fade-in.animation';

@Component({
  selector: 'app-timeline-item',
  standalone: false,
  templateUrl: './timeline-item.component.html',
  styleUrls: [
    './timeline-item.component.scss',
    './timeline-item.component.theme.scss',
  ],
  encapsulation: ViewEncapsulation.None,
  animations: [rightFadeInAnimation, leftFadeInAnimation],
})
export class TimelineItemComponent {
  readonly season = input.required<string>();
  readonly path = computed(() => fichePath('season', this.season()));
  readonly title = input.required<string>();
  readonly displayDate = input.required<string>();
  readonly datetime = input.required<string>();
  readonly description = input.required<string>();
  readonly image = input.required<string>();
  readonly align = input.required<'left' | 'right'>();
  private readonly appeared = signal(false);

  setAppear() {
    this.appeared.set(true);
  }

  isAppearLeft() {
    return this.align() === 'left' && this.appeared();
  }

  isAppearRight() {
    return this.align() === 'right' && this.appeared();
  }
}
