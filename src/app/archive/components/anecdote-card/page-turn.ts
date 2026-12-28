/**
 * How a page of the book turns, in pixels: it is cut in upright strips that each lean a little more than the
 * one before, and together they bend like paper. Each strip is seen from above: it shows as many of its
 * columns of dots as it has room for, and rises by whole dots. Nothing is stretched nor slanted: from one
 * image to the next, every dot stays on the grid of the book. The images are all worked out beforehand.
 */

/** Enough for a bend. A page alone has fewer, for a phone: each strip costs it some time. */
export const STRIPS = 12;
const SINGLE_STRIPS = 9;
/** Few images, as in the games: it shows that the page moves from dot to dot. */
const IMAGES = 18;
const TIMING: KeyframeAnimationOptions = { duration: 680, fill: 'both' };
/** Straight to the next image, with nothing between them. */
const JUMP = 'steps(1)';
/** The back of a single page: nothing of the page before is left under it when it fades. */
const FADE: Keyframe[] = [1, 1, 1, 1, 1, 1, 1, 0.66, 0.33, 0].map(
  (opacity) => ({ opacity, easing: JUMP }),
);
/** The edge that the finger holds leaves first, and the binding follows: the part of the time between them. */
const LEAD = 0.34;
/** How dark a strip gets when it stands up, and in how many tones. */
const FRONT_SHADE = 0.42;
const BACK_SHADE = 0.34;
const TONES = 4;
/** What stands up is seen higher, by this part of its height. */
const RISE = 0.075;
/** A shadow goes further than the page, by this part of its height. */
const SLANT = 0.35;

/** Where a strip is: its edge on the side of the binding, in dots, and how much it leans, in degrees. */
export interface Lean {
  x: number;
  z: number;
  angle: number;
}

/** Slow, fast, then slow. */
const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2;
const between01 = (value: number) => Math.min(1, Math.max(0, value));

/** The strips at a moment between 0, flat on the right, and 1, flat on the left. The first one is bound. */
export function leaningStrips(
  time: number,
  stripWidth: number,
  count = STRIPS,
): Lean[] {
  const strips: Lean[] = [];
  let x = 0;
  let z = 0;
  for (let index = 0; index < count; index++) {
    const start = LEAD * (1 - index / (count - 1));
    const angle = 180 * ease(between01((time - start) / (1 - LEAD)));
    strips.push({ x, z, angle });
    x += stripWidth * Math.cos((angle * Math.PI) / 180);
    z += stripWidth * Math.sin((angle * Math.PI) / 180);
  }
  // Where the last one ends
  strips.push({ x, z, angle: 180 });
  return strips;
}

/** How far the shadow goes on each side, from 0, at the binding, to 1, at the edge of the page. */
export function shadowsOf(
  strips: readonly Lean[],
  pageWidth: number,
): { left: number; right: number; height: number } {
  const reach = (side: 1 | -1) =>
    between01(
      Math.max(...strips.map(({ x, z }) => side * x + SLANT * z)) / pageWidth,
    );
  return {
    left: reach(-1),
    right: reach(1),
    height: between01(Math.max(...strips.map(({ z }) => z)) / pageWidth),
  };
}

/** What one sees of a strip, in dots from the binding. */
export interface Slice {
  left: number;
  right: number;
  rise: number;
  isBack: boolean;
  /** Between 0 and 1. */
  shade: number;
}

const inTones = (value: number) => Math.round(value * TONES) / TONES;

/** The strips of a page at a moment, on the grid of dots: there is never a gap between two of them. */
export function slicesAt(
  time: number,
  pageDots: number,
  count = STRIPS,
): Slice[] {
  const strips = leaningStrips(time, pageDots / count, count);
  return strips.slice(0, -1).map(({ x, z, angle }, index) => {
    const next = strips[index + 1];
    const ends = [Math.round(x), Math.round(next.x)];
    const upright = 1 - Math.abs(Math.cos((angle * Math.PI) / 180));
    return {
      left: Math.min(...ends),
      right: Math.max(...ends),
      rise: Math.round(((z + next.z) / 2) * RISE),
      isBack: angle > 90,
      shade: inTones(upright ** 0.8),
    };
  });
}

/** What is drawn on the page: the book before and after, and where its pages are in it. */
export interface PageTurn {
  stage: HTMLElement;
  before: HTMLElement;
  after: HTMLElement;
  /** Only one page. Its back is blank, and it fades on its way out: there is nothing on the left. */
  isSingle: boolean;
  /** The size of a dot of the book, in pixels. */
  dot: number;
}

/** In dots: what surrounds the pages, and stays in place. See book-drawings.mjs. */
const TOP = 5;
const EDGE = 7;
/** On a single page, the binding is at its left. */
const SINGLE_BINDING = 5;

