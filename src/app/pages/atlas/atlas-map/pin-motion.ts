import { Motion } from '../../../motion/motion.service';

interface Point {
  x: number;
  y: number;
}

/** What a pin is about to look like, in pixels on the screen. */
export interface PinLook {
  element: HTMLElement;
  /** The middle of its icon. */
  x: number;
  y: number;
  side: number;
  /** False under the number of a group, or when its layer has just been turned off. */
  isShown: boolean;
  /** The number that it comes out of, or goes under. Null: it grows and shrinks where it is. */
  home: Point | null;
  /** Out of the screen, it changes at once. */
  isInSight: boolean;
}

/** In milliseconds. */
export const PIN_MOTION = 320;
/** How small an icon is when it appears, and just before it goes. */
const SMALLEST = 0.3;
/** In pixels: during a flight, a number can already be far from the pins that it held. */
const FARTHEST_HOME = 160;

/**
 * Moves the icons of the pins from what they look like to what they become: they come out of a number, go
 * under it, or change of size. Only their icon moves: the pin itself is where the engine puts it, and is
 * measured there.
 */
export class PinMotion {
  private looks = new WeakMap<HTMLElement, string>();
  private readonly running = new WeakMap<HTMLElement, Animation>();

  constructor(private readonly motion: Motion) {}

  /** They all appear again. */
  forget() {
    this.looks = new WeakMap();
  }

  /**
   * To be called before the styles of the pins change: it reads where the icons are.
   * @returns what starts the movements, once the styles have changed
   */
  prepare(looks: readonly PinLook[]): () => void {
    const isAllowed = this.motion.isAllowed();
    const starts = looks.flatMap((look) => {
      const previous = this.looks.get(look.element);
      const current = keyOf(look);
      this.looks.set(look.element, current);
      const isStill =
        previous === current ||
        (!look.isShown && (previous ?? HIDDEN) === HIDDEN);
      const icon = look.element.querySelector<HTMLElement>(':scope > i');
      if (isStill || !icon || !isAllowed || !look.isInSight) {
        return [];
      }
      const away = { ...awayFrom(look), opacity: 0 };
      const from = this.stateOf(icon, look, (previous ?? HIDDEN) !== HIDDEN);
      return [{ icon, from: from ?? away, to: look.isShown ? IN_PLACE : away }];
    });
    return () => {
      for (const { icon, from, to } of starts) {
        this.play(icon, from, to);
      }
    };
  }

  /** Where the icon is now, maybe in the middle of a movement. Null: nowhere. */
  private stateOf(
    icon: HTMLElement,
    { x, y, side }: PinLook,
    wasShown: boolean,
  ): IconState | null {
    const isMoving = this.running.get(icon)?.playState === 'running';
    if (!wasShown && !isMoving) {
      return null;
    }
    const { left, top, width, height } = icon.getBoundingClientRect();
    return {
      x: left + width / 2 - x,
      y: top + height / 2 - y,
      scale: width / side,
      opacity: isMoving ? Number(getComputedStyle(icon).opacity) : 1,
    };
  }

  private play(icon: HTMLElement, from: IconState, to: IconState) {
    this.running.get(icon)?.cancel();
    this.running.set(
      icon,
      icon.animate([keyframe(from), keyframe(to)], {
        duration: PIN_MOTION,
        easing: this.motion.easing('--motion-ease'),
      }),
    );
  }
}

/** From the place and the size that its styles give to the icon. */
interface IconState extends Point {
  scale: number;
  opacity: number;
}

const IN_PLACE: IconState = { x: 0, y: 0, scale: 1, opacity: 1 };
const HIDDEN = 'hidden';

/** Not its place: the camera moves all the pins. */
function keyOf({ isShown, side }: PinLook): string {
  return isShown ? String(side) : HIDDEN;
}

function awayFrom({ home, x, y }: PinLook): Omit<IconState, 'opacity'> {
  const offset = home && { x: home.x - x, y: home.y - y };
  const isNear =
    offset !== null && Math.hypot(offset.x, offset.y) < FARTHEST_HOME;
  return { ...(isNear ? offset : { x: 0, y: 0 }), scale: SMALLEST };
}

function keyframe({ x, y, scale, opacity }: IconState): Keyframe {
  return {
    transform: `translate(${x}px, ${y}px) scale(${scale})`,
    opacity,
    // Its pin is hidden as soon as it goes under a number
    visibility: 'visible',
  };
}
