import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import {
  atlasPath,
  FIRST_ATLAS_WORLD,
  LIST_PATHS,
} from '../../../archive/fiche-path';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { RevealDirective } from '../../../motion/reveal.directive';
import { PixelIconComponent } from '../../../pixel/pixel-icon.component';

const { s2, s4, pirate, s5, s6, s7, s8, ultime } = SEASON_COLORS;

/** The seasons and what they hold, as the page of the circles draws them. */
const CIRCLES = [
  { x: 132, y: 78, r: 52, color: s4 },
  { x: 118, y: 66, r: 20, color: s4 },
  { x: 152, y: 92, r: 15, color: s4 },
  { x: 124, y: 104, r: 9, color: s4 },
  { x: 158, y: 58, r: 8, color: s4 },
  { x: 216, y: 52, r: 30, color: s8 },
  { x: 208, y: 46, r: 11, color: s8 },
  { x: 226, y: 62, r: 8, color: s8 },
  { x: 222, y: 118, r: 32, color: s7 },
  { x: 214, y: 112, r: 12, color: s7 },
  { x: 236, y: 126, r: 7, color: s7 },
  { x: 56, y: 46, r: 21, color: s2 },
  { x: 56, y: 46, r: 8, color: s2 },
  { x: 54, y: 108, r: 25, color: pirate },
  { x: 48, y: 104, r: 9, color: pirate },
  { x: 268, y: 84, r: 17, color: s6 },
];

/** Some groups, and what links them. */
const GROUPS = [
  { x: 160, y: 80, r: 17, color: s4 },
  { x: 72, y: 44, r: 12, color: s7 },
  { x: 60, y: 112, r: 12, color: pirate },
  { x: 164, y: 26, r: 10, color: s2 },
  { x: 250, y: 46, r: 13, color: ultime },
  { x: 262, y: 114, r: 12, color: s5 },
  { x: 166, y: 134, r: 10, color: s8 },
];
const TIES = [
  [0, 1],
  [0, 2],
  [0, 3],
  [0, 4],
  [0, 5],
  [0, 6],
  [1, 3],
  [4, 5],
].map(([from, to]) => ({
  x1: GROUPS[from].x,
  y1: GROUPS[from].y,
  x2: GROUPS[to].x,
  y2: GROUPS[to].y,
}));

/** The three ways to look at everything at once: the 3D maps, the circles, the groups. */
@Component({
  selector: 'app-home-ways',
  imports: [
    ArchiveImageComponent,
    PixelIconComponent,
    RevealDirective,
    RouterLink,
  ],
  templateUrl: './home-ways.component.html',
  styleUrl: './home-ways.component.scss',
})
export class HomeWaysComponent {
  /** Of the world that the Atlas opens first: « vignettes/… ». */
  readonly atlasThumb = input<string | null>(null);

  protected readonly atlasPath = atlasPath(FIRST_ATLAS_WORLD);
  protected readonly paths = LIST_PATHS;
  protected readonly circles = CIRCLES;
  protected readonly ties = TIES;
  protected readonly groups = GROUPS.map(({ x, y, r, color }) => ({
    color,
    points: hexagon(x, y, r),
  }));
}

function hexagon(x: number, y: number, r: number): string {
  const side = r * 0.9;
  return [
    [x, y - r],
    [x + side, y - r / 2],
    [x + side, y + r / 2],
    [x, y + r],
    [x - side, y + r / 2],
    [x - side, y - r / 2],
  ]
    .map((point) => point.map((value) => value.toFixed(1)).join(','))
    .join(' ');
}
