import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EventCard } from '../../../apis/archive-api';
import { FichePreviewDirective } from '../../../archive/components/fiche-preview/fiche-preview.directive';
import { fichePath } from '../../../archive/fiche-path';
import { Level, LEVELS } from '../../../archive/level';
import { eventRef } from '../../../archive/refs';
import { SEASON_COLORS } from '../../../archive/season-colors';
import { TimelineStep } from './group-timeline';

/**
 * The events and the steps of a group along a vertical line. Those beyond the chosen level, or
 * beyond `max`, are in a closed list: all of them stay in the page.
 */
@Component({
  selector: 'app-group-timeline',
  imports: [FichePreviewDirective, NgTemplateOutlet, RouterLink],
  templateUrl: './group-timeline.component.html',
  styleUrl: './group-timeline.component.scss',
})
export class GroupTimelineComponent {
  readonly steps = input.required<readonly TimelineStep[]>();
  readonly level = input<Level>('tout');
  readonly max = input(Infinity);

  readonly shown = computed(() => {
    const last = LEVELS.find(({ level }) => level === this.level());
    return this.steps()
      .filter(({ level }) => !last || level <= last.lastPriority)
      .slice(0, this.max());
  });
  readonly others = computed(() => {
    const shown = new Set(this.shown());
    return this.steps().filter((step) => !shown.has(step));
  });

  protected readonly eventRef = eventRef;

  protected colorOf({ season }: TimelineStep): string {
    return SEASON_COLORS[season];
  }

  protected pathOf(event: EventCard): string {
    return fichePath('event', event.slug);
  }
}
