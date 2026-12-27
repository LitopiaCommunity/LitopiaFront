import { DOCUMENT, inject, Injectable, Injector, NgZone } from '@angular/core';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';

/**
 * Opens the search palette and draws a fiche at random. It is part of every page, so it stays small:
 * the palette, the index and their code only load when they are asked for.
 */
@Injectable({ providedIn: 'root' })
export class SearchLauncher {
  private readonly dialog = inject(MatDialog);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly zone = inject(NgZone);

  private palette: MatDialogRef<unknown> | null = null;
  private isOpening = false;

  /** For the button « Rechercher… ». */
  async open(): Promise<void> {
    if (this.palette || this.isOpening) {
      return;
    }
    this.isOpening = true;
    try {
      const { SearchDialogComponent } =
        await import('./search-dialog/search-dialog.component');
      this.palette = this.dialog.open(SearchDialogComponent, {
        ariaLabel: 'Recherche',
        enterAnimationDuration: 0,
        maxWidth: '100vw',
        panelClass: 'search-panel',
      });
      this.palette.beforeClosed().subscribe(() => (this.palette = null));
    } finally {
      this.isOpening = false;
    }
  }

  /** For the die. When the archive does not answer, the palette says it and offers to try again. */
  async openRandomFiche(): Promise<void> {
    const { RandomFiche } = await import('./random-fiche.service');
    try {
      await this.injector.get(RandomFiche).open();
    } catch {
      await this.open();
    }
  }

  /** ⌘K or Ctrl+K opens the palette, and closes it. */
  listenToShortcut() {
    // Outside of Angular: the other keys must not check the whole page
    this.zone.runOutsideAngular(() =>
      this.document.addEventListener('keydown', (event) => {
        if (isShortcut(event)) {
          // Firefox and Chrome would move to their own search bar
          event.preventDefault();
          if (!event.repeat) {
            this.zone.run(() => this.toggle());
          }
        }
      }),
    );
  }

  private toggle() {
    if (this.palette) {
      this.palette.close();
    } else {
      void this.open();
    }
  }
}

function isShortcut(event: KeyboardEvent): boolean {
  return (
    event.key?.toLowerCase() === 'k' &&
    event.ctrlKey !== event.metaKey &&
    !event.shiftKey &&
    !event.altKey
  );
}
