import {
  afterNextRender,
  Directive,
  ElementRef,
  inject,
  output,
} from '@angular/core';

/** Tells that an image cannot be shown, even when it failed before Angular took over the page. */
@Directive({
  selector: 'img[appImageError]',
  host: { '(error)': 'appImageError.emit()' },
})
export class ImageErrorDirective {
  readonly appImageError = output<void>();

  constructor() {
    const image =
      inject<ElementRef<HTMLImageElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      if (image.complete && image.naturalWidth === 0) {
        this.appImageError.emit();
      }
    });
  }
}
