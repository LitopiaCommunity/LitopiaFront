import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Dimension } from '../../../apis/archive-api';
import { DIMENSIONS } from '../../../archive/labels';
import { PixelIconComponent } from '../../../pixel/pixel-icon.component';

/** Under the thumb, when the map has taken the whole phone: its places, its dimensions, the other worlds. */
@Component({
  selector: 'app-atlas-dock',
  imports: [PixelIconComponent],
  templateUrl: './atlas-dock.component.html',
  styleUrl: './atlas-dock.component.scss',
  host: { role: 'group', 'aria-label': 'Commandes de la carte' },
})
export class AtlasDockComponent {
  readonly dimensions = input.required<readonly Dimension[]>();
  readonly current = input.required<Dimension | null>();
  readonly isListOpen = input.required<boolean>();
  /** Null: there is no other world to choose. */
  readonly areWorldsOpen = input.required<boolean | null>();

  readonly listAsked = output<void>();
  readonly worldsAsked = output<void>();
  readonly dimensionChosen = output<Dimension>();

  private readonly listButton =
    viewChild.required<ElementRef<HTMLElement>>('listButton');

  protected readonly names = DIMENSIONS;

  /** For someone who has just closed the list. */
  focus() {
    this.listButton().nativeElement.focus({ preventScroll: true });
  }

  protected choose(dimension: string) {
    this.dimensionChosen.emit(dimension as Dimension);
  }
}
