import { afterNextRender, Component, computed, input, signal } from '@angular/core';

/** The images are drawn by the server of the site, for the blocks of the game only. */
const GAME_BLOCK = /^minecraft:([a-z0-9_]+)$/;

/** A block as in the inventory of the game; a plain cube until its image is there, or without it. */
@Component({
  selector: 'app-block-icon',
  standalone: true,
  templateUrl: './block-icon.component.html',
  styleUrls: ['./block-icon.component.scss'],
})
export class BlockIconComponent {
  /** "minecraft:stone" */
  readonly block = input.required<string>();
  readonly color = input.required<string>();

  /** In the browser only: a page rendered by the server could miss the end of the loading. */
  private readonly isInBrowser = signal(false);
  readonly image = computed(() => {
    const id = GAME_BLOCK.exec(this.block())?.[1];
    return id && this.isInBrowser() ? `/blocs/${id}.svg` : null;
  });
  readonly isLoaded = signal(false);

  constructor() {
    afterNextRender(() => this.isInBrowser.set(true));
  }
}
