import { PlaceSeason } from '../../../apis/archive-api';
import { typeset } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import {
  Crowd,
  Detail,
  MAX_TITLE_WIDTH,
  Placed,
  TextWidths,
  TITLE_START,
} from '../timeline-layout';
import { bold, FONTS } from './title-width';

/**
 * Draws the blocks of the events, with their titles or not. From far away there are hundreds of them, and all
 * of them move at each step of a zoom: as elements of the page, a phone could not follow.
 */

/** What there is to draw, and where the window is over it. */
export interface Scene {
  items: readonly Placed[];
  crowds: readonly Crowd[];
  /** In pixels of the drawing, what is at the left edge of the canvas. */
  left: number;
  width: number;
  height: number;
  /** The ids of the event whose sheet is open, and of the one under the pointer. */
  chosen: string | null;
  hovered: string | null;
}

interface Palette {
  text: string;
  soft: string;
  edge: string;
  plate: string;
}

/** The side of a block, by the level of its event. The first level has a line of its own, above. */
const SIDES: Record<number, number> = { 1: 12, 2: 11, 3: 8, 4: 6 };
/** The middle of a block, from the day of its event and from the top of its line. */
const BLOCK_X = 6;
const BLOCK_Y = 7;
const TITLE_BLOCK_Y = { titles: 10, dates: 12 };
const DATE_Y = 29;
const GOLD = '#f5b82e';
/** Behind a title: the lines of the axis do not cross its letters. */
const PLATE = 0.72;
const CROWD_FONT = '600 11px Poppins, sans-serif';

/** In milliseconds: a block that comes is put down, in steps. */
const PUT_DOWN = 200;
const STEPS = 5;
const FALL = 10;
/** The first ones come one after the other, from the first year to the last one. */
const OPENING = 900;

