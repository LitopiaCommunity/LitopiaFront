import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ElytraGame, PLAY_PATH } from '../elytra-game.service';
import { findElytraWorld } from '../elytra-worlds';

/**
 * « Survoler ce monde », for the Atlas, a season or the places of a world: it opens the courses of this
 * world in the game or, as long as the game is not published, shows them on its page. Nothing at all for
 * a world that is lost, or where nobody flies.
 */
@Component({
  selector: 'app-fly-over-link',
  imports: [RouterLink],
  templateUrl: './fly-over-link.component.html',
  styleUrl: './fly-over-link.component.scss',
})
export class FlyOverLinkComponent {
  private readonly game = inject(ElytraGame);

  /** The identifier of a season or of a creative server: « s4 ». */
  readonly world = input.required<string>();

  readonly isFlyable = computed(() => !!findElytraWorld(this.world()));
  readonly address = computed(() => this.game.world(this.world()));

  protected readonly path = PLAY_PATH;
}
