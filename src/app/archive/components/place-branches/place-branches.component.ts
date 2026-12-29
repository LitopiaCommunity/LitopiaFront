import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef, PlaceType } from '../../../apis/archive-api';
import { PlaceIconComponent } from '../../../pages/atlas/place-icon/place-icon.component';
import { familyOf } from '../../../pages/lieux-cercles/circle-family';
import { UnfoldListDirective } from '../../../motion/unfold-list.directive';
import { UnfoldDirective } from '../../../motion/unfold.directive';
import { fichePath } from '../../fiche-path';
import { counted, typeset } from '../../french-text';
import { placeType } from '../../labels';
import { PlaceBranch } from '../../place-branch';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import { boxContent, BoxContent, PlaceBox } from './place-box';

/** Rows of two, three or four. */
const FIRST_ALONE = 12;
/** Never a line to unfold for a few names. */
const ALONE_WITHOUT_FOLD = 16;
/**
 * How wide the pictures of the boxes are drawn: see the styles. In a box higher than wide, the picture is
 * wider than its frame.
 */
const PHONE = '(max-width: 750px) 100vw';
const COVER_SIZES = {
  only: `${PHONE}, 565px`,
  whole: `${PHONE}, 400px`,
  middle: '256px',
  third: '160px',
};
const GLIMPSE_SIZES = '144px';

/**
 * What a place holds, at every depth: each place that holds others unfolds in its turn, without
 * JavaScript. The more it holds, the larger its box. The colours are those of the circles. The small pictures only come in the browser: hundreds of
 * them would make the page of the server heavy.
 */
@Component({
  selector: 'app-place-branches',
  imports: [
    ArchiveImageComponent,
    NgTemplateOutlet,
    PlaceIconComponent,
    RouterLink,
    UnfoldDirective,
    UnfoldListDirective,
  ],
  templateUrl: './place-branches.component.html',
  styleUrl: './place-branches.component.scss',
})
export class PlaceBranchesComponent {
  readonly branch = input.required<Pick<PlaceBranch, 'sets' | 'alone'>>();
  /** Whether the places that hold others are already unfolded. */
  readonly unfolded = input(false, { transform: booleanAttribute });

  protected readonly content = computed(() => boxContent(this.branch()));

  /** In a browser: the pictures can come. */
  protected readonly isReady = signal(false);

  protected readonly glimpseSizes = GLIMPSE_SIZES;
  protected readonly counted = counted;
  protected readonly fichePath = fichePath;
  protected readonly placeType = placeType;
  protected readonly typeset = typeset;

  constructor() {
    afterNextRender(() => this.isReady.set(true));
  }

  protected first({ alone }: Pick<BoxContent, 'alone'>): FicheRef[] {
    return alone.length > ALONE_WITHOUT_FOLD
      ? alone.slice(0, FIRST_ALONE)
      : alone;
  }

  protected rest({ alone }: Pick<BoxContent, 'alone'>): FicheRef[] {
    return alone.length > ALONE_WITHOUT_FOLD ? alone.slice(FIRST_ALONE) : [];
  }

  protected coverSizes({ size, glimpses }: PlaceBox): string {
    switch (size) {
      case 'whole':
        return glimpses.length > 0 ? COVER_SIZES.whole : COVER_SIZES.only;
      case 'third':
        return COVER_SIZES.third;
      default:
        return COVER_SIZES.middle;
    }
  }

  protected family({ kind }: FicheRef) {
    return familyOf(this.typeOf(kind));
  }

  /** The archive writes the type of a place in the kind of its link. */
  protected typeOf(kind: string | null): PlaceType {
    return (kind ?? 'autre') as PlaceType;
  }
}
