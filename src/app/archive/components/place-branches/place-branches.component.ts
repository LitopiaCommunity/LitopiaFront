import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef, PlaceType } from '../../../apis/archive-api';
import { PlaceIconComponent } from '../../../pages/atlas/place-icon/place-icon.component';
import { familyOf } from '../../../pages/lieux-cercles/circle-family';
import { fichePath } from '../../fiche-path';
import { counted, typeset } from '../../french-text';
import { placeType } from '../../labels';
import { PlaceBranch } from '../../place-branch';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';

/** Rows of two, three or four. */
const FIRST_ALONE = 12;
/** Never a line to unfold for a few names. */
const ALONE_WITHOUT_FOLD = 16;

/**
 * What a place holds, at every depth: each place that holds others unfolds in its turn, without
 * JavaScript. The colours are those of the circles. The small pictures only come in the browser: hundreds of
 * them would make the page of the server heavy.
 */
@Component({
  selector: 'app-place-branches',
  imports: [
    ArchiveImageComponent,
    NgTemplateOutlet,
    PlaceIconComponent,
    RouterLink,
  ],
  templateUrl: './place-branches.component.html',
  styleUrl: './place-branches.component.scss',
})
export class PlaceBranchesComponent {
  readonly branch = input.required<Pick<PlaceBranch, 'sets' | 'alone'>>();
  /** Whether the places that hold others are already unfolded. */
  readonly unfolded = input(false, { transform: booleanAttribute });

  /** In a browser: the pictures can come. */
  protected readonly isReady = signal(false);

  protected readonly counted = counted;
  protected readonly fichePath = fichePath;
  protected readonly placeType = placeType;
  protected readonly typeset = typeset;

  constructor() {
    afterNextRender(() => this.isReady.set(true));
  }

  protected first({ alone }: Pick<PlaceBranch, 'alone'>): FicheRef[] {
    return alone.length > ALONE_WITHOUT_FOLD
      ? alone.slice(0, FIRST_ALONE)
      : alone;
  }

  protected rest({ alone }: Pick<PlaceBranch, 'alone'>): FicheRef[] {
    return alone.length > ALONE_WITHOUT_FOLD ? alone.slice(FIRST_ALONE) : [];
  }

  protected family({ kind }: FicheRef) {
    return familyOf(this.typeOf(kind));
  }

  /** The archive writes the type of a place in the kind of its link. */
  protected typeOf(kind: string | null): PlaceType {
    return (kind ?? 'autre') as PlaceType;
  }
}
