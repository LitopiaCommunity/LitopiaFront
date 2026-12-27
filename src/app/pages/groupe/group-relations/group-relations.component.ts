import { Component, input } from '@angular/core';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { RevealDirective } from '../../../motion/reveal.directive';
import { RelationList } from './group-relations';

/** The allies, the rivals… of a group, with what happened between them. */
@Component({
  selector: 'app-group-relations',
  imports: [FicheLinkComponent, RevealDirective],
  templateUrl: './group-relations.component.html',
  styleUrl: './group-relations.component.scss',
})
export class GroupRelationsComponent {
  readonly lists = input.required<readonly RelationList[]>();
}
