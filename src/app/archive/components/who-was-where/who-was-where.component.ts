import {
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { PlaceSeason } from '../../../apis/archive-api';
import { FactionGroup, FactionPlayer } from '../../factions/factions-view';
import { counted, typeset } from '../../french-text';
import { SeasonCard } from '../../season-cards.service';
import { FicheLinkComponent } from '../fiche-link/fiche-link.component';
import { PlayerHeadComponent } from '../player-head/player-head.component';
import { TypeFilterComponent } from '../type-filter/type-filter.component';
import { injectUnfold } from '../unfold';
import { playersOf, seasonChoices, whoSentence } from './who';

/** Above this number, only the first ones are shown: a handful of others is not worth a button. */
const FOLD_FROM = 60;
const MAX_SHOWN = 48;
const MAX_ON_PHONE = 24;

/**
 * « Qui était où »: every player with the group he followed, over the ten years or during a season. His name
 * leads to his fiche, and the group to its own. All of them are in the page, even folded.
 */
@Component({
  selector: 'app-who-was-where',
  imports: [FicheLinkComponent, PlayerHeadComponent, TypeFilterComponent],
  templateUrl: './who-was-where.component.html',
  styleUrl: './who-was-where.component.scss',
})
export class WhoWasWhereComponent {
  readonly players = input.required<readonly FactionPlayer[]>();
  readonly groups = input.required<readonly FactionGroup[]>();
  /** All the seasons, in their order. */
  readonly seasons = input.required<readonly SeasonCard[]>();

  /** Null: all the seasons together. */
  readonly season = signal<PlaceSeason | null>(null);
  readonly choices = computed(() =>
    seasonChoices(this.players(), this.seasons()),
  );
  readonly found = computed(() =>
    playersOf(this.players(), this.groups(), this.season()),
  );
  readonly sentence = computed(() =>
    whoSentence(
      this.found(),
      this.seasons().find(({ id }) => id === this.season()) ?? null,
    ),
  );

  // Another season starts again with its first players
  readonly expanded = linkedSignal({
    source: this.season,
    computation: () => false,
  });
  readonly isFolded = computed(
    () => !this.expanded() && this.found().length > FOLD_FROM,
  );

  protected readonly maxShown = MAX_SHOWN;
  protected readonly maxOnPhone = MAX_ON_PHONE;
  protected readonly counted = counted;
  protected readonly typeset = typeset;
  protected readonly unfold = injectUnfold();
}
