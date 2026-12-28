import { Frame, headSide, onScreen, View } from './network-camera';
import { NetworkPlayer } from './network-view';

/** Where the name of a head is written. */
export type NamePlace = 'below' | 'above';

/** In pixels, for the letters of network-graph.component.scss. */
const LETTER_WIDTH = 7.5;
const NAME_HEIGHT = 17;

interface Rectangle {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/**
 * The names that have room, on a screen that cannot hold them all: those of `wanted`, in their order. A name
 * covers neither a head that is shown nor another name; those of `sure` are written in any case.
 */
export function placeNames(
  players: readonly NetworkPlayer[],
  wanted: readonly number[],
  sure: ReadonlySet<number>,
  view: View,
  frame: Frame,
): Map<number, NamePlace> {
  const heads = new Map<number, Rectangle>();
  for (const rank of wanted) {
    const { x, y } = onScreen(players[rank], view, frame);
    const half = headSide(players[rank].size, frame, view.zoom) / 2;
    const isInFrame =
      Math.abs(x) < frame.width / 2 + half &&
      Math.abs(y) < frame.height / 2 + half;
    if (isInFrame) {
      heads.set(rank, {
        left: x - half,
        right: x + half,
        top: y - half,
        bottom: y + half,
      });
    }
  }

  const places = new Map<number, NamePlace>();
  const written: Rectangle[] = [];
  for (const [rank, head] of heads) {
    const half = (players[rank].name.length * LETTER_WIDTH) / 2;
    const middle = (head.left + head.right) / 2;
    const choices: [NamePlace, number][] = [
      ['below', head.bottom],
      ['above', head.top - NAME_HEIGHT],
    ];
    const free = choices.find(([, top]) => {
      const name = around(middle, half, top);
      return (
        Math.abs(middle) + half < frame.width / 2 &&
        top > -frame.height / 2 &&
        top + NAME_HEIGHT < frame.height / 2 &&
        !written.some((other) => touch(name, other)) &&
        ![...heads].some(([other, at]) => other !== rank && touch(name, at))
      );
    });
    const place = free ?? (sure.has(rank) ? choices[0] : null);
    if (place) {
      places.set(rank, place[0]);
      written.push(around(middle, half, place[1]));
    }
  }
  return places;
}

function around(middle: number, half: number, top: number): Rectangle {
  return {
    left: middle - half,
    right: middle + half,
    top,
    bottom: top + NAME_HEIGHT,
  };
}

function touch(a: Rectangle, b: Rectangle): boolean {
  return (
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  );
}
