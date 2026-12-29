import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlaceIconComponent } from '../../atlas/place-icon/place-icon.component';
import { holdsOthers, ListedPlace } from './listed-place';

/** The branch of the season itself, among those of its places. */
const SEASON = '';

/**
 * All the places of a season, as the folders of a computer: everything is folded at first, and each place that
 * holds others opens by itself. Its name leads to its page, the rest of its line opens it.
 *
 * The page of the server only has the places that hold others, without their icons: hundreds of lines would
 * make it heavy. A branch gets the rest the first time it opens.
 */
@Component({
  selector: 'app-season-places',
  imports: [NgTemplateOutlet, PlaceIconComponent, RouterLink],
  templateUrl: './season-places.component.html',
  styleUrl: './season-places.component.scss',
})
export class SeasonPlacesComponent {
  readonly places = input.required<readonly ListedPlace[]>();

  private readonly element =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  private readonly isReady = signal(false);
  /** The branches that have been opened, even if they are folded again. */
  protected readonly filled = signal<ReadonlySet<string>>(new Set());
  /** Without JavaScript, a season whose places hold nothing would open on nothing. */
  protected readonly canOpen = computed(
    () => this.isReady() || this.places().some(holdsOthers),
  );

  protected readonly season = SEASON;
  protected readonly holdsOthers = holdsOthers;

  constructor() {
    afterNextRender(() => {
      this.isReady.set(true);
      // Those that the visitor has opened before the page came to life
      this.element
        .querySelectorAll<HTMLDetailsElement>('details[open]')
        .forEach(({ dataset }) => this.fill(dataset['branch'] ?? SEASON));
    });
  }

  protected onToggle(event: Event, id: string) {
    if ((event.target as HTMLDetailsElement).open) {
      this.fill(id);
    }
  }

  private fill(id: string) {
    this.filled.update((filled) =>
      filled.has(id) ? filled : new Set([...filled, id]),
    );
  }
}
