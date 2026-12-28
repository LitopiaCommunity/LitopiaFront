import { Component } from '@angular/core';
import { RevealDirective } from '../../../motion/reveal.directive';

/** How high the price of each rocket is, in percents of the last one: always more. */
const PRICES = [12, 22, 34, 47, 62, 80, 100];
const ROCKETS = 7;

/** The three ways to win on a same course, each one with a small scene that plays it. */
@Component({
  selector: 'app-game-modes',
  imports: [RevealDirective],
  templateUrl: './game-modes.component.html',
  styleUrl: './game-modes.component.scss',
})
export class GameModesComponent {
  protected readonly prices = PRICES;
  protected readonly rockets = Array.from({ length: ROCKETS }, (_, i) => i);
}
