import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { typeset } from '../../../archive/french-text';
import { PlaceIconComponent } from '../place-icon/place-icon.component';
import { highlighted, linesOf, PlaceLine, PlaceNode } from './place-nodes';

/** The order of the first lines to come, in the wave of a branch that opens. */
const WAVE = 12;

/**
 * The places as a tree that opens, as the files of a computer. The arrows walk in it: right opens a place, then
 * goes inside; left closes it, then goes back to the one that holds it.
 */
@Component({
  selector: 'app-atlas-tree',
  imports: [PlaceIconComponent],
  templateUrl: './atlas-tree.component.html',
  styleUrl: './atlas-tree.component.scss',
})
export class AtlasTreeComponent {
  readonly nodes = input.required<readonly PlaceNode[]>();
  readonly label = input.required<string>();
  readonly isOpen = input.required<(id: string) => boolean>();
  /** The id of the place that the page shows. */
  readonly chosen = input<string | null>(null);
  /** The words to show in the names. */
  readonly search = input('');

  readonly placeChosen = output<string>();
  readonly toggled = output<{ id: string; isOpen: boolean }>();
  /** The place under the mouse or the keyboard; null when it leaves. */
  readonly pointed = output<string | null>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly lines = computed(() =>
    linesOf(this.nodes(), ({ place }) => this.isOpen()(place.id)),
  );
  /** Only one line is reached by Tab: the last one that had the focus, or the chosen one. */
  protected readonly current = linkedSignal<
    { lines: PlaceLine[]; chosen: string | null },
    string | null
  >({
    source: () => ({ lines: this.lines(), chosen: this.chosen() }),
    computation: ({ lines, chosen }, previous) => {
      const wanted =
        previous?.source.chosen === chosen ? previous.value : chosen;
      const isThere = (id: string | null) =>
        lines.some(({ node }) => node.place.id === id);
      return (
        [wanted, chosen].find((id) => id && isThere(id)) ??
        lines.at(0)?.node.place.id ??
        null
      );
    },
  });

  protected readonly typeset = typeset;

  protected partsOf({ place }: PlaceNode) {
    return highlighted(typeset(place.name), this.search());
  }

  /** The lines that a branch has just let out come one after the other. */
  protected delayOf({ position }: PlaceLine): number {
    return Math.min(position, WAVE);
  }

  protected toggle({ node, isOpen }: PlaceLine, event?: Event) {
    event?.stopPropagation();
    this.toggled.emit({ id: node.place.id, isOpen: !isOpen });
  }

  protected onKey(event: KeyboardEvent, line: PlaceLine) {
    if (event.ctrlKey || event.altKey || event.metaKey) {
      return;
    }
    const lines = this.lines();
    const index = lines.indexOf(line);
    const isHolder = line.node.children.length > 0;
    switch (event.key) {
      case 'ArrowDown':
        this.focus(lines[index + 1]);
        break;
      case 'ArrowUp':
        this.focus(lines[index - 1]);
        break;
      case 'Home':
        this.focus(lines[0]);
        break;
      case 'End':
        this.focus(lines.at(-1));
        break;
      case 'ArrowRight':
        if (line.isOpen) {
          this.focus(lines[index + 1]);
        } else if (isHolder) {
          this.toggle(line);
        }
        break;
      case 'ArrowLeft':
        if (line.isOpen) {
          this.toggle(line);
        } else {
          this.focus(
            lines
              .slice(0, index)
              .filter(({ level }) => level === line.level - 1)
              .at(-1),
          );
        }
        break;
      case 'Enter':
      case ' ':
        this.placeChosen.emit(line.node.place.id);
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  private focus(line: PlaceLine | undefined) {
    if (line) {
      this.element
        .querySelector<HTMLElement>(
          `[data-place="${CSS.escape(line.node.place.id)}"]`,
        )
        ?.focus();
    }
  }
}
