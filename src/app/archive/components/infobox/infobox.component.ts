import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef } from '../../../apis/archive-api';
import { CountUpDirective } from '../../../motion/count-up.directive';
import { formatNumber, typeset } from '../../french-text';
import { CopyButtonComponent } from '../copy-button/copy-button.component';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';

/** One line of the infobox. A fact that is not known is not shown. */
export interface Fact {
  label: string;
  text?: string | null;
  /** The fiches to link, after the text. */
  fiches?: readonly Pick<FicheRef, 'type' | 'id' | 'slug' | 'name'>[];
  /** Adds a button that copies this text. */
  copy?: string | null;
}

/** A number written large. A click leads to the section that lists what it counts. */
export interface Figure {
  count: number;
  /** « joueurs » */
  label: string;
  /** « dont 6 essentiels » */
  detail?: string;
  anchor: string;
}

/** On a phone, the number of facts shown before « Tout voir ». */
const FIRST_FACTS = 3;

/** The short facts of a fiche. What is written between the tags comes under them. */
@Component({
  selector: 'app-infobox',
  imports: [
    CopyButtonComponent,
    CountUpDirective,
    FicheLinkComponent,
    RouterLink,
  ],
  templateUrl: './infobox.component.html',
  styleUrl: './infobox.component.scss',
})
export class InfoboxComponent {
  readonly facts = input.required<readonly Fact[]>();
  readonly figures = input<readonly Figure[]>([]);

  readonly knownFacts = computed(() =>
    this.facts().filter(({ text, fiches }) => !!text || !!fiches?.length),
  );
  /** A single fact is not worth a button: it is shown with the others. */
  readonly hasMore = computed(() => this.knownFacts().length > FIRST_FACTS + 1);
  // Another fiche starts again folded
  readonly expanded = linkedSignal({
    source: this.facts,
    computation: () => false,
  });

  protected readonly firstFacts = FIRST_FACTS;
  protected readonly formatNumber = formatNumber;
  protected readonly typeset = typeset;
}
