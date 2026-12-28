import { NgClass } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  input,
  linkedSignal,
  output,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { ImageErrorDirective } from '../../archive/components/archive-image/image-error.directive';
import { PictureSource, sitePicture } from './picture-source';

/**
 * A picture in several widths and formats: the browser takes the lightest file that is sharp enough
 * for the size of the picture and for the density of the screen.
 *
 *     <app-picture-content-delivery name="spawn" alt="Le spawn" />
 *     <app-picture-content-delivery [picture]="source()" alt="Le spawn" sizes="320px" />
 *
 * `picture` can also be null: `name` is then shown, if there is one.
 */
@Component({
  selector:
    'app-picture-content-delivery[alt][name], app-picture-content-delivery[alt][picture]',
  imports: [ImageErrorDirective, NgClass],
  templateUrl: './picture-content-delivery.component.html',
  styleUrl: './picture-content-delivery.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class PictureContentDeliveryComponent {
  readonly alt = input.required<string>();
  /** An image of the site: a file of src/assets/images, without its extension. */
  readonly name = input<string>();
  /** Any other image; for one of the archive, see injectArchivePicture(). */
  readonly picture = input<PictureSource | null>(null);

  readonly fullScreenImg = input(false);
  /**
   * The width at which the picture is drawn, as in HTML. It is not always the one of its frame: a 16/9
   * picture that covers a 4/3 frame is drawn 1.33 times as wide.
   */
  readonly sizes = input<string>();
  /** For the picture that is visible as soon as the page opens. A full-screen one always is. */
  readonly priority = input(false);
  readonly classNames = input<string[]>([]);

  /** The image is there; its natural size can be read. */
  readonly loaded = output<HTMLImageElement>();
  /** None of its files can be shown. */
  readonly failed = output<void>();

  private readonly source = computed(() => {
    const name = this.name();
    return this.picture() ?? (name ? sitePicture(name) : null);
  });
  /** The browser does not try another file by itself when the one that it chose is missing. */
  private readonly onSpare = linkedSignal({
    source: this.source,
    computation: () => false,
  });

  protected readonly shown = computed((): PictureSource | null => {
    const source = this.source();
    return source?.spare && this.onSpare()
      ? { ...source, src: source.spare, srcsets: null, spare: null }
      : source;
  });
  protected readonly isUrgent = computed(
    () => this.priority() || this.fullScreenImg(),
  );
  protected readonly drawnSizes = computed(
    () =>
      this.sizes() ??
      // A full-screen image covers a box often taller than it is wide: it is then
      // drawn wider than the screen.
      (this.fullScreenImg()
        ? 'max(100vw, 140vh)'
        : '(max-width: 750px) 100vw, 50vw'),
  );

  private readonly image = viewChild<ElementRef<HTMLImageElement>>('image');

  constructor() {
    // An image of the server can be there before Angular listens to it
    afterNextRender(() => {
      const image = this.image()?.nativeElement;
      if (image?.complete && image.naturalWidth > 0) {
        this.loaded.emit(image);
      }
    });
  }

  protected onError() {
    if (this.shown()?.spare) {
      this.onSpare.set(true);
    } else {
      this.failed.emit();
    }
  }
}
