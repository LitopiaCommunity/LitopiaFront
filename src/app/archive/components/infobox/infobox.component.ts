import { Component, computed, input, signal } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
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

/** On a phone, the number of facts shown before « Tout voir ». */
const FIRST_FACTS = 3;

/** The short facts of a fiche. What is written between the tags comes under them. */
@Component({
  selector: 'app-infobox',
  imports: [CopyButtonComponent, FicheLinkComponent],
  templateUrl: './infobox.component.html',
  styleUrl: './infobox.component.scss',
})
export class InfoboxComponent {
  readonly facts = input.required<readonly Fact[]>();

  readonly knownFacts = computed(() =>
    this.facts().filter(({ text, fiches }) => !!text || !!fiches?.length),
  );
  readonly hasMore = computed(() => this.knownFacts().length > FIRST_FACTS);
  readonly expanded = signal(false);

  protected readonly firstFacts = FIRST_FACTS;
}
