import { Component, computed, input } from '@angular/core';
import { FicheRef } from '../../../apis/archive-api';
import { injectArchiveFile } from '../../../archive/archive-file';

/** Two rows of nine on a computer, three of six on a phone. */
const TILES = 18;

/** The wall of small pictures that opens a world without a picture of its own: a creative server. */
@Component({
  selector: 'app-place-mosaic',
  template: `
    @for (thumb of thumbs(); track thumb) {
      <img
        [src]="archiveFile(thumb)"
        alt=""
        decoding="async"
        referrerpolicy="no-referrer"
      />
    }
  `,
  styleUrl: './place-mosaic.component.scss',
  host: { 'aria-hidden': 'true' },
})
export class PlaceMosaicComponent {
  readonly places = input.required<readonly FicheRef[]>();

  /** Taken all along the list, that is by name: two versions of the same house are not side by side. */
  readonly thumbs = computed(() => {
    const all = [...new Set(this.places().flatMap(({ thumb }) => thumb ?? []))];
    const step = Math.max(1, all.length / TILES);
    return Array.from(
      { length: Math.min(TILES, all.length) },
      (_, index) => all[Math.floor(index * step)],
    );
  });

  protected readonly archiveFile = injectArchiveFile();
}
