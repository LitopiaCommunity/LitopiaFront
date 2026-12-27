import { Component, computed, ElementRef, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard, PlaceSeason } from '../../../apis/archive-api';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { BannerImageComponent } from '../../../archive/components/banner-image/banner-image.component';
import { ficheDate, machineDate } from '../../../archive/dates';
import { fichePath } from '../../../archive/fiche-path';
import { typeset } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';
import { Level } from '../../../archive/level';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { RevealDirective } from '../../../motion/reveal.directive';
import { ChapterEventsComponent } from '../chapter-events/chapter-events.component';
import {
  addedCount,
  chapterDates,
  chapterFigures,
  chapterNumber,
  coverMedia,
  picturedMoments,
  SeasonChapter,
} from '../story';

/** Up to this number, the moments are beside their picture, under the summary. */
const FEW_MOMENTS = 2;

/** One season of the story: its large picture, then its summary beside its great moments. */
@Component({
  selector: 'app-chapter',
  imports: [
    ArchiveImageComponent,
    BadgeComponent,
    BannerImageComponent,
    ChapterEventsComponent,
    RevealDirective,
    RouterLink,
  ],
  templateUrl: './chapter.component.html',
  styleUrl: './chapter.component.scss',
  host: { '[style.--season-color]': 'seasonColor()' },
})
export class ChapterComponent {
  readonly chapter = input.required<SeasonChapter>();
  readonly level = input.required<Level>();
  /** The first chapter is in sight as soon as the page opens. */
  readonly first = input(false);

  readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  readonly cover = computed(() => {
    const { id, image } = this.chapter();
    return image && [coverMedia(id, image)];
  });
  readonly number = computed(() => chapterNumber(this.chapter()));
  readonly dates = computed(() => chapterDates(this.chapter()));
  readonly figures = computed(() => chapterFigures(this.chapter()));
  readonly path = computed(() => fichePath('season', this.chapter().slug));
  readonly moments = computed(() => this.chapter().events);
  readonly pictured = computed(() => picturedMoments(this.chapter()));
  readonly added = computed(() => addedCount(this.level(), this.chapter()));
  readonly seasonColor = computed(
    () => SEASON_COLORS[this.chapter().id as PlaceSeason],
  );

  protected readonly fewMoments = FEW_MOMENTS;
  protected readonly ficheDate = ficheDate;
  protected readonly machineDate = machineDate;
  protected readonly ofWorld = ofWorld;
  protected readonly typeset = typeset;

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }
}
