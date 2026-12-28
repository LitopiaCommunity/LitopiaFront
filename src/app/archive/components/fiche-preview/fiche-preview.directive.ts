import {
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { Tie } from '../relation-star/relations';
import { FichePreviewService } from './fiche-preview.service';

/**
 * On a link to a fiche: shows its preview under the mouse, or when the keyboard reaches it. A finger
 * follows the link as usual. Everything comes from the ref: no request. It listens to events only,
 * so the server renders nothing of it.
 */
@Directive({
  selector: 'a[appFichePreview]',
  host: {
    '(pointerenter)': 'onPointer($event)',
    '(pointerleave)': 'previews.closeSoon()',
    '(focus)': 'onFocus()',
    '(blur)': 'previews.closeSoon()',
    '(click)': 'previews.close()',
  },
})
export class FichePreviewDirective {
  /** Null: no preview for this link. */
  readonly appFichePreview = input.required<FicheRef | null>();
  /** What links this player to the one of the page. */
  readonly previewTies = input<readonly Tie[]>([]);

  protected readonly previews = inject(FichePreviewService);
  private readonly link =
    inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.previews.closeFor(this.link));
  }

  protected onPointer(event: PointerEvent) {
    if (event.pointerType === 'mouse') {
      this.openSoon(event);
    }
  }

  /** The focus that a click gives does not count. */
  protected onFocus() {
    if (this.link.matches(':focus-visible')) {
      this.openSoon();
    }
  }

  private openSoon(pointer?: MouseEvent) {
    const fiche = this.appFichePreview();
    if (fiche) {
      const ties = this.previewTies();
      this.previews.openSoon(this.link, { fiche, ties }, pointer);
    }
  }
}
