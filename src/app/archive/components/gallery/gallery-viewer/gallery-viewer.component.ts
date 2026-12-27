import { Component, computed, inject, signal } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { Media } from '../../../../apis/archive-api';
import { injectArchiveFile } from '../../../archive-file';
import { formatDate } from '../../../dates';

export interface GalleryViewerData {
  media: readonly Media[];
  /** The first one to show. */
  index: number;
}

/** One image at a time, in its original size, with its caption. */
@Component({
  selector: 'app-gallery-viewer',
  imports: [MatDialogModule],
  templateUrl: './gallery-viewer.component.html',
  styleUrl: './gallery-viewer.component.scss',
  host: {
    '(document:keydown.arrowleft)': 'move(-1)',
    '(document:keydown.arrowright)': 'move(1)',
  },
})
export class GalleryViewerComponent {
  private readonly data = inject<GalleryViewerData>(MAT_DIALOG_DATA);
  private readonly archiveFile = injectArchiveFile();

  readonly count = this.data.media.length;
  readonly index = signal(this.data.index);
  readonly item = computed(() => this.data.media[this.index()]);
  readonly src = computed(() => this.archiveFile(this.item().src));
  readonly date = computed(() => {
    const { date } = this.item();
    return date && formatDate(date, 'day');
  });

  /** After the last one comes the first one. */
  move(step: number) {
    this.index.update((index) => (index + step + this.count) % this.count);
  }
}