/** Turns the page. It ends when the new one lies flat, for the book itself to take its place. */
export async function turnPage({
  stage,
  before,
  after,
  isSingle,
  dot,
}: PageTurn): Promise<void> {
  const { offsetWidth: width, offsetHeight: height } = stage;
  const top = TOP * dot;
  const binding = isSingle ? SINGLE_BINDING * dot : width / 2;
  const pageDots = Math.round((width - binding) / dot) - EDGE;
  const count = isSingle ? SINGLE_STRIPS : STRIPS;

  const copy = (book: HTMLElement, left: number) => {
    const clone = book.cloneNode(true) as HTMLElement;
    Object.assign(clone.style, {
      position: 'absolute',
      left: `${-left}px`,
      top: `${-top}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    for (const image of clone.querySelectorAll('img')) {
      image.loading = 'eager';
      image.decoding = 'sync';
    }
    return clone;
  };

  const all = (selector: string) => [
    ...stage.querySelectorAll<HTMLElement>(selector),
  ];
  const [rest] = all('.rest');
  if (isSingle) {
    rest.remove();
  } else {
    const page = copy(before, 0);
    page.style.top = '0';
    rest.append(page);
  }

  const images = Array.from({ length: IMAGES + 1 }, (_, index) => ({
    slices: slicesAt(index / IMAGES, pageDots, count),
    shadows: shadowsOf(
      leaningStrips(index / IMAGES, pageDots / count, count),
      pageDots,
    ),
  }));
  type Image = (typeof images)[number];
  const play = (element: Element, frame: (image: Image) => Keyframe) =>
    element.animate(
      images.map((image) => ({ ...frame(image), easing: JUMP })),
      TIMING,
    ).finished;

  const blank = before.cloneNode() as HTMLElement;
  const fronts = all('.front');
  const backs = all('.back');
  [...fronts.splice(count), ...backs.splice(count)].forEach((face) =>
    face.remove(),
  );

  /** One side of a strip: what it lacks of room hides its columns on the side of the next strip. */
  const playFace = (face: HTMLElement, index: number, isBack: boolean) => {
    // Rounded, a strip may take one dot more than it has: it borrows it from the next one, the last one from
    // the one before
    const isLast = index === count - 1;
    const start = Math.round((index * pageDots) / count) - (isLast ? 1 : 0);
    const end = Math.round(((index + 1) * pageDots) / count) + (isLast ? 0 : 1);
    const dots = end - start;
    const faceWidth = dots * dot;
    const from = binding + (isBack ? -start * dot - faceWidth : start * dot);
    Object.assign(face.style, {
      left: `${binding}px`,
      top: `${top}px`,
      width: `${faceWidth}px`,
      height: `${height - top - EDGE * dot}px`,
    });
    if (isBack && isSingle) {
      // The same paper seen from behind
      const paper = copy(blank, -(binding + start * dot + faceWidth));
      paper.style.transform = 'scaleX(-1)';
      paper.style.transformOrigin = 'left';
      face.prepend(paper);
      face.animate(FADE, TIMING);
    } else {
      face.prepend(copy(isBack ? after : before, from));
    }
    // The last one keeps the edge of the page
    const isHeldLeft = isBack === isLast;
    const [shade] = face.querySelectorAll(':scope > .shade');
    return [
      play(face, ({ slices }) => {
        const slice = slices[index];
        const hidden = Math.max(0, dots - (slice.right - slice.left)) * dot;
        const x = isHeldLeft ? slice.left : slice.right - dots;
        return {
          visibility:
            slice.isBack === isBack && slice.right > slice.left
              ? 'visible'
              : 'hidden',
          transform: `translate(${x * dot}px, ${-slice.rise * dot}px)`,
          clipPath: isHeldLeft
            ? `inset(0 ${hidden}px 0 0)`
            : `inset(0 0 0 ${hidden}px)`,
        };
      }),
      play(shade, ({ slices }) => ({
        opacity: (isBack ? BACK_SHADE : FRONT_SHADE) * slices[index].shade,
      })),
    ];
  };

  const moves = [
    ...fronts.flatMap((face, index) => playFace(face, index, false)),
    ...backs.flatMap((face, index) => playFace(face, index, true)),
  ];
  for (const side of ['left', 'right'] as const) {
    const [shadow] = all(`.${side} .shadow`);
    const away = side === 'left' ? 1 : -1;
    moves.push(
      play(shadow, ({ shadows }) => {
        const hidden = Math.round((1 - shadows[side]) * pageDots);
        return {
          transform: `translateX(${away * hidden * dot}px)`,
          opacity: inTones(between01(shadows.height * 2.5)),
        };
      }),
    );
  }
  await Promise.all(moves);
}
