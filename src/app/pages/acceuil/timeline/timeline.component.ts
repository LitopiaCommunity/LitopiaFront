import { Component } from '@angular/core';

import { articles } from './season.data';

export interface TimelineArticle {
  /** Its fiche in the archive. */
  season: string;
  title: string;
  displayDate: string;
  datetime: string;
  description: string;
  image: string;
}

@Component({
  selector: 'app-timeline',
  standalone: false,
  templateUrl: './timeline.component.html',
  styleUrls: ['./timeline.component.scss', './timeline.theme.component.scss'],
})
export class TimelineComponent {
  articles: TimelineArticle[] = articles;
}
