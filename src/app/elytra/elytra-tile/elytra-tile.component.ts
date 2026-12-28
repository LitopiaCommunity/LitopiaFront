import {
  Component,
  computed,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { canLoadMuch } from '../../archive/components/banner-image/wants-original';
import { Motion } from '../../motion/motion.service';
import { RevealDirective } from '../../motion/reveal.directive';
import { ElytraGame, PLAY_PATH } from '../elytra-game.service';

const PICTURE = '/assets/elytra/screens/flight.webp';
/** From the moment of the picture. */
const FILM = '/assets/elytra/films/s4-chomagetopia.mp4#t=3.6';

/** The game on the home page: a wide picture of a flight, that takes off under the mouse. */
@Component({
  selector: 'app-elytra-tile',
  imports: [RevealDirective, RouterLink],
  templateUrl: './elytra-tile.component.html',
  styleUrl: './elytra-tile.component.scss',
  host: {
    '(mouseenter)': 'takeOff()',
    '(mouseleave)': 'land()',
  },
})
export class ElytraTileComponent {
  private readonly game = inject(ElytraGame);
  private readonly motion = inject(Motion);
  private readonly film = viewChild<ElementRef<HTMLVideoElement>>('film');

  /** Null until the first time: the page does not load it for nothing. */
  readonly source = signal<string | null>(null);
  readonly isFlying = signal(false);

  protected readonly invitation = computed(() =>
    this.game.isOnline ? 'Jouer' : 'Découvrir le jeu',
  );
  protected readonly picture = PICTURE;
  protected readonly path = PLAY_PATH;

  protected takeOff() {
    if (!this.motion.isAllowed() || !canLoadMuch()) {
      return;
    }
    this.source.set(FILM);
    // The browser may refuse, or be told to stop before it starts: the picture stays
    this.film()
      ?.nativeElement.play()
      ?.catch(() => undefined);
  }

  protected land() {
    this.film()?.nativeElement.pause();
  }
}
