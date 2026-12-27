import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheType } from '../../../apis/archive-api';
import { RevealDirective } from '../../../motion/reveal.directive';
import { LIST_PATHS } from '../../fiche-path';
import { TypeIconComponent } from '../type-icon/type-icon.component';

interface Way {
  path: string;
  icon: FicheType;
  name: string;
  text: string;
}

const WAYS: Way[] = [
  {
    path: LIST_PATHS.chronicles,
    icon: 'season',
    name: 'Le récit',
    text: 'Dix ans d’histoire, saison par saison.',
  },
  {
    path: LIST_PATHS.worlds,
    icon: 'place',
    name: 'Les lieux',
    text: 'Des villes, des bases et des ruines à visiter.',
  },
  {
    path: LIST_PATHS.groups,
    icon: 'group',
    name: 'Les groupes',
    text: 'Corporations, nations et confréries.',
  },
  {
    path: LIST_PATHS.members,
    icon: 'player',
    name: 'Les joueurs',
    text: 'Ceux qui ont bâti Litopia.',
  },
];

/** At the end of a list, the ways to the other ones: nobody stops at the bottom of a page. */
@Component({
  selector: 'app-keep-exploring',
  imports: [RevealDirective, RouterLink, TypeIconComponent],
  templateUrl: './keep-exploring.component.html',
  styleUrl: './keep-exploring.component.scss',
})
export class KeepExploringComponent {
  /** The address of the page itself, that is left out. */
  readonly current = input.required<string>();

  readonly ways = computed(() =>
    WAYS.filter(({ path }) => path !== this.current()),
  );
}
