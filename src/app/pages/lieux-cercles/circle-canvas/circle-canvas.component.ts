import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Family, familyOf } from '../circle-family';
import { Frame, sideOf } from '../circle-labels';
import { Circle } from '../circle-tree';
import { View } from '../circle-view';
import {
  CircleState,
  Color,
  lookOf,
  Palette,
  paletteOf,
  standOf,
  dotOf,
} from './circle-look';
import {
  dashDisc,
  discOf,
  DOT,
  DotGrid,
  fillDisc,
  paintDisc,
} from './dot-disc';

/** Where the drawing is, in pixels from the corner of the circles. */
interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * The circles, painted dot by dot like the rest of the site. The dots keep their size whatever the visitor
 * looks at. Only a picture: the links are in app-circle-nodes, that shows its own circles until this one is there.
 */
@Component({
  selector: 'app-circle-canvas',
  template: '<canvas #canvas></canvas>',
  styleUrl: './circle-canvas.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class CircleCanvasComponent {
  /** From the outside to the inside. */
  readonly circles = input.required<readonly Circle[]>();
  /** Over them, and never pointed at. */
  readonly decor = input<readonly Circle[]>([]);
  readonly view = input.required<View>();
  readonly frame = input.required<Frame>();
  readonly chosen = input<Circle | null>(null);
  readonly hovered = input<Circle | null>(null);
  readonly focused = input<Circle | null>(null);
  /** The others are dimmed. */
  readonly family = input<Family | null>(null);

  /** The first time that the circles are there. */
  readonly painted = output<void>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly document = inject(DOCUMENT);
  private readonly canvas =
    viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private readonly box = signal<Box | null>(null, {
    equal: (a, b) =>
      a?.left === b?.left &&
      a?.top === b?.top &&
      a?.width === b?.width &&
      a?.height === b?.height,
  });
  private readonly palette = signal<Palette | null>(null);
  private image?: ImageData;
  private isPainted = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const root = this.document.documentElement;
      // The theme is a class of the page
      const observer = new MutationObserver(() => this.readPalette());
      observer.observe(root, { attributeFilter: ['class'] });
      destroyRef.onDestroy(() => observer.disconnect());
      this.readPalette();
      this.measure();
      if (typeof ResizeObserver !== 'undefined') {
        const sizes = new ResizeObserver(() => this.measure());
        sizes.observe(this.element);
        destroyRef.onDestroy(() => sizes.disconnect());
      }
    });
    effect(() => {
      // What covers the circles can change without the size of the drawing
      this.frame();
      this.measure();
    });
    effect(() => this.paint());
  }

  private measure() {
    const { offsetLeft, offsetTop, clientWidth, clientHeight } = this.element;
    if (clientWidth && clientHeight) {
      this.box.set({
        left: offsetLeft,
        top: offsetTop,
        width: clientWidth,
        height: clientHeight,
      });
    }
  }

  private readPalette() {
    const canvas = this.document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext?.('2d', { willReadFrequently: true });
    if (!context) {
      return;
    }
    const styles = getComputedStyle(this.element);
    // The browser reads any way to write a colour
    const read = (name: string): Color => {
      context.clearRect(0, 0, 1, 1);
      context.fillStyle = styles.getPropertyValue(name).trim();
      context.fillRect(0, 0, 1, 1);
      const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
      return [red, green, blue];
    };
    this.palette.set(paletteOf(read));
  }

  private paint() {
    const [box, palette, view, frame] = [
      this.box(),
      this.palette(),
      this.view(),
      this.frame(),
    ];
    const canvas = this.canvas().nativeElement;
    const context = box && palette && canvas.getContext('2d');
    if (!context) {
      return;
    }
    // One more: the first ones can start before the edge
    const width = Math.ceil(box.width / DOT) + 1;
    const height = Math.ceil(box.height / DOT) + 1;
    if (this.image?.width !== width || this.image.height !== height) {
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${width * DOT}px`;
      canvas.style.height = `${height * DOT}px`;
      this.image = context.createImageData(width, height);
    }
    const dots = new Uint32Array(this.image.data.buffer);
    dots.fill(0);

    const scale = sideOf(frame) / view.width / DOT;
    // Where the drawing starts among the dots: they follow the circles, and the canvas slides under a dot
    const startX = view.x * scale - (frame.width / 2 - box.left) / DOT;
    const startY = view.y * scale - (frame.height / 2 - box.top) / DOT;
    const left = Math.floor(startX);
    const top = Math.floor(startY);
    const slideX = Math.round((left - startX) * DOT);
    const slideY = Math.round((top - startY) * DOT);
    canvas.style.transform = `translate(${slideX}px, ${slideY}px)`;

    this.paintCircles({ dots, width, height }, palette, scale, left, top);
    context.putImageData(this.image, 0, 0);
    if (!this.isPainted) {
      this.isPainted = true;
      this.painted.emit();
    }
  }

  private paintCircles(
    grid: DotGrid,
    palette: Palette,
    scale: number,
    left: number,
    top: number,
  ) {
    const [chosen, hovered, focused, family] = [
      this.chosen(),
      this.hovered(),
      this.focused(),
      this.family(),
    ];
    const discIn = (circle: Circle) => {
      const disc = discOf(circle, scale);
      disc.left -= left;
      disc.top -= top;
      const isSeen =
        disc.left < grid.width &&
        disc.top < grid.height &&
        disc.left + disc.size > 0 &&
        disc.top + disc.size > 0;
      return isSeen ? disc : null;
    };

    const edge = dotOf(palette.edge);
    for (const circle of this.circles()) {
      const stand = circle.kind === 'world' && discIn(circle);
      if (stand) {
        stand.top += standOf(stand.size);
        fillDisc(grid, stand, edge);
      }
    }
    for (const list of [this.circles(), this.decor()]) {
      for (const circle of list) {
        const disc = discIn(circle);
        if (!disc) {
          continue;
        }
        const state: CircleState = {
          isHovered: circle === hovered,
          isChosen: circle === chosen,
          isFocused: circle === focused,
          isDimmed: family !== null && familyOf(circle.type) !== family,
        };
        const { bands, floor, dash } = lookOf(
          circle,
          disc.size,
          palette,
          state,
        );
        paintDisc(grid, disc, bands, floor);
        if (dash) {
          dashDisc(grid, disc, dash.width, dash.color);
        }
      }
    }
  }
}
