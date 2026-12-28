import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ArchiveImageComponent } from '../../../../archive/components/archive-image/archive-image.component';
import { PlayerHeadComponent } from '../../../../archive/components/player-head/player-head.component';
import { injectUnfold } from '../../../../archive/components/unfold';
import { fichePath } from '../../../../archive/fiche-path';
import { typeset } from '../../../../archive/french-text';
import { LinkedItem } from '../sheet-details';

/** A few others are not worth a button. */
const FOLD_FROM = 14;
const MAX_SHOWN = 10;

/** The fiches that go with the one of the sheet, side by side: their picture, their name, what they are for it. */
@Component({
  selector: 'app-linked-list',
  imports: [ArchiveImageComponent, PlayerHeadComponent, RouterLink],
  templateUrl: './linked-list.component.html',
  styleUrl: './linked-list.component.scss',
})
export class LinkedListComponent {
  readonly items = input.required<readonly LinkedItem[]>();

  // Another fiche starts again folded
  readonly expanded = linkedSignal({
    source: this.items,
    computation: () => false,
  });
  readonly isFolded = computed(
    () => !this.expanded() && this.items().length > FOLD_FROM,
  );
  protected readonly tiles = computed(() =>
    this.items().map(({ fiche, detail }) => ({
      fiche,
      detail,
      path: fichePath(fiche.type, fiche.slug),
    })),
  );

  protected readonly maxShown = MAX_SHOWN;
  protected readonly typeset = typeset;
  protected readonly unfold = injectUnfold();
}
