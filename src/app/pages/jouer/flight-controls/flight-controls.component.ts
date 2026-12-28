import { afterNextRender, Component, signal } from '@angular/core';

/** The main ones, from apps/client/assets/texts/flight-controls.ts in the game. */
const CONTROLS = {
  keyboard: [
    {
      icon: 'hand',
      keys: ['Souris', 'Flèches'],
      text: 'diriger le regard, donc le vol',
    },
    { icon: 'wings', keys: ['Espace'], text: 'déployer les ailes, en l’air' },
    { icon: 'rocket', keys: ['Clic droit', 'F'], text: 'allumer une fusée' },
    {
      icon: 'eye',
      keys: ['V'],
      text: 'voir son personnage, ou par ses yeux',
    },
    { icon: 'pause', keys: ['Échap'], text: 'faire une pause' },
  ],
  touch: [
    { icon: 'hand', keys: ['Glisser'], text: 'diriger le regard, donc le vol' },
    { icon: 'wings', keys: ['Ouvrir'], text: 'déployer les ailes, en l’air' },
    { icon: 'rocket', keys: ['Fusée'], text: 'allumer une fusée' },
    {
      icon: 'eye',
      keys: ['Œil'],
      text: 'voir son personnage, ou par ses yeux',
    },
    { icon: 'pause', keys: ['Pause'], text: 'souffler un peu' },
  ],
};

/** How one flies, on a computer or on a phone. */
@Component({
  selector: 'app-flight-controls',
  templateUrl: './flight-controls.component.html',
  styleUrl: './flight-controls.component.scss',
})
export class FlightControlsComponent {
  readonly device = signal<keyof typeof CONTROLS>('keyboard');

  protected readonly controls = CONTROLS;
  protected readonly devices = [
    { id: 'keyboard', name: 'Ordinateur' },
    { id: 'touch', name: 'Téléphone' },
  ] as const;

  constructor() {
    afterNextRender(() => {
      if (window.matchMedia('(pointer: coarse)').matches) {
        this.device.set('touch');
      }
    });
  }
}
