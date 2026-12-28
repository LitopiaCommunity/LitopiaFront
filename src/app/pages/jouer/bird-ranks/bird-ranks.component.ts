import { Component } from '@angular/core';
import { RevealDirective } from '../../../motion/reveal.directive';

/** GRADES, in the game: the share of the feathers that each one asks for, in percents. */
const RANKS = [
  { key: 'oeuf', name: 'Œuf', share: 0 },
  { key: 'oisillon', name: 'Oisillon', share: 3 },
  { key: 'planeur', name: 'Planeur', share: 12 },
  { key: 'voltigeur', name: 'Voltigeur', share: 28 },
  { key: 'as', name: 'As des ailes', share: 50 },
  { key: 'maitre', name: 'Maître du ciel', share: 75 },
  { key: 'legende', name: 'Légende de Litopia', share: 100 },
];

/** From the egg to the legend: the achievements of the game give feathers, and the feathers a bird. */
@Component({
  selector: 'app-bird-ranks',
  imports: [RevealDirective],
  templateUrl: './bird-ranks.component.html',
  styleUrl: './bird-ranks.component.scss',
})
export class BirdRanksComponent {
  protected readonly ranks = RANKS;
}
