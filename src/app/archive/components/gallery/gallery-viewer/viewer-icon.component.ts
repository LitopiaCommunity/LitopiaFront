import { Component, computed, input } from '@angular/core';

/** The colours of the drawings, by letter; a dot is empty. */
const COLOURS: Record<string, string> = {
  k: '#10151b',
  // Grass
  g: '#5fb85a',
  l: '#a5e887',
  d: '#3b8542',
  // Redstone
  r: '#e0524a',
  p: '#ff9d8c',
  m: '#a12e34',
  // Glass
  b: '#6fc3ea',
  w: '#f4fbff',
  c: '#3f8fc0',
  // Wood
  o: '#b9803f',
  n: '#7b4f26',
  // Gold
  y: '#ffd34a',
  h: '#fff0a3',
  a: '#d08f1f',
};

const LENS = [
  '...kkkkkk.....',
  '..kbbbbbbk....',
  '.kbwbbbbbbk...',
  'kbwbb++bbbbk..',
  'kbbbb++bbbbk..',
  'kbbwwwwwwbbk..',
  'kbbwwwwwwbbk..',
  'kbbbb++bbbck..',
  'kbbbb++bbcck..',
  '.kbbbbbbcck...',
  '..kbbbccckok..',
  '...kkkkkkkonk.',
  '..........knnk',
  '...........kk.',
];

const DRAWINGS = {
  previous: [
    '......kk......',
    '.....kgk......',
    '....kglk......',
    '...kglgk......',
    '..kglggkkkkkk.',
    '.kglgggllllldk',
    'kglggggggggddk',
    'kdggggggggdddk',
    '.kdggggddddddk',
    '..kdggdkkkkkk.',
    '...kdgdk......',
    '....kddk......',
    '.....kdk......',
    '......kk......',
  ],
  close: [
    '..............',
    '..kk......kk..',
    '.kprk....kprk.',
    'kprrrk..krrrrk',
    '.kmrrrkkrrrmk.',
    '..kmrrrrrrmk..',
    '...kmrrrrmk...',
    '...kprrrrrk...',
    '..kprrrrrrrk..',
    '.kprrrmkmrrrk.',
    'kprrrmk..kmrrk',
    '.kmmmk....kmk.',
    '..kkk......k..',
    '..............',
  ],
  closer: LENS.map((row) => row.replaceAll('+', 'w')),
  farther: LENS.map((row) => row.replaceAll('+', 'b')),
  larger: [
    'kkkkkk..kkkkkk',
    'khhyyk..kyyyyk',
    'khyyk....kyyak',
    'kyyyyk..kyyyak',
    'kykyyak.kyakak',
    'kk.kak...kk.kk',
    '..............',
    '..............',
    'kk.kk...kk..kk',
    'kykyak.kyykkak',
    'kyyyk...kyyyak',
    'kyyk.....kyyak',
    'kyaaak..kaaaak',
    'kkkkkk..kkkkkk',
  ],
  smaller: [
    '...kkk..kkk...',
    '...khk..kyk...',
    '.kkkyk..kykkk.',
    'khhhyk..kyyyyk',
    'kyyyak..kaaaak',
    'kkkkkk..kkkkkk',
    '..............',
    '..............',
    'kkkkkk..kkkkkk',
    'khhhyk..khyyyk',
    'kaaayk..kyaaak',
    '.kkkyk..kykkk.',
    '...kak..kak...',
    '...kkk..kkk...',
  ],
} satisfies Record<string, string[]>;

export type ViewerIcon = keyof typeof DRAWINGS;

/** A drawing of a button of the viewer: fourteen dots a side, two pixels each. */
@Component({
  selector: 'app-viewer-icon',
  template: `
    <svg viewBox="0 0 14 14" width="28" height="28" aria-hidden="true">
      @for (layer of layers(); track layer.colour) {
        <path [attr.fill]="layer.colour" [attr.d]="layer.dots" />
      }
    </svg>
  `,
  styles: `
    :host,
    svg {
      display: block;
      shape-rendering: crispEdges;
    }
  `,
})
export class ViewerIconComponent {
  readonly name = input.required<ViewerIcon>();

  protected readonly layers = computed(() => layersOf(DRAWINGS[this.name()]));
}

/** One path for each colour, that draws all its dots. */
function layersOf(rows: readonly string[]) {
  const dots = new Map<string, string>();
  rows.forEach((row, y) =>
    [...row].forEach((letter, x) => {
      const colour = COLOURS[letter];
      if (colour) {
        dots.set(colour, `${dots.get(colour) ?? ''}M${x} ${y}h1v1h-1z`);
      }
    }),
  );
  return [...dots].map(([colour, path]) => ({ colour, dots: path }));
}
