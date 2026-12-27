import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef } from '../../../apis/archive-api';
import { formatNumber } from '../../french-text';
import { CopyButtonComponent } from '../copy-button/copy-button.component';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';

/** One line of the infobox. A fact that is not known is not shown. */
export interface Fact {
  label: string;
  text?: string | null;
  /** The fiches to link, after the text. */
  fiches?: readonly FicheRef[];
  /** Adds a button that copies this text. */
  copy?: string | null;
}

/** A number written large. A click leads to the section that lists what it counts. */
export interface Figure {
  count: number;
  /** « joueurs » */
  label: string;
  anchor: string;
}

/** On a phone, the number of facts shown before « Tout voir ». */
const FIRST_FACTS = 3;

/** The short facts of a fiche. What is written between the tags comes under them. */
@Component({
  selector: 'app-infobox',
  imports: [CopyButtonComponent, FicheLinkComponent, RouterLink],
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
  readonly expanded = signal(false);

  protected readonly firstFacts = FIRST_FACTS;
  protected readonly formatNumber = formatNumber;
}
