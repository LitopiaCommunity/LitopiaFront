import { Component, computed, input, linkedSignal } from '@angular/core';
import { Media } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../../archive/archive-file';
import { ArchiveImageComponent } from '../../../archive/components/archive-image/archive-image.component';
import { injectWantsOriginal } from '../../../archive/components/banner-image/wants-original';
import { injectGalleryOpener } from '../../../archive/components/gallery/open-gallery';
import { typeset } from '../../../archive/french-text';

/**
 * The picture of the event, as wide as the text, with its caption. On a computer, the original takes
 * the place of the thumbnail once it is loaded. A click opens the viewer on all the media.
 */
@Component({
  selector: 'app-event-picture',
  imports: [ArchiveImageComponent],
  templateUrl: './event-picture.component.html',
  styleUrl: './event-picture.component.scss',
})
export class EventPictureComponent {
  readonly picture = input.required<Media>();
  /** All the media of the event, for the viewer. */
  readonly media = input.required<readonly Media[]>();
  /** Said when there is no caption. */
  readonly name = input.required<string>();

  /** What the viewer can show. */
  readonly viewed = computed(() =>
    this.media().filter(({ kind }) => kind === 'image' || kind === 'video'),
  );
  readonly wantsOriginal = injectWantsOriginal();
  readonly originalLoaded = linkedSignal({
    source: this.picture,
    computation: () => false,
  });

  protected readonly archiveFile = injectArchiveFile();
  protected readonly open = injectGalleryOpener();
  protected readonly typeset = typeset;
}
