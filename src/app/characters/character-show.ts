import {
  afterNextRender,
  DestroyRef,
  effect,
  inject,
  Injector,
  NgZone,
  signal,
  untracked,
} from '@angular/core';
import {
  injectArchiveFile,
  playerCapeFile,
  playerOutfitFile,
  playerSkinFile,
} from '../archive/archive-file';
import { canLoadMuch } from '../archive/components/banner-image/wants-original';
import { VisitorGesture } from '../map/visitor-gesture';
import { Motion } from '../motion/motion.service';
import { OnScreen } from '../motion/on-screen.service';
import type { CharacterStory } from './animation/story';
import { CharacterStageLoader } from './character-stage-loader';
import { Life } from './life';
import type { CharacterPlace, CharacterStage, OutfitFiles } from './stage';
import { tempoIn } from './tempo';

/** One of those who can come to life. */
export interface CastMember {
  mcUuid: string | null;
  /** Only downloaded when he comes to life. */
  loadStory: () => Promise<CharacterStory>;
}

/** The part of a page where characters live. The elements are only asked for in a browser. */
export interface ShowSettings {
  /** They wake up when it is seen, and rest when it no longer is. */
  scene: () => HTMLElement;
  /** What the canvas fills. */
  host: () => HTMLElement;
  cast: () => readonly CastMember[];
  /** Where their pictures are in the host, in the order of the cast. */
  places: () => CharacterPlace[];
  /** What must be over before they leave their pictures. */
  arrival?: () => Promise<void>;
  /**
   * They stand next to each other. The one at the end of the row comes towards the middle while he plays and,
   * on a screen without a mouse, they play in two groups, then one after the other.
   */
  isRow?: boolean;
}

/** What one of them plays now. */
export interface PlayedStory {
  rank: number;
  caption: string;
}

export type ShowState = 'still' | 'waking' | 'awake';

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** To be called while a component is created: the show ends with it. */
export function injectCharacterShow(settings: ShowSettings): CharacterShow {
  return new CharacterShow(settings);
}

/**
 * Brings characters to life over their pictures. On a computer, they wake up once the visitor sees them and
 * does something; on a phone, or to save data, only when he asks. Without WebGL, or with reduced motion, the
 * pictures stay.
 */
export class CharacterShow {
  private readonly archiveFile = injectArchiveFile();
  private readonly loader = inject(CharacterStageLoader);
  private readonly motion = inject(Motion);
  private readonly onScreen = inject(OnScreen);
  private readonly gesture = inject(VisitorGesture);
  private readonly zone = inject(NgZone);
  private readonly injector = inject(Injector);

  private readonly currentState = signal<ShowState>('still');
  private readonly possible = signal(false);
  private readonly awakeRanks = signal<ReadonlySet<number>>(new Set());
  private readonly current = signal<PlayedStory | null>(null);

  readonly state = this.currentState.asReadonly();
  /** Whether a button to wake them up would do something. */
  readonly canLive = this.possible.asReadonly();
  /** Those who left their picture for the stage. */
  readonly alive = this.awakeRanks.asReadonly();
  readonly playing = this.current.asReadonly();

  private stage: CharacterStage | null = null;
  private life: Life | null = null;
  private readonly visit = new Life();
  /** Under the mouse or the keyboard, perhaps before the 3D is there. */
  private wanted: number | null = null;

  constructor(private readonly settings: ShowSettings) {
    afterNextRender(() => {
      if (this.motion.isAllowed()) {
        const seen = () => this.zone.run(() => this.onSeen());
        this.visit.onEnd(this.onScreen.once(settings.scene(), seen));
      }
    });
    inject(DestroyRef).onDestroy(() => {
      this.visit.end();
      this.sleep();
    });
  }

  /** This one plays, now or as soon as he is awake; null: nobody. */
  choose(rank: number | null) {
    this.wanted = rank;
    this.stage?.choose(rank);
  }

  /** Unless the visitor has already chosen another one. */
  leave(rank: number) {
    if (this.wanted === rank) {
      this.choose(null);
    }
  }

  /** The visitor asks for it: he plays once, and wakes up for that if he must. */
  perform(rank: number) {
    this.wanted = rank;
    if (this.state() === 'still') {
      void this.wake();
    } else {
      this.stage?.perform(rank);
    }
  }

