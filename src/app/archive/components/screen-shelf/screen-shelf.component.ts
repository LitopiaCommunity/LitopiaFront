import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FicheRef, Media } from '../../../apis/archive-api';
import { RevealDirective } from '../../../motion/reveal.directive';
import { injectArchiveFile } from '../../archive-file';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';

/** A picture of a screen, on its shelf. */
export interface ShelfPicture {
  image: Media;
  alt: string;
  /** Its width when its height is 1, if it is known. */
  ratio: number | null;
  /** The fiche that shows it, when it is not the one of the page. */
  source?: FicheRef | null;
}

export interface ShelfClick {
  event: MouseEvent;
  /** The rank of the picture on the shelf. */
  index: number;
}

/** Beyond, a picture is shown whole in a frame: a line of text would take the whole shelf, or be a thread. */
const MIN_RATIO = 0.5;
const MAX_RATIO = 3.6;
const USUAL_RATIO = 4 / 3;

/**
 * The pictures of a gallery that show a site, a chat, a meme or a program: small, together in a window
 * like the ones they come from. The page opens the viewer, where they are as large as the others.
 */
@Component({
  selector: 'app-screen-shelf',
  imports: [ArchiveImageComponent, RevealDirective, RouterLink],
  templateUrl: './screen-shelf.component.html',
  styleUrl: './screen-shelf.component.scss',
})
export class ScreenShelfComponent {
  readonly pictures = input.required<readonly ShelfPicture[]>();
  /** The next ones wait, hidden, for the button of the gallery. */
  readonly maxShown = input(Infinity);
  readonly opened = output<ShelfClick>();

  protected readonly archiveFile = injectArchiveFile();
  protected readonly fichePath = fichePath;
  protected readonly typeset = typeset;

  protected ratioOf({ ratio, image }: ShelfPicture): number {
    const known =
      ratio ?? (image.w && image.h ? image.w / image.h : USUAL_RATIO);
    return Math.min(MAX_RATIO, Math.max(MIN_RATIO, known));
  }
}
