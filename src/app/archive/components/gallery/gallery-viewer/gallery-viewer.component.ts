import {
  afterNextRender,
  afterRenderEffect,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  NgZone,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { FicheRef, Media } from '../../../../apis/archive-api';
import { Motion } from '../../../../motion/motion.service';
import { PixelIconComponent } from '../../../../pixel/pixel-icon.component';
import { injectArchiveFile } from '../../../archive-file';
import { formatDate } from '../../../dates';
import { fichePath } from '../../../fiche-path';
import { typeset } from '../../../french-text';
import { FICHE_TYPES } from '../../../labels';
import { ImageErrorDirective } from '../../archive-image/image-error.directive';
import { canLoadMuch } from '../../banner-image/wants-original';
import { jump, Slide, slidesOf, step, Turn } from './slides';
import { GestureTarget, ViewerGestures } from './viewer-gestures';
import { ViewerIconComponent } from './viewer-icon.component';
import { fitted, Size, Zoom } from './zoom';

/** A picture, and the fiches that show it when the page knows them: its events first. */
export type ViewedMedia = Media & { fiches?: readonly FicheRef[] };

/** The pictures that the page does not hold yet: they follow the others once they are there. */
export interface LaterMedia {
  /** With those that are there already. */
  total: number;
  load: () => Promise<readonly ViewedMedia[]>;
}

export interface GalleryViewerData {
  media: readonly ViewedMedia[];
  /** The first one to show. */
  index: number;
  later?: LaterMedia;
  /** What the die draws from, in the place of the pictures above. Without them, there is no die. */
  lucky?: readonly ViewedMedia[];
  /** Called for each picture, the first one too. `isLucky`: among those of the die. */
  onShown?: (picture: ViewedMedia, isLucky: boolean) => void;
  /** What was clicked: the picture grows from there, and goes back to it. */
  origin?: Element | null;
}

/** A picture on the band, and what it needs. */
interface ShownSlide extends Slide {
  item: ViewedMedia;
  isCurrent: boolean;
  /** The picture seen at once, blurred, until the original is there. */
  thumb: string | null;
  /** Null: it is too early to load it. */
  original: string | null;
}

/** One press on a button or on a key. */
const ZOOM_STEP = 1.6;
/** In pixels: one press on an arrow, with Shift, on an enlarged picture. */
const PAN_STEP = 120;
/** In milliseconds: in full screen, the buttons then leave the picture alone. */
const QUIET_AFTER = 2_500;
/** What a picture is supposed to be until the browser knows it. */
const USUAL_SIZE: Size = { width: 16, height: 9 };

/**
 * The pictures of a gallery, one at a time, as large as the window: they slide under the finger, the arrows or
 * the band of thumbnails, and can be enlarged. To be opened with `injectGalleryOpener`.
 */
@Component({
  selector: 'app-gallery-viewer',
  imports: [
    ImageErrorDirective,
    PixelIconComponent,
    RouterLink,
    ViewerIconComponent,
  ],
  templateUrl: './gallery-viewer.component.html',
  styleUrl: './gallery-viewer.component.scss',
  host: {
    // In full screen, the focus cannot stay on what is around
    tabindex: '-1',
    '[class.immersed]': 'isFullscreen() || isQuiet()',
    '[class.quiet]': 'isQuiet()',
    '[class.zoomed]': 'isZoomed()',
    '(document:fullscreenchange)': 'onFullscreenChange()',
  },
})
export class GalleryViewerComponent implements GestureTarget {
  private readonly data = inject<GalleryViewerData>(MAT_DIALOG_DATA);
  private readonly dialog = inject(MatDialogRef);
  private readonly archiveFile = injectArchiveFile();
  private readonly motion = inject(Motion);
  private readonly zone = inject(NgZone);
  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly band = viewChild<ElementRef<HTMLElement>>('band');
  private readonly die = viewChild('die', { read: ElementRef<HTMLElement> });

  private readonly media = signal(this.data.media);
  /** The die has just changed all the pictures: the one that is leaving is not among them. */
  private readonly leaving = signal<ViewedMedia | null>(null);
  /** The others are on their way. */
  private readonly isWaiting = signal(!!this.data.later);
  readonly count = computed(() => this.media().length);
  /** What the visitor will find here in the end. */
  readonly total = computed(() =>
    this.isWaiting() ? (this.data.later?.total ?? this.count()) : this.count(),
  );
  private readonly turn = signal<Turn>({
    position: 0,
    index: this.data.index,
    from: null,
  });
  readonly index = computed(() => this.turn().index);
  readonly position = computed(() => this.turn().position);
  readonly item = computed(() => this.media()[this.index()]);
  readonly date = computed(() => {
    const { date, caption } = this.item();
    const text = date && formatDate(date, 'day');
    // Some captions already end with it
    return text && !caption?.includes(text) ? text : null;
  });

  /** The originals that are there: only then do the neighbours load theirs. */
  private readonly loaded = signal<ReadonlySet<string>>(new Set());
  /** The files that never came. */
  private readonly broken = signal<ReadonlySet<string>>(new Set());
  readonly isLoading = computed(
    () =>
      this.item().kind === 'image' &&
      !this.loaded().has(this.item().id) &&
      !this.broken().has(this.item().src),
  );
  readonly slides = computed(() =>
    slidesOf(this.turn(), this.count()).map((slide) => this.shownSlide(slide)),
  );
  /** Far behind the picture: its own colours. The one before stays under it while it comes. */
  readonly glows = computed(() => {
    const { from } = this.turn();
    const items = from ? [this.itemOf(from), this.item()] : [this.item()];
    return [...new Set(items)].flatMap(({ id, thumb }) =>
      thumb ? [{ id, src: this.archiveFile(thumb) }] : [],
    );
  });
  protected readonly thumbs = computed(() =>
    this.media().map((item) => ({
      id: item.id,
      src: item.thumb && this.archiveFile(item.thumb),
      label: typeset(item.caption ?? 'Sans légende'),
    })),
  );
  protected readonly hasCaptions = computed(() =>
    this.media().some(({ caption, date }) => caption || date),
  );
  /** Where to read more about the picture: its events, its places, its groups. */
  protected readonly fiches = computed(() =>
    (this.item().fiches ?? []).map(({ type, slug, name }) => ({
      type,
      typeLabel: FICHE_TYPES[type],
      name: typeset(name),
      path: fichePath(type, slug),
    })),
  );
  protected readonly hasFiches = computed(() =>
    this.media().some(({ fiches }) => fiches?.length),
  );
  /** What the die has already shown: it goes through all of them before it starts again. */
  private readonly drawn = new Set<string>();
  protected readonly hasDie = (this.data.lucky?.length ?? 0) > 1;

  protected readonly isZoomed = signal(false);
  protected readonly canFullscreen = document.fullscreenEnabled;
  protected readonly isFullscreen = signal(false);
  /** The buttons are hidden: only the picture is left. */
  protected readonly isQuiet = signal(false);
  protected readonly zoomStep = ZOOM_STEP;
  protected readonly typeset = typeset;

  /** On a phone, the thumbnail of the next one is enough until it is asked for. */
  private readonly canPreload = canLoadMuch();
  private gestures?: ViewerGestures;
  private isClosing = false;
  private quietTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const destroyRef = inject(DestroyRef);
    void this.receiveOthers();
    effect(() => {
      const item = this.item();
      const isLucky = this.media() === this.data.lucky;
      untracked(() => this.data.onShown?.(item, isLucky));
    });
    // Not those that a dialog above this one receives
    this.dialog
      .keydownEvents()
      .pipe(takeUntilDestroyed(destroyRef))
      .subscribe((event) => this.onKey(event));

    destroyRef.onDestroy(() => {
      this.gestures?.stop();
      clearTimeout(this.quietTimer);
      this.leaveFullscreen();
    });
    afterNextRender(() => {
      this.zone.runOutsideAngular(() => {
        this.gestures = new ViewerGestures(this.stage().nativeElement, this);
        this.element.addEventListener('pointermove', () => this.wake(), {
          passive: true,
        });
      });
      this.fly('in');
    });
    afterRenderEffect(() => {
      const index = this.index();
      // The die can draw the same rank among other pictures
      this.position();
      untracked(() => this.showThumb(index));
    });
  }

  move(by: 1 | -1) {
    const isPastEnd = !this.media()[this.index() + by];
    // From the last one, the first of the others: not back to the beginning just before it arrives
    if (this.canMove() && !(isPastEnd && this.isWaiting())) {
      this.show(step(this.turn(), by, this.count()));
    }
  }

  protected goTo(index: number) {
    if (index !== this.index()) {
      this.show(jump(this.turn(), index));
    }
  }

  /** Another picture at random, from all the seasons; the arrows then go through those of the die. */
  protected draw() {
    const { lucky } = this.data;
    if (!lucky || !this.hasDie) {
      return;
    }
    const current = this.item();
    this.drawn.add(current.id);
    if (lucky.every(({ id }) => this.drawn.has(id))) {
      this.drawn.clear();
      this.drawn.add(current.id);
    }
    const others = lucky.filter(({ id }) => !this.drawn.has(id));
    const target = lucky.indexOf(
      others[Math.floor(Math.random() * others.length)],
    );
    this.roll();
    if (this.media() === lucky) {
      this.goTo(target);
      return;
    }
    // Those that were on their way are not waited for any more
    this.isWaiting.set(false);
    this.show(jump(this.turn(), target, 1));
    this.leaving.set(current);
    this.media.set(lucky);
  }

  canMove(): boolean {
    return this.count() > 1;
  }

  /** The picture that has left is out of the window: its place goes back to the neighbour. */
  protected settle(event: TransitionEvent) {
    if (event.target === event.currentTarget) {
      this.turn.update((turn) => ({ ...turn, from: null }));
      this.leaving.set(null);
    }
  }

  protected isReady({ id }: ViewedMedia): boolean {
    return this.loaded().has(id);
  }

  protected onLoaded({ id }: ViewedMedia) {
    this.loaded.update((loaded) => new Set(loaded).add(id));
  }

  protected onBroken(path: string) {
    this.broken.update((broken) => new Set(broken).add(path));
  }

  protected zoomBy(factor: number) {
    this.gestures?.zoomBy(factor);
  }

  protected async toggleFullscreen() {
    if (this.isFullscreen()) {
      this.leaveFullscreen();
    } else {
      // Refused by some settings: the window is then enough
      await this.element.requestFullscreen().catch(() => undefined);
    }
  }

  protected onFullscreenChange() {
    this.isFullscreen.set(document.fullscreenElement === this.element);
    if (!this.element.contains(document.activeElement)) {
      this.element.focus();
    }
    this.wake();
  }

  /** The picture goes back to where it comes from, then the page is there again. */
  close() {
    if (this.isClosing) {
      return;
    }
    this.isClosing = true;
    this.leaveFullscreen();
    const leaving = this.fly('out');
    if (leaving) {
      leaving.onfinish = () => this.dialog.close();
    } else {
      this.dialog.close();
    }
  }

  // ---------- what the gestures ask for ----------
  pictureSize(): Size {
    const image = this.currentPicture()?.querySelector('img');
    const { clientWidth, clientHeight } = this.stage().nativeElement;
    const size = image?.naturalWidth
      ? { width: image.naturalWidth, height: image.naturalHeight }
      : USUAL_SIZE;
    return fitted(size, { width: clientWidth, height: clientHeight });
  }

  drag(shift: number | null) {
    const { style, classList } = this.stage().nativeElement;
    classList.toggle('dragged', shift !== null);
    style.setProperty('--drag', `${shift ?? 0}px`);
  }

  pull(shift: number | null) {
    const { style, classList } = this.element;
    classList.toggle('pulled', shift !== null);
    style.setProperty('--pull', `${shift ?? 0}`);
  }

  zoomed({ scale, x, y }: Zoom, isSmooth: boolean) {
    const picture = this.currentPicture();
    if (picture) {
      picture.classList.toggle('smooth', isSmooth);
      picture.classList.toggle('held', !isSmooth && scale > 1);
      picture.style.transform =
        scale === 1 ? '' : `translate(${x}px, ${y}px) scale(${scale})`;
    }
    this.isZoomed.set(scale > 1);
  }

  tapped() {
    this.isQuiet.update((isQuiet) => !isQuiet);
  }

  private async receiveOthers() {
    const others = await this.data.later?.load().catch(() => []);
    // The die has been thrown in the meantime
    if (!this.isWaiting()) {
      return;
    }
    this.media.update((media) => [...media, ...(others ?? [])]);
    this.isWaiting.set(false);
  }

  private show(turn: Turn) {
    this.gestures?.reset();
    this.element.querySelectorAll('video').forEach((video) => video.pause());
    this.leaving.set(null);
    this.turn.set(turn);
  }

  private itemOf(slide: Slide): ViewedMedia {
    const isLeaving = slide.position === this.turn().from?.position;
    return (isLeaving && this.leaving()) || this.media()[slide.index];
  }

  private roll() {
    if (this.motion.isAllowed()) {
      this.die()?.nativeElement.animate(
        {
          transform: [
            'translateY(0) rotate(0)',
            'translateY(-5px) rotate(180deg)',
            'translateY(0) rotate(360deg)',
          ],
        },
        { duration: this.motion.value('--motion-base'), easing: 'steps(8)' },
      );
    }
  }

  private shownSlide(slide: Slide): ShownSlide {
    const item = this.itemOf(slide);
    const distance = Math.abs(slide.position - this.position());
    const isWanted =
      distance === 0 ||
      (distance === 1 && this.canPreload && !this.isLoading());
    const broken = this.broken();
    const fileOf = (path: string | null) =>
      path && !broken.has(path) ? this.archiveFile(path) : null;
    return {
      ...slide,
      item,
      isCurrent: distance === 0,
      thumb: fileOf(item.thumb),
      original:
        isWanted || this.loaded().has(item.id) ? fileOf(item.src) : null,
    };
  }

  private currentPicture(): HTMLElement | null {
    return this.stage().nativeElement.querySelector('.current .picture');
  }

  private onKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }
    this.wake();
    // The arrows of a video go through it
    const isInVideo = event.target instanceof HTMLVideoElement;
    if (this.actOn(event, isInVideo)) {
      event.preventDefault();
    }
  }

  private actOn({ key, shiftKey }: KeyboardEvent, isInVideo: boolean): boolean {
    if (key === 'Escape') {
      this.close();
      return true;
    }
    if (isInVideo) {
      return false;
    }
    if (shiftKey && key.startsWith('Arrow')) {
      this.pan(key);
      return true;
    }
    switch (key) {
      case 'ArrowLeft':
        this.move(-1);
        return true;
      case 'ArrowRight':
        this.move(1);
        return true;
      case 'Home':
        this.goTo(0);
        return true;
      case 'End':
        this.goTo(this.count() - 1);
        return true;
      case '+':
      case '=':
        this.zoomBy(ZOOM_STEP);
        return true;
      case '-':
        this.zoomBy(1 / ZOOM_STEP);
        return true;
      case '0':
        this.zoomBy(0);
        return true;
      case 'f':
      case 'F':
        if (this.canFullscreen) {
          void this.toggleFullscreen();
        }
        return true;
      case 'h':
      case 'H':
        this.draw();
        return true;
      default:
        return false;
    }
  }

  /** The window goes where the arrow points: the picture goes the other way. */
  private pan(arrow: string) {
    const x = { ArrowLeft: 1, ArrowRight: -1 }[arrow] ?? 0;
    const y = { ArrowUp: 1, ArrowDown: -1 }[arrow] ?? 0;
    this.gestures?.panBy(x * PAN_STEP, y * PAN_STEP);
  }

  /** The buttons are there again; in full screen, they leave after a while. */
  private wake() {
    clearTimeout(this.quietTimer);
    // The finger that slides moves too: only a tap calls them back
    if (this.isQuiet() && this.isFullscreen()) {
      this.isQuiet.set(false);
    }
    if (this.isFullscreen()) {
      this.quietTimer = setTimeout(
        () => this.isQuiet.set(this.isFullscreen()),
        QUIET_AFTER,
      );
    }
  }

  private leaveFullscreen() {
    if (document.fullscreenElement === this.element) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }

  private showThumb(index: number) {
    const band = this.band()?.nativeElement;
    const thumb = band?.children.item(index);
    if (band && thumb instanceof HTMLElement) {
      band.scrollTo({
        left: thumb.offsetLeft - (band.clientWidth - thumb.offsetWidth) / 2,
        behavior: this.motion.isAllowed() ? 'smooth' : 'auto',
      });
      if (band.contains(document.activeElement)) {
        thumb.focus({ preventScroll: true });
      }
    }
  }

  /** The picture grows from the one that was clicked, or shrinks back into it. Null when nothing moves. */
  private fly(way: 'in' | 'out'): Animation | null {
    if (!this.motion.isAllowed()) {
      return null;
    }
    const isIn = way === 'in';
    const timing: KeyframeAnimationOptions = {
      duration: this.motion.value('--motion-base') * (isIn ? 0.8 : 0.5),
      easing: this.motion.easing('--motion-ease'),
      direction: isIn ? 'normal' : 'reverse',
      fill: 'both',
    };
    const small = this.placeOfOrigin();
    // Without its place in the page, it only comes a little closer
    this.currentPicture()?.animate(
      { transform: [small ?? 'scale(0.94)', 'none'] },
      { ...timing, fill: isIn ? 'none' : 'both' },
    );
    const veil = this.element.animate({ opacity: [0, 1] }, timing);
    if (isIn) {
      // Otherwise the pull of a finger could not fade it
      veil.onfinish = () => veil.cancel();
    }
    return veil;
  }

  private placeOfOrigin(): string | null {
    const { origin, media, index } = this.data;
    const image = origin?.querySelector('img') ?? origin;
    const rect = image?.getBoundingClientRect();
    const isThere =
      rect &&
      rect.width > 0 &&
      rect.bottom > 0 &&
      rect.top < window.innerHeight;
    if (!isThere || this.item() !== media[index]) {
      return null;
    }
    const stage = this.stage().nativeElement.getBoundingClientRect();
    const x = rect.left + rect.width / 2 - stage.left - stage.width / 2;
    const y = rect.top + rect.height / 2 - stage.top - stage.height / 2;
    const { width } = this.pictureSize();
    return `translate(${x}px, ${y}px) scale(${rect.width / width})`;
  }
}
