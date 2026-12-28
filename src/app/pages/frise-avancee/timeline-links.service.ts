import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import {
  TIMELINE_LINKS_PATH,
  TimelineLinks,
} from '../../archive/timeline-links';
import { RecentViews } from '../../archive/recent-views.service';
import { LinkTable } from './timeline-choice';

/** Who, where and with which pictures each event happened. Only for the browser: the server gives it. */
@Injectable({ providedIn: 'root' })
export class TimelineLinksService {
  private readonly http = inject(HttpClient);
  private readonly recent = inject(RecentViews);

  load(): Observable<LinkTable> {
    return this.recent.get('timeline-links', () =>
      this.http
        .get<TimelineLinks>(TIMELINE_LINKS_PATH)
        .pipe(map((links) => new LinkTable(links))),
    );
  }
}
