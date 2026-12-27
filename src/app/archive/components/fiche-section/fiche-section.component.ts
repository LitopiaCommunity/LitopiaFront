import {
  booleanAttribute,
  Component,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { BadgeComponent } from '../badge/badge.component';

/**
 * A titled part of a fiche, in its own panel. The layout lists it in its table of contents.
 * What has `sectionTool` between its tags goes to the right of the title: a choice, a filter.
 */
@Component({
  selector: 'app-fiche-section',
  imports: [BadgeComponent],
  templateUrl: './fiche-section.component.html',
  styleUrl: './fiche-section.component.scss',
})
export class FicheSectionComponent {
  /** The end of the address that leads to it: « histoire » for #histoire. */
  readonly anchor = input.required<string>();
  readonly title = input.required<string>();
  /** Beside the title: a number, a reading time. */
  readonly badge = input<string>();
  /** Without the panel, for what already brings its own. */
  readonly plain = input(false, { transform: booleanAttribute });
  /** On the colour of the season: breaks a long row of panels that look the same. */
  readonly tinted = input(false, { transform: booleanAttribute });

  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}
