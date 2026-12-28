import {
  afterNextRender,
  Component,
  computed,
  inject,
  Injector,
  input,
  linkedSignal,
  viewChild,
} from '@angular/core';
import { Media, PlaceType } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../../archive/archive-file';
import { ImageErrorDirective } from '../../../archive/components/archive-image/image-error.directive';
import { BannerImageComponent } from '../../../archive/components/banner-image/banner-image.component';
import { OpeningBannerComponent } from '../../../archive/components/opening-banner/opening-banner.component';
import { typeset } from '../../../archive/french-text';
import { PlaceMapComponent } from '../../../map/place-map/place-map.component';
import { PlaceSight } from './place-sights';

interface Side {
  label: string;
  sights: readonly PlaceSight[];
}

/**
 * The top of the page of a place that is on a map: its picture, then the place itself in 3D, in its world or
 * in the one where it was built again. To put in the `ficheBanner` of the layout.
 *
 * Its large picture fills the banner. A small one is only there blurred, behind the title: the page shows it
 * beside the text. On a phone, it is large enough. Without any, there is a night sky.
 */
@Component({
  selector: 'app-place-opening',
  imports: [
    BannerImageComponent,
    ImageErrorDirective,
    OpeningBannerComponent,
    PlaceMapComponent,
  ],
  templateUrl: './place-opening.component.html',
  styleUrl: './place-opening.component.scss',
})
export class PlaceOpeningComponent {
  readonly name = input.required<string>();
  readonly type = input.required<PlaceType>();
  /** At least one. The page opens on the first one. */
  readonly sights = input.required<readonly PlaceSight[]>();
  /** The first image opens the page. */
  readonly media = input.required<readonly Media[]>();
  /** Whether it is wide enough for the whole window. */
  readonly isLarge = input.required<boolean>();
  /** A picture without its original: « vignettes/… ». */
  readonly thumb = input<string | null>(null);

  readonly shown = linkedSignal(() => this.sights()[0]);
  /** The same list as long as it is the same place: the map would start again. */
  readonly views = computed(() => [this.shown().view]);
  /** Survival and creative, for a place that has both. */
  readonly sides = computed<Side[]>(() => {
    const sights = this.sights();
    const sides = [
      { label: 'Survie', sights: sights.filter((s) => !s.isCreative) },
      { label: 'Créatif', sights: sights.filter((s) => s.isCreative) },
    ];
    return sides.every((side) => side.sights.length > 0) ? sides : [];
  });
  /** Several drafts, or several worlds, on the side that is shown. */
  readonly choices = computed(() => {
    const { isCreative } = this.shown();
    const choices = this.sights().filter((s) => s.isCreative === isCreative);
    return choices.length > 1 ? choices : [];
  });

  readonly hasImage = computed(() =>
    this.media().some(({ kind }) => kind === 'image'),
  );
  readonly backdrop = linkedSignal(() => this.thumb());

  protected readonly archiveFile = injectArchiveFile();
  protected readonly typeset = typeset;
  private readonly injector = inject(Injector);
  private readonly map = viewChild.required(PlaceMapComponent);

  /** Also opens the map: a click on « Créatif » asks to see it. */
  protected show(sight: PlaceSight) {
    this.shown.set(sight);
    // Once the map knows its new place
    afterNextRender(() => void this.map().open(), { injector: this.injector });
  }

  protected showSide({ sights }: Side) {
    this.show(sights.includes(this.shown()) ? this.shown() : sights[0]);
  }

  protected showChoice(index: string) {
    this.show(this.choices()[Number(index)]);
  }
}
