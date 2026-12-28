import {
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { Media } from '../../../apis/archive-api';
import {
  injectArchiveFile,
  playerBodyFile,
} from '../../../archive/archive-file';
import { ImageErrorDirective } from '../../../archive/components/archive-image/image-error.directive';
import { BannerImageComponent } from '../../../archive/components/banner-image/banner-image.component';
import { PictureContentDeliveryComponent } from '../../../utils/picture-content-delivery/picture-content-delivery.component';
import { GiftComponent } from '../gift/gift.component';
import { GiftPlaqueComponent } from '../gift/gift-plaque.component';
import { isGifted } from '../gift/gifted-players';

/**
 * The top of the page of a player: he stands in front of one of his pictures. Without any, in front
 * of the one of the whole community, that the page of the members also opens on.
 * The most present ones come to life there: see GiftComponent.
 */
@Component({
  selector: 'app-member-banner',
  imports: [
    BannerImageComponent,
    GiftComponent,
    GiftPlaqueComponent,
    ImageErrorDirective,
    PictureContentDeliveryComponent,
  ],
  templateUrl: './member-banner.component.html',
  styleUrl: './member-banner.component.scss',
  host: { '[class.gifted]': 'hasGift()', '[class.playing]': 'isPlaying()' },
})
export class MemberBannerComponent {
  readonly name = input.required<string>();
  readonly mcUuid = input.required<string | null>();
  /** The first one opens the page. */
  readonly pictures = input.required<readonly Media[]>();

  private readonly archiveFile = injectArchiveFile();
  readonly skin = computed(() => {
    const mcUuid = this.mcUuid();
    return mcUuid && this.archiveFile(playerBodyFile(mcUuid));
  });
  readonly failed = linkedSignal({
    source: this.mcUuid,
    computation: () => false,
  });
  protected readonly hasGift = computed(() => isGifted(this.mcUuid()));
  /** He moves in 3D, over his picture. */
  protected readonly isAlive = signal(false);
  protected readonly isPlaying = signal(false);
}
