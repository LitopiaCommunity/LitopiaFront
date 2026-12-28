import {
  afterNextRender,
  Component,
  effect,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { onceCameraMoves } from './camera-moves';

/**
 * How to move the map, for someone who has just taken its camera. It comes each time he does, and goes as soon
 * as he has moved the map once: nothing is kept from one time to the next.
 */
@Component({
  selector: 'app-gesture-hint',
  templateUrl: './gesture-hint.component.html',
  styleUrl: './gesture-hint.component.scss',
  host: { role: 'status' },
})
export class GestureHintComponent {
  /** The visitor holds the camera. */
  readonly isExploring = input.required<boolean>();
  /** What holds the map. */
  readonly frame = input.required<HTMLElement>();
  /** A key gives the camera back. */
  readonly hasEscape = input(true);

  protected readonly isShown = linkedSignal(() => this.isExploring());
  /** Decided once: the hint names the gestures of this device. */
  protected readonly isTouch = signal(false);

  constructor() {
    afterNextRender(() =>
      this.isTouch.set(window.matchMedia('(pointer: coarse)').matches),
    );
    effect((onCleanup) => {
      if (this.isShown()) {
        onCleanup(onceCameraMoves(this.frame(), () => this.isShown.set(false)));
      }
    });
  }
}
