import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  NgZone,
  signal,
  viewChild,
} from '@angular/core';
import { canLoadMuch } from '../../../archive/components/banner-image/wants-original';
import { Motion } from '../../../motion/motion.service';
import { coursePicture } from '../courses';
import { FILMS } from './films';

/**
 * The opening of the page: flights taken in the game, one after the other, behind the title. They start by
 * themselves on a computer only; elsewhere, or with reduced motion, the visitor asks for them. They stop
 * when they leave the window.
 */
@Component({
  selector: 'app-flight-reel',
  templateUrl: './flight-reel.component.html',
  styleUrl: './flight-reel.component.scss',
})
export class FlightReelComponent {
  private readonly motion = inject(Motion);
  private readonly zone = inject(NgZone);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly video =
    viewChild.required<ElementRef<HTMLVideoElement>>('video');

  protected readonly films = FILMS;
  protected readonly coursePicture = coursePicture;

  readonly index = signal(0);
  readonly film = computed(() => FILMS[this.index()]);
  /** What the visitor wants; the film can still wait outside of the window. */
  readonly isOn = signal(false);
  /** Whether the film moves: until then, its first picture is in its place. */
  readonly isShown = signal(false);

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      this.zone.runOutsideAngular(() => this.watch(destroyRef));
      if (this.motion.isAllowed() && canLoadMuch()) {
        this.start(0);
      }
    });
  }

  protected toggle() {
    if (this.isOn()) {
      this.isOn.set(false);
      this.video().nativeElement.pause();
    } else if (this.isShown()) {
      this.isOn.set(true);
      this.play();
    } else {
      this.start(this.index());
    }
  }

  protected choose(index: number) {
    this.start(index);
  }

  protected next() {
    this.start((this.index() + 1) % FILMS.length);
  }

  private start(index: number) {
    const video = this.video().nativeElement;
    this.index.set(index);
    this.isOn.set(true);
    this.isShown.set(false);
    this.showProgress(0);
    video.src = FILMS[index].source;
    this.play();
  }

  private play() {
    // Refused by the browser, or interrupted by another film: the picture stays, and so does the button
    this.video()
      .nativeElement.play()
      ?.catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'NotAllowedError') {
          this.isOn.set(false);
        }
      });
  }

  /** Its progress, and whether it is in the window: nothing there changes the state of the page. */
  private watch(destroyRef: DestroyRef) {
    const video = this.video().nativeElement;
    const onTime = () =>
      this.showProgress(video.currentTime / (video.duration || Infinity));
    video.addEventListener('timeupdate', onTime);
    destroyRef.onDestroy(() => {
      video.removeEventListener('timeupdate', onTime);
      video.pause();
    });

    if (typeof IntersectionObserver === 'undefined') {
      return;
    }
    const observer = new IntersectionObserver(([{ isIntersecting }]) => {
      if (!isIntersecting) {
        video.pause();
      } else if (this.isOn() && video.paused) {
        this.play();
      }
    });
    observer.observe(this.host.nativeElement);
    destroyRef.onDestroy(() => observer.disconnect());
  }

  private showProgress(share: number) {
    this.host.nativeElement.style.setProperty(
      '--progress',
      `${Math.round(share * 100)}%`,
    );
  }
}
