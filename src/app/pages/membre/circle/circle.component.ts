import { Component, computed, input, linkedSignal } from '@angular/core';
import { BadgeComponent } from '../../../archive/components/badge/badge.component';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../../../archive/components/player-head/player-head.component';
import { injectUnfold } from '../../../archive/components/unfold';
import { typeset } from '../../../archive/french-text';
import { PLAYER_LINKS } from '../../../archive/labels';
import { RevealDirective } from '../../../motion/reveal.directive';
import { CircleGroup } from '../circle';

/** Above this number of links, only the first ones of each type are shown. */
const FOLD_FROM = 10;
const MAX_BY_TYPE = 4;

/** The players around a player, with what links them. */
@Component({
  selector: 'app-member-circle',
  imports: [
    BadgeComponent,
    FicheLinkComponent,
    PlayerHeadComponent,
    RevealDirective,
  ],
  templateUrl: './circle.component.html',
  styleUrl: './circle.component.scss',
})
export class CircleComponent {
  readonly groups = input.required<readonly CircleGroup[]>();

  readonly count = computed(() =>
    this.groups().reduce((sum, { links }) => sum + links.length, 0),
  );
  readonly expanded = linkedSignal({
    source: this.groups,
    computation: () => false,
  });
  readonly isFolded = computed(
    () =>
      !this.expanded() &&
      this.count() > FOLD_FROM &&
      this.groups().some(({ links }) => links.length > MAX_BY_TYPE),
  );

  protected readonly titles = PLAYER_LINKS;
  protected readonly maxByType = MAX_BY_TYPE;
  protected readonly unfold = injectUnfold();
  protected readonly typeset = typeset;
}
