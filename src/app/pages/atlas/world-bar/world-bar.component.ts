import { NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  ElementRef,
  input,
  model,
  viewChild,
} from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { atlasPath, LIST_PATHS } from '../../../archive/fiche-path';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { WorldSlot } from './world-slots';

/**
 * The worlds side by side, as the items at the bottom of the screen of the game. Those whose map is lost are
 * grey, and lead to their places in circles.
 */
@Component({
  selector: 'app-world-bar',
  imports: [ArchiveImageComponent, NgTemplateOutlet, RouterLink],
  templateUrl: './world-bar.component.html',
  styleUrl: './world-bar.component.scss',
})
export class WorldBarComponent {
  readonly slots = input.required<readonly WorldSlot[]>();
  /** The id of the world that is shown. */
  readonly current = input.required<string>();
  /** What the address of the next world keeps, without a new step in the history. */
  readonly query = input<Params | null>(null);
  /** Over the map that takes the whole window of a computer: its button leaves only itself. */
  readonly isFoldable = input(false);
  readonly isFolded = model(false);

  private readonly band = viewChild.required<ElementRef<HTMLElement>>('band');

  protected readonly atlasPath = atlasPath;
  protected readonly circlesPath = LIST_PATHS.circles;
  protected readonly colors = SEASON_COLORS;

  constructor() {
    // Only the bar moves: scrollIntoView() would move the page too
    afterRenderEffect(() => {
      const index = this.slots().findIndex(({ id }) => id === this.current());
      const band = this.band().nativeElement;
      const slot = band.children[index];
      if (slot instanceof HTMLElement && band.scrollWidth > band.clientWidth) {
        band.scrollLeft =
          slot.offsetLeft - (band.clientWidth - slot.offsetWidth) / 2;
      }
    });
  }

  protected nameOf({ name, state }: WorldSlot): string {
    return state === 'live' ? `${name} : la carte en direct` : name;
  }
}
