import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import { AtlasPlace, PlaceType } from '../../../../apis/archive-api';
import { counted, typeset } from '../../../../archive/french-text';
import { placeType, placeTypePlural } from '../../../../archive/labels';
import { PixelIconComponent } from '../../../../pixel/pixel-icon.component';
import { PlaceIconComponent } from '../../place-icon/place-icon.component';
import { knownType } from '../../place-icon/place-icons';

/** Up to this many places, their names show at once. */
const FEW = 6;

/** What a number of the map stands for: how many places of each type, then their names. */
@Component({
  selector: 'app-pin-group-card',
  imports: [PixelIconComponent, PlaceIconComponent],
  templateUrl: './pin-group-card.component.html',
  styleUrl: './pin-group-card.component.scss',
  host: {
    role: 'dialog',
    '[attr.aria-label]': 'title()',
    '(keydown.escape)': 'onEscape($event)',
    // The map under it does not move
    '(pointerdown)': '$event.stopPropagation()',
    '(wheel)': '$event.stopPropagation()',
    '(keydown)': '$event.stopPropagation()',
  },
})
export class PinGroupCardComponent {
  /** The most important one first. */
  readonly places = input.required<readonly AtlasPlace[]>();
  /** The town that they are around. */
  readonly town = input<string | null>(null);
  /** Closer, the map would show nothing more. */
  readonly canZoom = input(true);

  readonly zoomed = output<void>();
  readonly placeChosen = output<string>();
  readonly closed = output<void>();

  private readonly heading =
    viewChild.required<ElementRef<HTMLElement>>('heading');

  readonly title = computed(() =>
    counted(this.places().length, 'lieu', 'lieux'),
  );
  /** The most numerous type first. */
  readonly types = computed(() => {
    const types = new Map<PlaceType, AtlasPlace[]>();
    for (const place of this.places()) {
      const type = knownType(place.type);
      types.set(type, [...(types.get(type) ?? []), place]);
    }
    return [...types]
      .map(([type, places]) => ({
        type,
        places,
        label:
          places.length > 1 ? placeTypePlural(type) : placeType(type).label,
      }))
      .sort((a, b) => b.places.length - a.places.length);
  });
  private readonly open = linkedSignal<ReadonlySet<PlaceType>>(
    () =>
      new Set(
        this.places().length <= FEW || this.types().length === 1
          ? this.types().map(({ type }) => type)
          : [],
      ),
  );

  protected readonly typeset = typeset;

  constructor() {
    afterNextRender(() =>
      this.heading().nativeElement.focus({ preventScroll: true }),
    );
  }

  protected isOpen(type: PlaceType): boolean {
    return this.open().has(type);
  }

  protected toggle(type: PlaceType) {
    this.open.update((open) => {
      const next = new Set(open);
      if (!next.delete(type)) {
        next.add(type);
      }
      return next;
    });
  }

  /** The page would close something else too. */
  protected onEscape(event: Event) {
    event.preventDefault();
    event.stopPropagation();
    this.closed.emit();
  }
}
