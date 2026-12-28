import { Component, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../../motion/reveal.directive';
import { injectArchiveFile } from '../../archive-file';
import { fichePath } from '../../fiche-path';
import { typeset } from '../../french-text';
import { ArchiveImageComponent } from '../archive-image/archive-image.component';
import {
  ShelfClick,
  ShelfPicture,
} from '../screen-shelf/screen-shelf.component';

/** In pixels: twice as wide, such a picture still holds in the styles' widest frame. */
const TINY = 320;

/**
 * The strips that a player has cut out of the game: a line of the chat, the bar of experience… Of a middle
 * size: wide enough to be read, never as wide as the page nor larger than they are.
 */
@Component({
  selector: 'app-strip-list',
  imports: [ArchiveImageComponent, RevealDirective, RouterLink],
  templateUrl: './strip-list.component.html',
  styleUrl: './strip-list.component.scss',
})
export class StripListComponent {
  readonly strips = input.required<readonly ShelfPicture[]>();
  readonly opened = output<ShelfClick>();

  /** By id, in pixels. The archive does not know them: they come with the images. */
  private readonly widths = signal<ReadonlyMap<string, number>>(new Map());

  protected readonly archiveFile = injectArchiveFile();
  protected readonly fichePath = fichePath;
  protected readonly typeset = typeset;

  protected ratioOf({ ratio, image: { w, h } }: ShelfPicture): number | null {
    return ratio ?? (w && h ? w / h : null);
  }

  protected widthOf({ image }: ShelfPicture): number | null {
    return this.widths().get(image.id) ?? image.w;
  }

  protected isTiny(strip: ShelfPicture): boolean {
    return (this.widthOf(strip) ?? Infinity) <= TINY;
  }

  protected onLoad(
    { image }: ShelfPicture,
    { naturalWidth }: HTMLImageElement,
  ) {
    this.widths.update((widths) => new Map(widths).set(image.id, naturalWidth));
  }
}
