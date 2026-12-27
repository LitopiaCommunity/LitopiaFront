import { Component, input, model } from '@angular/core';
import { countAt, Level, LEVELS } from '../../level';

/** Essentiel, Détaillé or Tout. */
@Component({
  selector: 'app-level-switch',
  templateUrl: './level-switch.component.html',
  styleUrl: './level-switch.component.scss',
})
export class LevelSwitchComponent {
  readonly level = model.required<Level>();
  /** The levelCounts of a view, to say how many events each choice shows. */
  readonly levelCounts = input<Record<string, number>>();

  protected readonly levels = LEVELS;
  protected readonly countAt = countAt;
}
