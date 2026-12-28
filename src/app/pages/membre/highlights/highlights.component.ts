import { Component, computed, input } from '@angular/core';
import { typeset } from '../../../archive/french-text';

/** Of the moments that the fiches of the seasons keep, how many name a player: a block for each, his in gold. */
@Component({
  selector: 'app-member-highlights',
  templateUrl: './highlights.component.html',
  styleUrl: './highlights.component.scss',
})
export class HighlightsComponent {
  readonly name = input.required<string>();
  readonly count = input.required<number>();
  readonly total = input.required<number>();

  /** Around the number, that is in bold: « Dreidro était là pour 21 des 84 moments… » */
  protected readonly after = computed(() =>
    typeset(
      ` des ${this.total()} moments que retiennent les fiches de saison.`,
    ),
  );
}
