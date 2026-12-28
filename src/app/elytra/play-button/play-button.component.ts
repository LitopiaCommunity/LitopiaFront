import { Component, inject, input } from '@angular/core';
import { ElytraGame } from '../elytra-game.service';

let count = 0;

/**
 * The button that opens the game. As long as it is not published, the button is there, off, and says why:
 * giving its address to the site (ELYTRA_URL) is all it takes to turn it on.
 */
@Component({
  selector: 'app-play-button',
  templateUrl: './play-button.component.html',
  styleUrl: './play-button.component.scss',
})
export class PlayButtonComponent {
  readonly label = input('Jouer');

  protected readonly address = inject(ElytraGame).home;
  protected readonly noteId = `elytra-note-${count++}`;
}
