import { Component } from '@angular/core';
import { RevealDirective } from '../../../motion/reveal.directive';

const SCREENS = '/assets/elytra/screens';

const CARDS = [
  {
    icon: 'overworld',
    name: 'Le monde ouvert',
    text: 'Choisir un lieu sur le plan d’une saison, décoller, se poser, visiter à pied. Les fiches de l’archive s’ouvrent en plein vol.',
    picture: `${SCREENS}/open-world.webp`,
    alt: 'Le plan de la saison 4 dans le jeu, avec la fiche du temple de Chômagetopia',
    height: 540,
  },
  {
    icon: 'pencil',
    name: 'L’éditeur de niveaux',
    text: 'Poser ses portes autour d’une construction, essayer le parcours, l’enregistrer.',
    picture: `${SCREENS}/editor.webp`,
    alt: 'L’éditeur de niveaux, avec les portes numérotées au-dessus de la mer',
    height: 540,
  },
  {
    icon: 'save',
    name: 'Sur téléphone, même sans réseau',
    text: 'Tout se pilote au doigt, et les parcours gardés sur l’appareil se volent hors ligne.',
    picture: `${SCREENS}/phone.webp`,
    alt: 'Un vol sur téléphone, avec le bouton des fusées sous le pouce',
    height: 540,
  },
];

/** What the game holds besides its courses. The pictures are its own screens. */
@Component({
  selector: 'app-beyond-courses',
  imports: [RevealDirective],
  templateUrl: './beyond-courses.component.html',
  styleUrl: './beyond-courses.component.scss',
})
export class BeyondCoursesComponent {
  protected readonly cards = CARDS;
}
