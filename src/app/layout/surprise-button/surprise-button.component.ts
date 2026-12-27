import { Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { SITE_SEARCH } from '../site-search';

/** The die keeps rolling at least this long, in milliseconds: one must see it. */
const ROLL_TIME = 500;

/** « Surprends-moi »: a fiche at random. Nothing while the search is not plugged in. */
@Component({
  selector: 'app-surprise-button',
  imports: [MatIconModule],
  templateUrl: './surprise-button.component.html',
  styleUrl: './surprise-button.component.scss',
})
export class SurpriseButtonComponent {
  protected readonly search = inject(SITE_SEARCH);
  readonly isRolling = signal(false);

  /** The time that the archive takes to answer becomes the roll of a die. */
  protected async roll() {
    if (!this.search || this.isRolling()) {
      return;
    }
    this.isRolling.set(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, ROLL_TIME));
      await this.search.openRandomFiche();
    } finally {
      this.isRolling.set(false);
    }
  }
}
