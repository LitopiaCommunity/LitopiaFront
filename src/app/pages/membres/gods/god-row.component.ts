import {
  afterNextRender,
  Component,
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
  protected readonly tale = signal<{ rank: number; caption: string } | null>(
    null,
  );

  private stage: GodStage | null = null;
  private life: Life | null = null;
  /** Under the mouse, perhaps before the 3D is there. */
  private pointedAt: number | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    let forget: () => void = () => undefined;
    afterNextRender(() => {
      if (this.motion.isAllowed()) {
        const seen = () => this.zone.run(() => this.onSeen());
        forget = this.onScreen.once(this.row().nativeElement, seen);
      }
    });
    destroyRef.onDestroy(() => {
      forget();
      this.sleep();
    });
  }

  protected toggle() {
    if (this.state() === 'still') {
      void this.wake();
    } else {
      this.sleep();
    }
  }

  /** A finger only passes by: on a phone, touching a god still opens his page. */
  protected onPointer({ pointerType }: PointerEvent, rank: number | null) {
    if (pointerType !== 'touch') {
      this.pointedAt = rank;
      this.stage?.hover(rank);
    }
  }

  protected onFocus(rank: number) {
    this.stage?.play(rank);
  }

  private onSeen() {
    if (!this.loader.isSupported()) {
      return;
    }
    this.canLive.set(true);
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

  private async wake() {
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
    stage.hover(this.pointedAt);
    if (isSparing) {
      stage.playInTurn();
    }
    this.zone.run(() => {
      this.alive.set(new Set(alive));
      this.state.set('awake');
    });
  }

  /** The ranks of those who are on the stage: a skin that is missing only leaves one god in his picture. */
  private async dressAll(stage: GodStage): Promise<number[]> {
    const dressed = untracked(this.gods).map(async ({ mcUuid }, rank) => {
      if (!mcUuid) {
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
      this.tale.set({ rank, caption });
    } else if (this.tale()?.rank === rank) {
      this.tale.set(null);
    }
  }

  /** The pedestals are put down one after the other: their places are only right afterwards. */
  private async arrival() {
    const pedestals = [...this.row().nativeElement.querySelectorAll('li')];
    const arrivals = pedestals.flatMap((pedestal) =>
      typeof pedestal.getAnimations === 'function'
        ? pedestal.getAnimations()
        : [],
    );
    await Promise.allSettled(arrivals.map(({ finished }) => finished));
  }

  private followLayout(stage: GodStage, life: Life) {
    const row = this.row().nativeElement;
    const host = this.stageHost().nativeElement;
    const measure = () =>
      stage.resize(
        { width: host.clientWidth, height: host.clientHeight },
        placesIn(row, host),
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(row);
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
