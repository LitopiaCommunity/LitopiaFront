import { booleanAttribute, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { ficheDate, machineDate } from '../../dates';
import { fichePath } from '../../fiche-path';
import { counted, withNoBreakSpaces } from '../../french-text';
import { isShownAt, Level } from '../../level';
import { eventRef, RefTable } from '../../refs';
import { SEASON_COLORS } from '../../season-colors';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { FichePreviewDirective } from '../fiche-preview/fiche-preview.directive';

/**
 * Events along a vertical line, in the order given. Those beyond the chosen level are
 * only named, in a closed list: every event of the view stays in the page.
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
  /** One line per event, without its summary nor its image. */
  readonly compact = input(false, { transform: booleanAttribute });
  /** The refs of the view, when the events come from several seasons: each one then names its own. */
  readonly seasons = input<RefTable>();

  readonly shown = computed(() =>
    this.events().filter((event) => isShownAt(this.level(), event)),
  );
  readonly others = computed(() =>
    this.events().filter((event) => !isShownAt(this.level(), event)),
  );
  readonly othersTitle = computed(
    () => `Et aussi ${counted(this.others().length, 'événement')}`,
  );

  protected readonly eventRef = eventRef;
  protected readonly colors = SEASON_COLORS;
  protected readonly ficheDate = ficheDate;
  protected readonly machineDate = machineDate;
  protected readonly withNoBreakSpaces = withNoBreakSpaces;

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }
}
