import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TimePosition, TimeStop } from './stops';

/**
 * The ten years at a glance, always in sight: the seasons, their great moments, and where the visitor is.
 * It stands beside the page; on a small screen it is a band above it. Each season leads to its own part.
 */
@Component({
  selector: 'app-time-map',
  imports: [RouterLink],
  templateUrl: './time-map.component.html',
  styleUrl: './time-map.component.scss',
})
export class TimeMapComponent {
  readonly stops = input.required<readonly TimeStop[]>();
  /** Null before the first season. */
  readonly position = input<TimePosition | null>(null);

  protected readonly index = computed(() =>
    this.stops().findIndex(({ id }) => id === this.position()?.id),
  );
  protected readonly color = computed(() => this.stops()[this.index()]?.color);

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly cursor =
    viewChild.required<ElementRef<HTMLElement>>('cursor');

  constructor() {
    // Its place is measured: the seasons have neither the same length nor the same direction everywhere
    afterRenderEffect({
      earlyRead: () => {
        const list = this.list().nativeElement;
        const stop = list.children[this.index()] as HTMLElement | undefined;
        const position = this.position();
        if (!stop || !position) {
          return null;
        }
        const isStanding = list.offsetHeight > list.offsetWidth;
        return isStanding
          ? { x: 0, y: stop.offsetTop + stop.offsetHeight * position.progress }
          : { x: stop.offsetLeft + stop.offsetWidth * position.progress, y: 0 };
      },
      write: (place) => {
        const at = place();
        if (at) {
          this.cursor().nativeElement.style.transform = `translate(${at.x}px, ${at.y}px)`;
        }
      },
    });
  }
}
