import { Component, computed, input } from '@angular/core';
import { PlayerLinkType } from '../../../apis/archive-api';

/** Drawn with 9 × 9 blocks, to stay readable when they are tiny. */
const DRAWINGS: Record<PlayerLinkType, string> = {
  // A heart
  amour: `
    .........
    .##...##.
    ####.####
    #########
    #########
    .#######.
    ..#####..
    ...###...
    ....#....`,
  // A house
  famille: `
    ....#....
    ...###...
    ..#####..
    .#######.
    #########
    .#######.
    .##...##.
    .##...##.
    .##...##.`,
  // A smile
  ami: `
    .##...##.
    .##...##.
    .##...##.
    .........
    .........
    ##.....##
    ###...###
    .#######.
    ..#####..`,
  // A pickaxe
  coequipier: `
    .#####...
    ...####..
    .....###.
    ....####.
    ...##.###
    ..##...##
    .##....##
    ##......#
    #.......#`,
  // Two crossed swords
  rival: `
    ##.....##
    ###...###
    .###.###.
    ..#####..
    ...###...
    #.#####.#
    .###.###.
    .##...##.
    #..#.#..#`,
  // A skull
  ennemi: `
    ..#####..
    .#######.
    #########
    #...#...#
    #...#...#
    ####.####
    .#######.
    ..#.#.#..
    ..#.#.#..`,
};

/** The rows of blocks, as a path. */
function pathOf(drawing: string): string {
  return drawing
    .trim()
    .split(/\s+/)
    .flatMap((row, y) =>
      [...row.matchAll(/#+/g)].map(
        ({ index, 0: blocks }) =>
          `M${index} ${y}h${blocks.length}v1h-${blocks.length}z`,
      ),
    )
    .join('');
}

const PATHS = new Map(
  Object.entries(DRAWINGS).map(([type, drawing]) => [type, pathOf(drawing)]),
);

/** The drawing of a type of link, of its colour. The word is always near it, or read in its place. */
@Component({
  selector: 'app-tie-icon',
  template: `<svg viewBox="0 0 9 9" aria-hidden="true">
    <path [attr.d]="path()" />
  </svg>`,
  styles: `
    :host {
      display: block;
      width: 0.9rem;
      height: 0.9rem;
    }

    svg {
      display: block;
      fill: currentColor;
    }
  `,
  host: { '[style.color]': 'color()' },
})
export class TieIconComponent {
  readonly type = input.required<PlayerLinkType>();

  protected readonly path = computed(() => PATHS.get(this.type()));
  protected readonly color = computed(
    () => `var(--litopia-tie-${this.type()})`,
  );
}
