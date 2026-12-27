import { Component, computed, ElementRef, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlaceSeason } from '../../../apis/archive-api';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { BannerImageComponent } from '../../../archive/components/banner-image/banner-image.component';
import { MomentListComponent } from '../../../archive/components/moment-list/moment-list.component';
import { fichePath } from '../../../archive/fiche-path';
import { typeset } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';
import { Level } from '../../../archive/level';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { ChapterEventsComponent } from '../chapter-events/chapter-events.component';
import {
  addedCount,
  chapterDates,
  chapterFigures,
  chapterMoments,
  chapterNumber,
  coverMedia,
  SeasonChapter,
} from '../story';

/** One season of the story: its large picture, its summary, then its great moments one by one. */
@Component({
  selector: 'app-chapter',
  imports: [
    BadgeComponent,
    BannerImageComponent,
    ChapterEventsComponent,
    MomentListComponent,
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
  readonly moments = computed(() => chapterMoments(this.chapter()));
  readonly added = computed(() => addedCount(this.level(), this.chapter()));
  readonly seasonColor = computed(
    () => SEASON_COLORS[this.chapter().id as PlaceSeason],
  );

  protected readonly ofWorld = ofWorld;
  protected readonly typeset = typeset;
}
