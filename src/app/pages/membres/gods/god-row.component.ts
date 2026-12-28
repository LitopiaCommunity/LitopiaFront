import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  NgZone,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import {
  injectArchiveFile,
  playerCapeFile,
  playerOutfitFile,
  playerSkinFile,
} from '../../../archive/archive-file';
import { canLoadMuch } from '../../../archive/components/banner-image/wants-original';
import { VisitorGesture } from '../../../map/visitor-gesture';
import { Motion } from '../../../motion/motion.service';
import { OnScreen } from '../../../motion/on-screen.service';
import { RevealDirective } from '../../../motion/reveal.directive';
import { MemberCard } from '../member-cards';
import { MemberStatueComponent } from '../member-statue/member-statue.component';
import { Life } from './life';
import { GodStageLoader } from './god-stage-loader';
import { placesIn } from './god-places';
import type { GodStage } from './stage';

/** What one of them plays, and where it is written: in pixels of the row. */
interface Tale {
  rank: number;
  caption: string;
  left: number;
  top: number;
  /** From the left of the tale: it points at him. */
  arrow: number;
}

const TALE_WIDTH = 208;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

type RowState = 'still' | 'waking' | 'awake';

const LABELS: Record<RowState, string> = {
  still: 'Les réveiller',
  waking: 'Ils arrivent…',
  awake: 'Les figer',
};

/**
 * Those who run the server, on their pedestals. The page only holds their pictures; on a computer, they
 * come to life in 3D once the visitor sees them, and each one plays a moment of his story when he is
 * pointed at. On a phone, or to save data, a button wakes them.
 */
@Component({
  selector: 'app-god-row',
  imports: [MemberStatueComponent, RevealDirective],
  templateUrl: './god-row.component.html',
  styleUrl: './god-row.component.scss',
})
export class GodRowComponent {
  readonly gods = input.required<readonly MemberCard[]>();

  /** On two lines, how many stand on the first one. */
  protected readonly half = computed(() => Math.ceil(this.gods().length / 2));

  private readonly row = viewChild.required<ElementRef<HTMLElement>>('row');
  private readonly stageHost =
    viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly archiveFile = injectArchiveFile();
  private readonly loader = inject(GodStageLoader);
  private readonly motion = inject(Motion);
  private readonly onScreen = inject(OnScreen);
  private readonly gesture = inject(VisitorGesture);
  private readonly zone = inject(NgZone);
  private readonly injector = inject(Injector);

  protected readonly state = signal<RowState>('still');
  protected readonly labels = LABELS;
  /** The button is only there where it can do something. */
  protected readonly canLive = signal(false);
  /** Those who left their picture for the stage. */
  protected readonly alive = signal<ReadonlySet<number>>(new Set());
  /** The story that one of them plays. */
  protected readonly tale = signal<Tale | null>(null);
  protected readonly taleWidth = TALE_WIDTH;

  private stage: GodStage | null = null;
  private life: Life | null = null;
  private readonly visit = new Life();
  /** Under the mouse or the keyboard, perhaps before the 3D is there. */
  private wanted: number | null = null;

