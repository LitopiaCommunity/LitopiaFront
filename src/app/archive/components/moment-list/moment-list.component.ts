import { booleanAttribute, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard, Media } from '../../../apis/archive-api';
import { RevealDirective } from '../../../motion/reveal.directive';
import { injectArchiveFile } from '../../archive-file';
import { ficheDate, machineDate } from '../../dates';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { SEASON_COLORS } from '../../season-colors';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { BadgeComponent } from '../badge/badge.component';
import { injectWantsOriginal } from '../banner-image/wants-original';

/** One opens the chapter, another one wakes the reader up: more would become usual. */
const MAX_FEATURES = 2;
/** In pixels: a smaller picture would be blurred. */
const MIN_FEATURE_WIDTH = 1280;

/** A few events told one after the other, each with its large picture, on one side then on the other. */
@Component({
  selector: 'app-moment-list',
  imports: [ArchiveImageComponent, BadgeComponent, RevealDirective, RouterLink],
  templateUrl: './moment-list.component.html',
  styleUrl: './moment-list.component.scss',
})
export class MomentListComponent {
  readonly events = input.required<readonly EventCard[]>();
  /**
   * Along a thread of the colour of the season, that fills as the visitor goes down. On a phone, side by
   * side instead: they slide under the finger. For the main moments of a page, that take its whole width.
   */
  readonly threaded = input(false, { transform: booleanAttribute });

  /** The large pictures of the page: an essential moment that has one can take the whole window. */
  readonly pictures = input<readonly Media[]>([]);

  /** The original file of the picture of the moments that are told in large. */
  readonly features = computed(() => {
    const features = new Map<EventCard, string>();
    for (const event of this.threaded() ? this.events() : []) {
      const picture = this.pictures().find(
        ({ kind, thumb, w }) =>
          kind === 'image' &&
          thumb &&
          thumb === event.thumb &&
          // The archive does not know the size of all of them
          (w ?? MIN_FEATURE_WIDTH) >= MIN_FEATURE_WIDTH,
      );
      if (event.level === 1 && picture && features.size < MAX_FEATURES) {
        features.set(event, picture.src);
      }
    }
    return features;
  });

  /**
   * Two moments that follow each other share a row when neither has a picture, or when both have one and
   * none is essential. Each has its rank in its row.
   */
  readonly halves = computed(() => {
    const halves = new Map<EventCard, 1 | 2>();
    this.events().forEach((event, index, events) => {
      const previous = events[index - 1];
      if (previous && !halves.has(previous) && canShareRow(previous, event)) {
        halves.set(previous, 1).set(event, 2);
      }
    });
    return halves;
  });

  /** Only the computers show it: see the styles. */
  protected readonly wantsOriginal = injectWantsOriginal();
  protected readonly archiveFile = injectArchiveFile();
  protected readonly colors = SEASON_COLORS;
  protected readonly ficheDate = ficheDate;
  protected readonly machineDate = machineDate;
  protected readonly typeset = typeset;

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }
}

function canShareRow(first: EventCard, second: EventCard): boolean {
  return first.thumb || second.thumb
    ? !!first.thumb && !!second.thumb && first.level > 1 && second.level > 1
    : true;
}
