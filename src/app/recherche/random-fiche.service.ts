import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { drawEntry } from './search-ranking';
import { entryPath, SearchIndexService } from './search-index.service';

/** « Surprends-moi »: leads to a fiche drawn at random. */
@Injectable({ providedIn: 'root' })
export class RandomFiche {
  private readonly searchIndex = inject(SearchIndexService);
  private readonly router = inject(Router);

  /** Rejected when the archive does not answer. */
  async open(): Promise<void> {
    const { entries } = await this.searchIndex.load();
    const current = this.router.url.split(/[?#]/)[0];
    const others = entries.filter((entry) => entryPath(entry) !== current);
    const drawn = drawEntry(others, Math.random());
    if (drawn) {
      await this.router.navigateByUrl(entryPath(drawn));
    }
  }
}
