import { Component, input } from '@angular/core';

/** Under the player: why he has this gift and, while he plays, what his story is about. */
@Component({
  selector: 'app-gift-plaque',
  template: `
    <span class="why" [class.hidden]="caption()">
      Cadeau de l’archive à l’un de ses trente joueurs les plus présents
      @if (isAsleep()) {
        <span class="wake" aria-hidden="true">▶ L’animer</span>
      }
    </span>
    @if (caption(); as text) {
      <span class="tale">{{ text }}</span>
    }
  `,
  styleUrl: './gift-plaque.component.scss',
})
export class GiftPlaqueComponent {
  readonly caption = input<string | null>(null);
  /** A click would wake him up. */
  readonly isAsleep = input(false);
}
