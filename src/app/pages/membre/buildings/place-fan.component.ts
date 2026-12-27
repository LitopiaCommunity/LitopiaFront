import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../../archive/archive-file';
import { fichePath } from '../../../archive/fiche-path';
import { typeset } from '../../../archive/french-text';
import { refDetail } from '../../../archive/refs';

/**
 * Places side by side, that open under the mouse like the pictures of a gallery (see
 * PictureFanComponent, whose styles it shares). A click leads to the place.
 */
@Component({
  selector: 'app-place-fan',
  imports: [RouterLink],
  templateUrl: './place-fan.component.html',
  styleUrls: [
    '../../../archive/components/picture-fan/picture-fan.component.scss',
    './place-fan.component.scss',
  ],
})
export class PlaceFanComponent {
  /** Each with a picture. */
  readonly places = input.required<readonly FicheRef[]>();

  protected readonly archiveFile = injectArchiveFile();
  protected readonly fichePath = fichePath;
  protected readonly refDetail = refDetail;
  protected readonly typeset = typeset;
}
