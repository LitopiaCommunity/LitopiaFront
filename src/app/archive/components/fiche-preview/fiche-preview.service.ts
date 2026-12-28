import {
  createCloseScrollStrategy,
  createFlexibleConnectedPositionStrategy,
  createOverlayRef,
  createRepositionScrollStrategy,
  OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { inject, Injectable, Injector } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { Tie } from '../relation-star/relations';
import { FichePreviewComponent, PREVIEW_ID } from './fiche-preview.component';

/** What a preview shows. */
interface PreviewContent {
  fiche: FicheRef;
  ties: readonly Tie[];
}

/** In milliseconds: a mouse that only passes over a link opens nothing. */
const OPEN_DELAY = 300;
/** The time to go from the link to the card. */
const CLOSE_DELAY = 150;
/** In pixels, between the card and its link, or the edges of the window. */
const GAP = 6;
const MARGIN = 8;

/** Under the link if there is room, else above it, else beside it: the card must not hide what it is about. */
const POSITIONS = [
  ...(['start', 'end'] as const).flatMap((side) => [
    {
      originX: side,
      originY: 'bottom' as const,
      overlayX: side,
      overlayY: 'top' as const,
      offsetY: GAP,
    },
    {
      originX: side,
      originY: 'top' as const,
      overlayX: side,
      overlayY: 'bottom' as const,
      offsetY: -GAP,
    },
  ]),
  {
    originX: 'end' as const,
    originY: 'center' as const,
    overlayX: 'start' as const,
    overlayY: 'center' as const,
    offsetX: GAP,
  },
  {
    originX: 'start' as const,
    originY: 'center' as const,
    overlayX: 'end' as const,
    overlayY: 'center' as const,
    offsetX: -GAP,
  },
];

/** Shows one preview at a time, beside its link. FichePreviewDirective says when. */
@Injectable({ providedIn: 'root' })
export class FichePreviewService {
  private readonly injector = inject(Injector);

  private link: HTMLElement | null = null;
  private overlay: OverlayRef | null = null;
  /** The link of the next opening. */
  private nextLink: HTMLElement | null = null;
  /** The next opening or closing: the last one asked for replaces it. */
  private timer?: ReturnType<typeof setTimeout>;

  /** `pointer` is where the mouse is; without it, the link has the focus of the keyboard. */
  openSoon(link: HTMLElement, content: PreviewContent, pointer?: MouseEvent) {
    clearTimeout(this.timer);
    this.nextLink = link;
    // The mouse comes back from the card to its link
    if (link !== this.link) {
      this.timer = setTimeout(
        () => this.open(link, content, pointer),
        OPEN_DELAY,
      );
    }
  }

  closeSoon() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.close(), CLOSE_DELAY);
  }

  close() {
    clearTimeout(this.timer);
    this.nextLink = null;
    this.link?.removeAttribute('aria-describedby');
    this.overlay?.dispose();
    this.link = null;
    this.overlay = null;
  }

  /** This link goes away: another page, or a filtered list. */
  closeFor(link: HTMLElement) {
    if (link === this.link || link === this.nextLink) {
      this.close();
    }
  }

  private open(
    link: HTMLElement,
    { fiche, ties }: PreviewContent,
    pointer?: MouseEvent,
  ) {
    this.close();
    const overlay = createOverlayRef(this.injector, {
      positionStrategy: createFlexibleConnectedPositionStrategy(
        this.injector,
        pointer ? lineUnder(link, pointer) : link,
      )
        .withPositions(POSITIONS)
        .withFlexibleDimensions(false)
        .withViewportMargin(MARGIN),
      // The keyboard also scrolls the page, to show the link: the card then follows it
      scrollStrategy: pointer
        ? createCloseScrollStrategy(this.injector)
        : createRepositionScrollStrategy(this.injector, { autoClose: true }),
    });
    const card = overlay.attach(new ComponentPortal(FichePreviewComponent));
    card.setInput('fiche', fiche);
    card.setInput('ties', ties);
    card.changeDetectorRef.detectChanges();
    overlay.updatePosition();

    overlay.overlayElement.addEventListener('mouseenter', () =>
      clearTimeout(this.timer),
    );
    overlay.overlayElement.addEventListener('mouseleave', () =>
      this.closeSoon(),
    );
    overlay.keydownEvents().subscribe(({ key }) => {
      if (key === 'Escape') {
        this.close();
      }
    });
    // Closed by the scroll
    overlay.detachments().subscribe(() => this.close());

    link.setAttribute('aria-describedby', PREVIEW_ID);
    this.link = link;
    this.overlay = overlay;
  }
}

/** A link can be cut at the end of a line: the part of it that is under the mouse. */
function lineUnder(link: HTMLElement, { clientY }: MouseEvent): DOMRect {
  const lines = [...link.getClientRects()];
  return (
    lines.find(({ top, bottom }) => top <= clientY && clientY <= bottom) ??
    link.getBoundingClientRect()
  );
}
