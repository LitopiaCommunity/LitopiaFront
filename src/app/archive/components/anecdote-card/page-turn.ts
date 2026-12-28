/**
 * How a page of the book turns. It is cut in upright strips that each lean a little more than the one before:
 * together they bend like paper. Every place is worked out beforehand and only `transform` and `opacity` move,
 * so that the browser plays it alone, without the page being drawn again.
 */

/** Enough for a bend. A page alone is narrower, and for a phone: each strip costs it some time. */
export const STRIPS = 9;
const SINGLE_STRIPS = 6;
const TIMING: KeyframeAnimationOptions = { duration: 600, fill: 'both' };
/** The back of a single page, once it is past the binding. */
const FADE: Keyframe[] = [
  { opacity: 1 },
  { opacity: 1, offset: 0.55 },
  { opacity: 0, offset: 0.85 },
  { opacity: 0 },
];
/** How many moments are worked out: the browser goes straight from one to the next. */
const MOMENTS = 36;
/** The edge that the finger holds leaves first, and the binding follows: the part of the time between them. */
const LEAD = 0.34;
/** How dark a strip gets when it stands up. */
const FRONT_SHADE = 0.42;
const BACK_SHADE = 0.34;
/** A shadow goes further than the page, by this part of its height. */
const SLANT = 0.35;

/** Where a strip is: its edge on the side of the binding, in pixels, and how much it leans, in degrees. */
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

/** What is drawn on the page: the book before and after, and where its pages are in it. */
export interface PageTurn {
  stage: HTMLElement;
  before: HTMLElement;
  after: HTMLElement;
  /** Only one page. Its back is blank, and it fades on its way out: there is nothing on the left. */
  isSingle: boolean;
}

/** In pixels of the book: what surrounds the pages, and stays in place. See book-drawings.mjs. */
const TOP = 16;
const EDGE = 24;
/** On a single page, the binding is at its left. */
const SINGLE_BINDING = 16;

/** Turns the page. It ends when the new one lies flat, for the book itself to take its place. */
export async function turnPage({
  stage,
  before,
  after,
  isSingle,
}: PageTurn): Promise<void> {
  const { offsetWidth: width, offsetHeight: height } = stage;
  const binding = isSingle ? SINGLE_BINDING : width / 2;
  const pageWidth = width - EDGE - binding;
  // Whole pixels: the letters stay sharp from a strip to the next
  const count = isSingle ? SINGLE_STRIPS : STRIPS;
  const stripWidth = Math.ceil(pageWidth / count);

  const copy = (book: HTMLElement, left: number, top: number) => {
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
  stage.style.perspectiveOrigin = `${binding}px 45%`;
  const [rest] = all('.rest');
  if (isSingle) {
    rest.remove();
  } else {
    rest.append(copy(before, 0, 0));
  }
  const blank = before.cloneNode() as HTMLElement;
  const strips = all('.strip');
  strips.splice(count).forEach((strip) => strip.remove());
  strips.forEach((strip, index) => {
    const start = index * stripWidth;
    // It goes a little under the next one, or a line would show between them
    const end = Math.min(start + stripWidth + 1, pageWidth);
    Object.assign(strip.style, {
      left: `${binding}px`,
      top: `${TOP}px`,
      width: `${end - start}px`,
      height: `${height - TOP - EDGE}px`,
    });
    const [front, back] = strip.children;
    front.prepend(copy(before, binding + start, TOP));
    if (isSingle) {
      // The same paper seen from behind
      const paper = copy(blank, -(binding + end), TOP);
      paper.style.transform = 'scaleX(-1)';
      paper.style.transformOrigin = 'left';
      back.prepend(paper);
    } else {
      back.prepend(copy(after, binding - end, TOP));
    }
  });

  const moments = Array.from({ length: MOMENTS + 1 }, (_, index) =>
    leaningStrips(index / MOMENTS, stripWidth, count),
  );
  const play = (element: Element, frame: (moment: Lean[]) => Keyframe) =>
    element.animate(moments.map(frame), TIMING).finished;

  const moves = strips.flatMap((strip, index) => {
    const rise = (moment: Lean[]) => {
      const { angle } = moment[index];
      return (1 - Math.abs(Math.cos((angle * Math.PI) / 180))) ** 0.8;
    };
    const [front, back] = strip.querySelectorAll('.shade');
    const leaving = strip.lastElementChild;
    if (isSingle && leaving) {
      leaving.animate(FADE, TIMING);
    }
    return [
      play(strip, (moment) => {
        const { x, z, angle } = moment[index];
        return {
          transform: `translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${(-angle).toFixed(2)}deg)`,
        };
      }),
      play(front, (moment) => ({ opacity: FRONT_SHADE * rise(moment) })),
      play(back, (moment) => ({ opacity: BACK_SHADE * rise(moment) })),
    ];
  });
  for (const side of ['left', 'right'] as const) {
    const [shadow] = all(`.${side} .shadow`);
    moves.push(
      play(shadow, (moment) => {
        const shadows = shadowsOf(moment, pageWidth);
        return {
          transform: `scaleX(${shadows[side].toFixed(3)})`,
          opacity: between01(shadows.height * 2.5),
        };
      }),
    );
  }
  await Promise.all(moves);
}
