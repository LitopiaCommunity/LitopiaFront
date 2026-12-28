import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { ficheDate, machineDate } from '../../dates';
import { fichePath, LIST_PATHS } from '../../fiche-path';
import { counted, typeset } from '../../french-text';
import { isShownAt, Level } from '../../level';
import { eventRef, RefTable } from '../../refs';
import { SEASON_COLORS } from '../../season-colors';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { FichePreviewDirective } from '../fiche-preview/fiche-preview.directive';

/**
 * Events along a vertical line, in the order given. Those beyond the chosen level, or beyond `max`, are
 * only named, in a closed list. All the events given are in the page; a view with too many of them gives the
 * main ones, says how many are `missing`, and adds those when the visitor opens the list.
 */
@Component({
  selector: 'app-event-list',
  imports: [ArchiveImageComponent, FichePreviewDirective, RouterLink],
  templateUrl: './event-list.component.html',
  styleUrl: './event-list.component.scss',
})
export class EventListComponent {
  readonly events = input.required<readonly EventCard[]>();
  readonly level = input<Level>('tout');
  /** Only shows the first ones, whatever the level. */
  readonly max = input(Infinity);
  /** One line per event, without its summary nor its image. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** The refs of the view, when the events come from several seasons: each one then names its own. */
  readonly seasons = input<RefTable>();

  /** How many events the page has left out of the list. */
  readonly missing = input(0);
  /** They are on their way. */
  readonly loading = input(false);
  /** The visitor has opened the list of the others, and some are missing. */
  readonly wantMissing = output<void>();

  private readonly details =
    viewChild<ElementRef<HTMLDetailsElement>>('details');

  constructor() {
    // The visitor may have opened it before the page was alive
    afterNextRender(() => this.askMissing());
  }

  readonly shown = computed(() =>
    this.events()
      .filter((event) => isShownAt(this.level(), event))
      .slice(0, this.max()),
  );
  readonly others = computed(() =>
    this.events().filter((event) => !this.shown().includes(event)),
  );
  readonly othersTitle = computed(() => {
    const count = this.others().length + this.missing();
    return count === 1
      ? 'Voir l’autre événement'
      : `Voir les ${count} autres événements`;
  });

  protected askMissing() {
    if (this.details()?.nativeElement.open && this.missing() > 0) {
      this.wantMissing.emit();
    }
  }

  protected readonly chronicles = LIST_PATHS.chronicles;
  protected readonly counted = counted;
  protected readonly eventRef = eventRef;
  protected readonly colors = SEASON_COLORS;
  protected readonly ficheDate = ficheDate;
  protected readonly machineDate = machineDate;
  protected readonly typeset = typeset;

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }
}