  constructor() {
    afterNextRender(() => {
      if (this.motion.isAllowed()) {
        const seen = () => this.zone.run(() => this.onSeen());
        this.visit.onEnd(this.onScreen.once(this.row().nativeElement, seen));
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.visit.end();
      this.sleep();
    });
  }

  protected toggle() {
    switch (this.state()) {
      case 'still':
        void this.wake();
        break;
      case 'awake':
        this.sleep();
        break;
      case 'waking':
      // They are on their way
    }
  }

  /** A finger only passes by: on a phone, touching a god still opens his page. */
  protected onPointer({ type, pointerType }: PointerEvent, rank: number) {
    if (pointerType === 'touch') {
      return;
    }
    if (type === 'pointerenter') {
      this.want(rank);
    } else {
      this.leave(rank);
    }
  }

  protected onFocus(rank: number) {
    this.want(rank);
  }

  /** Unless the visitor has already chosen another one. */
  protected leave(rank: number) {
    if (this.wanted === rank) {
      this.want(null);
    }
  }

  private want(rank: number | null) {
    this.wanted = rank;
    this.stage?.choose(rank);
  }

  private onSeen() {
    if (!this.loader.isSupported()) {
      return;
    }
    this.canLive.set(true);
    this.followMotion();
    if (!canLoadMuch()) {
      return;
    }
    this.gesture.watch();
    // A robot does not move: it does not download the 3D
    const first = effect(
      () => {
        if (this.gesture.hasHappened()) {
          first.destroy();
          untracked(() => void this.wake());
        }
      },
      { injector: this.injector },
    );
  }

  /** The visitor can ask his system for less motion while they move. */
  private followMotion() {
    this.visit.listen(window.matchMedia(REDUCED_MOTION), 'change', () => {
      const isAllowed = this.motion.isAllowed();
      this.canLive.set(isAllowed);
      if (!isAllowed) {
        this.sleep();
      }
    });
  }

  private async wake() {
    if (!this.motion.isAllowed()) {
      return;
    }
    this.state.set('waking');
    const life = new Life();
    this.life = life;
    try {
      const [{ GodStage }] = await Promise.all([
        this.loader.load(),
        this.arrival(),
      ]);
      if (life.isOver) {
        return;
      }
      await this.zone.runOutsideAngular(() => this.open(GodStage, life));
    } catch {
      // The pictures are still there: nothing is lost
      if (!life.isOver) {
        this.sleep();
      }
    }
  }

  private async open(Stage: typeof GodStage, life: Life) {
    const isSparing = !canLoadMuch();
    const canvas = document.createElement('canvas');
    canvas.className = 'gods-canvas';
    const stage = new Stage(canvas, {
      isSparing,
      onPlay: (rank, caption) =>
        this.zone.run(() => this.onPlay(rank, caption)),
      onLost: () => this.zone.run(() => this.sleep()),
    });
    this.stage = stage;
    this.stageHost().nativeElement.append(canvas);
    life.onEnd(() => canvas.remove());
    this.followLayout(stage, life);

    const alive = await this.dressAll(stage);
    if (life.isOver) {
      return;
    }
    if (alive.length === 0) {
      throw new Error('No god has a skin.');
    }
    this.runOnlyWhenSeen(stage, life);
    this.followPointer(stage, canvas, life);
    stage.choose(this.wanted);
    if (isSparing) {
      stage.playInTurn();
    }
    this.zone.run(() => {
      this.alive.set(new Set(alive));
      this.state.set('awake');
    });
  }

  /**
   * The ranks of those who are on the stage. Without a skin, one stays in his picture; without a picture,
   * there is no place for him.
   */
  private async dressAll(stage: GodStage): Promise<number[]> {
    const places = this.places();
    const dressed = untracked(this.gods).map(async ({ mcUuid }, rank) => {
      if (!mcUuid || !places[rank].hasPicture) {
        return [];
      }
      try {
        await stage.add(rank, mcUuid, {
          outfit: this.archiveFile(playerOutfitFile(mcUuid)),
          skin: this.archiveFile(playerSkinFile(mcUuid)),
          cape: this.archiveFile(playerCapeFile(mcUuid)),
        });
        return [rank];
      } catch {
        return [];
      }
    });
    return (await Promise.all(dressed)).flat();
  }

  private sleep() {
    this.life?.end();
    this.life = null;
    this.stage?.dispose();
    this.stage = null;
    this.alive.set(new Set());
    this.tale.set(null);
    this.state.set('still');
  }

  private onPlay(rank: number, caption: string | null) {
    if (caption) {
      this.tale.set(this.tell(rank, caption));
    } else if (this.tale()?.rank === rank) {
      this.tale.set(null);
    }
  }

  /** Under his pedestal, without leaving the row. */
  private tell(rank: number, caption: string): Tale {
    const row = this.row().nativeElement;
    const { offsetLeft, offsetTop, offsetWidth, offsetHeight } =
      row.querySelectorAll('li')[rank];
    const middle = offsetLeft + offsetWidth / 2;
    const last = Math.max(0, row.clientWidth - TALE_WIDTH);
    const left = Math.min(Math.max(0, middle - TALE_WIDTH / 2), last);
    return {
      rank,
      caption,
      left,
      top: offsetTop + offsetHeight,
      arrow: middle - left,
    };
  }

  /**
   * The pedestals are put down one after the other: the gods wait for those that the visitor sees. Those
   * below the window only arrive when he scrolls to them: they are put down now, under their gods.
   */
  private async arrival() {
    const pedestals = [...this.row().nativeElement.querySelectorAll('li')];
    const arrivals = pedestals.flatMap((pedestal) =>
      typeof pedestal.getAnimations === 'function'
        ? pedestal.getAnimations()
        : [],
    );
    for (const arrival of arrivals) {
      if (arrival.playState === 'paused') {
        arrival.finish();
      }
    }
    await Promise.allSettled(arrivals.map(({ finished }) => finished));
  }

  private places() {
    return placesIn(this.row().nativeElement, this.stageHost().nativeElement);
  }

  private followLayout(stage: GodStage, life: Life) {
    const measure = () => {
      const { clientWidth: width, clientHeight: height } =
        this.stageHost().nativeElement;
      stage.resize({ width, height }, this.places());
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(this.row().nativeElement);
    life.onEnd(() => observer.disconnect());
  }

  /** Neither below the window nor in a hidden tab. */
  private runOnlyWhenSeen(stage: GodStage, life: Life) {
    let isInWindow = true;
    const update = () => {
      if (isInWindow && !document.hidden) {
        stage.start();
      } else {
        stage.stop();
      }
    };
    const observer = new IntersectionObserver((entries) => {
      isInWindow = entries[entries.length - 1].isIntersecting;
      update();
    });
    observer.observe(this.row().nativeElement);
    life.onEnd(() => observer.disconnect());
    life.listen(document, 'visibilitychange', update);
    update();
  }

  private followPointer(
    stage: GodStage,
    canvas: HTMLCanvasElement,
    life: Life,
  ) {
    life.listen(window, 'pointermove', (event: PointerEvent) => {
      if (event.pointerType !== 'touch') {
        const { left, top } = canvas.getBoundingClientRect();
        stage.watch({ x: event.clientX - left, y: event.clientY - top });
      }
    });
    life.listen(document.documentElement, 'pointerleave', () =>
      stage.watch(null),
    );
  }
}
