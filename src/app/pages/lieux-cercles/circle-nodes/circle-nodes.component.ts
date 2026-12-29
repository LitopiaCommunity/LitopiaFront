import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { injectArchiveFile } from '../../../archive/archive-file';
import { counted, typeset } from '../../../archive/french-text';
import { placeType } from '../../../archive/labels';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { Family, familyOf } from '../circle-family';
import { outlineOf } from '../circle-canvas/dot-disc';
import { Circle, isLost, pagePath, SIDE } from '../circle-tree';
import { transformOf, View } from '../circle-view';

/** What does not change while the circles move. */
interface Node {
  circle: Circle;
  path: string;
  label: string;
  family: Family | null;
  color: string | null;
  kind: string;
}

/** The picture of a place, in the unit of the circles. */
export interface CirclePicture {
  id: string;
  thumb: string;
  family: Family | null;
  x: number;
  y: number;
  width: number;
  /** Its width, in dots: it is cut in steps. */
  dots: number;
}

/**
 * The circles themselves, hundreds of links in a drawing. They stay where they are: only the group that
 * holds them moves, and nothing here is computed again meanwhile. Once app-circle-canvas has painted them,
 * only the links and the pictures are left here.
 */
@Component({
  selector: 'app-circle-nodes',
  templateUrl: './circle-nodes.component.html',
  styleUrl: './circle-nodes.component.scss',
  host: {
    '[attr.data-only]': 'family()',
    '[class.painted]': 'isPainted()',
  },
})
export class CircleNodesComponent {
  readonly circles = input.required<readonly Circle[]>();
  /** Only drawn: neither links nor names. */
  readonly decor = input<readonly Circle[]>([]);
  readonly pictures = input.required<readonly CirclePicture[]>();
  /** Somebody else shows the circles. */
  readonly isPainted = input(false);
  readonly view = input.required<View>();
  readonly chosen = input<Circle | null>(null);
  /** The only one that Tab reaches: the arrows lead to the others. Null: all of them, without JavaScript. */
  readonly active = input<Circle | null>(null);
  /** The others are dimmed. */
  readonly family = input<Family | null>(null);

  protected readonly nodes = computed(() => this.circles().map(nodeOf));
  protected readonly cuts = computed(() =>
    [...new Set(this.pictures().map(({ dots }) => dots))].map((dots) => ({
      dots,
      outline: outlineOf(dots),
    })),
  );
  protected readonly familyOf = familyOf;
  protected readonly archiveFile = injectArchiveFile();
  protected readonly side = SIDE;

  private readonly group = viewChild.required<ElementRef<SVGGElement>>('group');

  constructor() {
    // Not in the template: sixty times a second, it would look at each circle again
    effect(() =>
      this.group().nativeElement.setAttribute(
        'transform',
        transformOf(this.view()),
      ),
    );
  }
}

function nodeOf(circle: Circle): Node {
  const { kind, name, type, world, children, placeCount } = circle;
  const isLeaf = children.length === 0;
  return {
    circle,
    path: pagePath(circle),
    label: typeset(
      [
        name,
        kind === 'place' && placeType(type).label,
        !isLeaf && counted(placeCount, 'lieu', 'lieux'),
      ]
        .filter(Boolean)
        .join(', '),
    ),
    family: familyOf(type),
    color:
      kind === 'world' && world
        ? ((SEASON_COLORS as Record<string, string>)[world.id] ?? null)
        : null,
    kind: [
      kind === 'world' ? 'world' : isLeaf ? 'leaf' : 'set',
      isLeaf && isLost(circle) && 'lost',
    ]
      .filter(Boolean)
      .join(' '),
  };
}
