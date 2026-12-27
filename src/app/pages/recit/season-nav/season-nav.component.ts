import {
  afterRenderEffect,
  Component,
  ElementRef,
  input,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlaceSeason } from '../../../apis/archive-api';
import { injectCurrentSection } from '../../../archive/components/fiche-contents/current-section';
import { counted } from '../../../archive/french-text';
import { SEASON_COLORS } from '../../../archive/season-colors';
import type { ChapterComponent } from '../chapter/chapter.component';

/**
 * The way to each season, always in sight: a list beside the chapters, or a band above them on a small
 * screen. It shows which one is being read.
 */
@Component({
  selector: 'app-season-nav',
  imports: [RouterLink],
  templateUrl: './season-nav.component.html',
  styleUrl: './season-nav.component.scss',
})
export class SeasonNavComponent {
  readonly chapters = input.required<readonly ChapterComponent[]>();

  readonly current = injectCurrentSection(this.chapters);

  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');

  protected readonly counted = counted;

  constructor() {
    // Only the band moves: scrollIntoView() would stop the page, that is scrolling
    afterRenderEffect(() => {
      const index = this.chapters().findIndex(
        (chapter) => chapter === this.current(),
      );
      const list = this.list().nativeElement;
      const item = list.children[index] as HTMLElement | undefined;
      if (item && list.scrollWidth > list.clientWidth) {
        list.scrollTo({
          left: item.offsetLeft - (list.clientWidth - item.offsetWidth) / 2,
        });
      }
    });
  }

  protected colorOf(id: string): string | undefined {
    return SEASON_COLORS[id as PlaceSeason];
  }
}
