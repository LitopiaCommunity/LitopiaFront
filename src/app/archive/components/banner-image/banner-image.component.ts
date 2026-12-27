import {
  afterNextRender,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../archive-file';
import { ImageErrorDirective } from '../archive-image/image-error.directive';
import { injectGalleryOpener } from '../gallery/open-gallery';

/** Up to this width, in pixels, the thumbnail is enough. */
const PHONE_WIDTH = 750;

/**
 * The large picture that opens a fiche. The archive only has thumbnails of 420 px and originals of
 * several megabytes: the thumbnail comes first, blurred, and the original takes its place once it is
 * loaded. Never on a phone, nor for a visitor who saves his data.
 */
@Component({
  selector: 'app-banner-image',
  imports: [ImageErrorDirective],
  templateUrl: './banner-image.component.html',
  styleUrl: './banner-image.component.scss',
})
export class BannerImageComponent {
  /** The first image is the banner. A click on « Voir l’image » opens the viewer on all of them. */
  readonly media = input.required<readonly Media[]>();

  readonly images = computed(() =>
    this.media().filter(({ kind }) => kind === 'image'),
  );
  readonly cover = computed(() => this.images().at(0));

  /** Only known in the browser: the server never writes the address of the original. */
  readonly wantsOriginal = signal(false);
  readonly originalLoaded = linkedSignal({
    source: this.cover,
    computation: () => false,
  });
  /** The colour of the season stays, alone. */
  readonly failed = linkedSignal({
    source: this.cover,
    computation: () => false,
  });

  protected readonly archiveFile = injectArchiveFile();
  protected readonly open = injectGalleryOpener();

  constructor() {
    afterNextRender(() =>
      this.wantsOriginal.set(
        window.innerWidth > PHONE_WIDTH && !savesData(navigator),
      ),
    );
  }
}

/** Only some browsers tell it. */
function savesData(
  browser: Navigator & { connection?: { saveData?: boolean } },
) {
  return !!browser.connection?.saveData;
}
