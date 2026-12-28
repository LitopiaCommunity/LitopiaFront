import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { injectCharacterShow } from '../../../characters/character-show';
import { placeOf } from '../../../characters/character-places';
import { GiftPlaqueComponent } from './gift-plaque.component';
import { loadGift } from './gifts';

/** Alone on his stage. */
const HIMSELF = 0;

/**
 * The gift of the archive to those who are the most present in it: over his picture, the player comes to life
 * and plays a moment of his own story. It covers the banner, without taking its clicks.
 */
@Component({
  selector: 'app-gift',
  imports: [GiftPlaqueComponent],
  templateUrl: './gift.component.html',
  styleUrl: './gift.component.scss',
})
export class GiftComponent {
  readonly name = input.required<string>();
  readonly mcUuid = input.required<string>();
  /** His picture in the banner. */
  readonly picture = input.required<HTMLElement>();
  /** He moves in 3D: the picture only keeps his place. */
  readonly aliveChange = output<boolean>();
  /** He plays his story: what he throws around him needs the whole banner. */
  readonly playingChange = output<boolean>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly show = injectCharacterShow({
    scene: () => this.picture(),
    host: () => this.stage(),
    cast: () => [
      {
        mcUuid: this.mcUuid(),
        loadStory: () => loadGift(this.mcUuid()),
      },
    ],
    places: () => [
      placeOf(this.picture(), {
        scene: this.picture().offsetParent,
        canvas: this.stage(),
      }),
    ],
  });
  protected readonly caption = computed(
    () => this.show.playing()?.caption ?? null,
  );

  protected readonly isPlaying = computed(() => this.caption() !== null);

  constructor() {
    effect(() => this.aliveChange.emit(this.show.alive().has(HIMSELF)));
    effect(() => this.playingChange.emit(this.isPlaying()));
  }

  protected perform() {
    this.show.perform(HIMSELF);
  }

  /** A finger only passes by: it has the click. */
  protected onPointer({ type, pointerType }: PointerEvent) {
    if (pointerType === 'touch') {
      return;
    }
    if (type === 'pointerenter') {
      this.show.choose(HIMSELF);
    } else {
      this.show.leave(HIMSELF);
    }
  }

  /** From the keyboard only: a click gives the focus too. */
  protected onFocus({ target }: FocusEvent) {
    if ((target as Element).matches(':focus-visible')) {
      this.show.choose(HIMSELF);
    }
  }

  protected onBlur() {
    this.show.leave(HIMSELF);
  }

  private stage(): HTMLElement {
    return this.host.nativeElement.querySelector<HTMLElement>('.stage')!;
  }
}