  async wake() {
    if (!this.motion.isAllowed()) {
      return;
    }
    this.currentState.set('waking');
    const life = new Life();
    this.life = life;
    try {
      const [{ CharacterStage }] = await Promise.all([
        this.loader.load(),
        this.settings.arrival?.(),
      ]);
      if (life.isOver) {
        return;
      }
      await this.zone.runOutsideAngular(() => this.open(CharacterStage, life));
    } catch {
      // The pictures are still there: nothing is lost
      if (!life.isOver) {
        this.sleep();
      }
    }
  }

  /** Back to the pictures. */
  sleep() {
    this.life?.end();
    this.life = null;
    this.stage?.dispose();
    this.stage = null;
    this.awakeRanks.set(new Set());
    this.current.set(null);
    this.currentState.set('still');
  }

  private onSeen() {
    if (!this.loader.isSupported()) {
      return;
    }
    this.possible.set(true);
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
          untracked(() => {
            if (this.state() === 'still') {
              void this.wake();
            }
          });
        }
      },
      { injector: this.injector },
    );
  }

  /** The visitor can ask his system for less motion while they move. */
  private followMotion() {
    this.visit.listen(window.matchMedia(REDUCED_MOTION), 'change', () => {
      const isAllowed = this.motion.isAllowed();
      this.possible.set(isAllowed);
      if (!isAllowed) {
        this.sleep();
      }
    });
  }

  private async open(Stage: typeof CharacterStage, life: Life) {
    const isSparing = !canLoadMuch();
    const canvas = document.createElement('canvas');
    const stage = new Stage(canvas, {
      isSparing,
      isRow: this.settings.isRow ?? false,
      tempo: tempoIn(window.location.search),
      onPlay: (rank, caption) =>
        this.zone.run(() => this.onPlay(rank, caption)),
      onLost: () => this.zone.run(() => this.sleep()),
    });
    this.stage = stage;
    this.settings.host().append(canvas);
    life.onEnd(() => canvas.remove());
    this.followLayout(stage, life);

    const alive = await this.dressAll(stage);
    if (life.isOver) {
      return;
    }
    if (alive.length === 0) {
      throw new Error('Nobody has a skin.');
    }
    this.runOnlyWhenSeen(stage, life);
    this.followPointer(stage, canvas, life);
    if (isSparing && this.settings.isRow) {
      stage.choose(this.wanted);
      stage.playInGroupsThenInTurn();
    } else if (isSparing && this.wanted !== null) {
      stage.perform(this.wanted);
    } else {
      stage.choose(this.wanted);
    }
    this.zone.run(() => {
      this.awakeRanks.set(new Set(alive));
      this.currentState.set('awake');
    });
  }

  /**
   * The ranks of those who are on the stage. Without a skin, one stays in his picture; without a picture,
   * there is no place for him.
   */
  private async dressAll(stage: CharacterStage): Promise<number[]> {
    const places = this.settings.places();
    const cast = untracked(this.settings.cast);
    const dressed = cast.map(async ({ mcUuid, loadStory }, rank) => {
      if (!mcUuid || !places[rank].hasPicture) {
        return [];
      }
      try {
        const story = await loadStory();
        const guests = story.animation.guests ?? [];
        await stage.add(
          rank,
          story,
          this.filesOf(mcUuid),
          guests.map((guest) => this.filesOf(guest.mcUuid)),
        );
        return [rank];
      } catch {
        return [];
      }
    });
    return (await Promise.all(dressed)).flat();
  }

  private filesOf(mcUuid: string): OutfitFiles {
    return {
      outfit: this.archiveFile(playerOutfitFile(mcUuid)),
      skin: this.archiveFile(playerSkinFile(mcUuid)),
      cape: this.archiveFile(playerCapeFile(mcUuid)),
    };
  }

  private onPlay(rank: number, caption: string | null) {
    if (caption) {
      this.current.set({ rank, caption });
    } else if (this.current()?.rank === rank) {
      this.current.set(null);
    }
  }

  private followLayout(stage: CharacterStage, life: Life) {
    const host = this.settings.host();
    const measure = () => {
      const { clientWidth: width, clientHeight: height } = host;
      stage.resize({ width, height }, this.settings.places());
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    life.onEnd(() => observer.disconnect());
  }

  /** Neither below the window nor in a hidden tab. */
  private runOnlyWhenSeen(stage: CharacterStage, life: Life) {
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
    observer.observe(this.settings.scene());
    life.onEnd(() => observer.disconnect());
    life.listen(document, 'visibilitychange', update);
    update();
  }

  private followPointer(
    stage: CharacterStage,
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