export class EventPainter {
  private readonly context: CanvasRenderingContext2D | null;
  private palette: Palette = { text: '', soft: '', edge: '', plate: '' };
  private readonly titles = new Map<string, string>();
  /** When each block has come. */
  private births = new Map<string, number>();
  private isOpening = true;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly widths: () => TextWidths,
    private readonly isMoving: () => boolean,
  ) {
    this.context = canvas.getContext?.('2d') ?? null;
  }

  /** The colours of the theme. */
  readColors() {
    const style = getComputedStyle(this.canvas);
    this.palette = {
      text: style.getPropertyValue('--litopia-text'),
      soft: style.getPropertyValue('--litopia-text-soft'),
      edge: style.getPropertyValue('--pixel-edge'),
      plate: style.getPropertyValue('--litopia-card'),
    };
  }

  /** The letters have come: the titles are cut again. */
  forgetTitles() {
    this.titles.clear();
  }

  /** @returns true while something is still coming down: to be drawn again */
  draw(scene: Scene, now: number): boolean {
    const { context, canvas } = this;
    if (!context) {
      return false;
    }
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(scene.width * ratio);
    const height = Math.round(scene.height * ratio);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, scene.width, scene.height);
    context.textBaseline = 'middle';

    const births = new Map<string, number>();
    // Asked once: there are hundreds of blocks in a frame
    const isMoving = this.isMoving();
    let isComing = false;
    let raised: Placed | null = null;
    for (const item of scene.items) {
      const born =
        this.births.get(item.key) ??
        now +
          (this.isOpening
            ? (OPENING * (item.x - scene.left)) / Math.max(1, scene.width)
            : 0);
      births.set(item.key, born);
      const { id } = item.event;
      if (id === scene.chosen || id === scene.hovered) {
        raised = item;
        continue;
      }
      const age = isMoving ? (now - born) / PUT_DOWN : 1;
      if (age < 1) {
        isComing = true;
      }
      if (age >= 0) {
        const left = Math.max(0, 1 - Math.floor(age * STEPS) / STEPS);
        this.drawEvent(context, item, scene, left, false);
      }
    }
    // Over its neighbours
    if (raised) {
      this.drawEvent(context, raised, scene, 0, true);
    }
    this.births = births;
    if (scene.items.length > 0) {
      this.isOpening = false;
    }

    context.globalAlpha = 1;
    context.font = CROWD_FONT;
    context.fillStyle = this.palette.soft;
    for (const { x, y, count } of scene.crowds) {
      context.fillText(
        `+${count}`,
        Math.round(x - scene.left),
        Math.round(y) + 7,
      );
    }
    return isComing;
  }

  /** @param falling from 1, just born, to 0, at its place */
  private drawEvent(
    context: CanvasRenderingContext2D,
    item: Placed,
    scene: Scene,
    falling: number,
    isRaised: boolean,
  ) {
    const { event, detail, date, growth } = item;
    const x = Math.round(item.x - scene.left);
    const y = Math.round(item.y - falling * FALL);
    const alpha = 1 - falling * 0.7;
    const side = Math.round(SIDES[event.level] * growth) + (isRaised ? 4 : 0);
    const middle =
      y + (detail === 'dots' ? BLOCK_Y * growth : TITLE_BLOCK_Y[detail]);
    if (detail !== 'dots') {
      context.globalAlpha = alpha * (isRaised ? 1 : PLATE);
      context.fillStyle = this.palette.plate;
      context.fillRect(x - 2, y, Math.round(item.width) + 2, item.height);
      if (isRaised) {
        context.fillStyle = GOLD;
        context.fillRect(x - 2, y + item.height, item.width + 2, 2);
      }
    }
    context.globalAlpha = alpha;
    drawBlock(
      context,
      Math.round(x + BLOCK_X * growth - side / 2),
      Math.round(middle - side / 2),
      side,
      isRaised ? GOLD : SEASON_COLORS[event.season as PlaceSeason],
      this.palette.edge,
    );
    if (detail === 'dots') {
      return;
    }
    const font = FONTS[detail];
    context.font = event.level <= 2 ? bold(font) : font;
    context.fillStyle =
      event.level === 4 && !isRaised ? this.palette.soft : this.palette.text;
    const title = this.titleOf(event.title, detail);
    context.fillText(title, x + TITLE_START, middle + 1);
    if (detail === 'dates') {
      context.font = FONTS.date;
      context.fillStyle = this.palette.soft;
      context.fillText(typeset(date), x + TITLE_START, y + DATE_Y);
    }
  }

  /** Cut where its room ends. */
  private titleOf(title: string, detail: Exclude<Detail, 'dots'>): string {
    const key = `${detail}/${title}`;
    let shown = this.titles.get(key);
    if (shown === undefined) {
      const widthOf = this.widths()[detail];
      const room = MAX_TITLE_WIDTH[detail];
      shown = typeset(title);
      if (widthOf(shown) > room) {
        let end = shown.length;
        while (end > 1 && widthOf(shown.slice(0, end).trimEnd() + '…') > room) {
          end--;
        }
        shown = shown.slice(0, end).trimEnd() + '…';
      }
      this.titles.set(key, shown);
    }
    return shown;
  }
}

/** A block in the sun, that comes from the top left. */
function drawBlock(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  side: number,
  color: string,
  edge: string,
) {
  context.fillStyle = edge;
  context.fillRect(x - 1, y - 1, side + 2, side + 2);
  context.fillStyle = color;
  context.fillRect(x, y, side, side);
  if (side < 8) {
    return;
  }
  context.fillStyle =
    side > 8 ? 'rgb(255 255 255 / 55%)' : 'rgb(255 255 255 / 38%)';
  context.fillRect(x, y, side, 2);
  context.fillRect(x, y + 2, 2, side - 2);
  context.fillStyle = 'rgb(0 0 0 / 28%)';
  context.fillRect(x + 2, y + side - 2, side - 2, 2);
  context.fillRect(x + side - 2, y + 2, 2, side - 4);
}

/** Around a block, in pixels: it is small. */
const REACH = 3;

/** What is under a point of the drawing: an event, or those that found no room. */
export function paintedAt(
  x: number,
  y: number,
  items: readonly Placed[],
  crowds: readonly Crowd[],
): Placed | Crowd | null {
  const item = items.find(
    (one) =>
      x >= one.x - REACH &&
      x <= one.x + one.width + REACH &&
      y >= one.y &&
      y <= one.y + one.height + 2,
  );
  return (
    item ??
    crowds.find(
      (crowd) =>
        x >= crowd.x - REACH &&
        x <= crowd.x + 24 &&
        y >= crowd.y &&
        y <= crowd.y + 14,
    ) ??
    null
  );
}
