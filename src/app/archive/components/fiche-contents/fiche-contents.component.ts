import { Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheSectionComponent } from '../fiche-section/fiche-section.component';
import { injectCurrentSection } from './current-section';

/** The table of contents of a fiche. It shows where the visitor is; on a phone, it is a folded bar. */
@Component({
  selector: 'app-fiche-contents',
  imports: [RouterLink],
  templateUrl: './fiche-contents.component.html',
  styleUrl: './fiche-contents.component.scss',
})
export class FicheContentsComponent {
  readonly sections = input.required<readonly FicheSectionComponent[]>();

  readonly current = injectCurrentSection(this.sections);
  /** Only matters on a phone. */
  readonly open = signal(false);
}
