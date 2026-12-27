import { Component, ElementRef, inject, input } from '@angular/core';

/** A titled part of a fiche. The layout lists it in its table of contents. */
@Component({
  selector: 'app-fiche-section',
  templateUrl: './fiche-section.component.html',
  styleUrl: './fiche-section.component.scss',
})
export class FicheSectionComponent {
  /** The end of the address that leads to it: « histoire » for #histoire. */
  readonly anchor = input.required<string>();
  readonly title = input.required<string>();

  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
}
