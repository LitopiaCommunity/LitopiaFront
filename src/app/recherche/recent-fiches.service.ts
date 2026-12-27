import { inject, Injectable } from '@angular/core';
import { Event, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { FICHE_FOLDERS } from '../archive/fiche-path';

const STORAGE_KEY = 'recent-fiches';
/** More than the palette shows: some addresses lead to no fiche. */
const MAX_KEPT = 12;

/** The addresses of the last fiches that the visitor opened. They stay in the browser. */
@Injectable({ providedIn: 'root' })
export class RecentFiches {
  private readonly router = inject(Router);
  private readonly storage = inject<Storage | null>('LOCALSTORAGE' as never);

  /** From now on, remembers each fiche that opens. */
  record() {
    this.router.events
      .pipe(filter((event: Event) => event instanceof NavigationEnd))
      .subscribe(({ urlAfterRedirects }) => this.remember(urlAfterRedirects));
  }

  /** The last one first, without the page that is open. */
  paths(): string[] {
    const current = pathOf(this.router.url);
    return this.read().filter((path) => path !== current);
  }

  private remember(url: string) {
    const path = pathOf(url);
    if (!isFichePath(path)) {
      return;
    }
    const others = this.read().filter((other) => other !== path);
    try {
      this.storage?.setItem(
        STORAGE_KEY,
        JSON.stringify([path, ...others].slice(0, MAX_KEPT)),
      );
    } catch {
      // Storage full or refused: the palette only loses a shortcut
    }
  }

  private read(): string[] {
    try {
      const paths: unknown = JSON.parse(
        this.storage?.getItem(STORAGE_KEY) ?? '[]',
      );
      return Array.isArray(paths)
        ? paths.filter((path) => typeof path === 'string')
        : [];
    } catch {
      return [];
    }
  }
}

function pathOf(url: string): string {
  return url.split(/[?#]/)[0];
}

/** The list of the places of a world has an address of the same kind, but it is not a fiche. */
function isFichePath(path: string): boolean {
  const { world, ...folders } = FICHE_FOLDERS;
  return (
    !path.startsWith(`/${world}/`) &&
    Object.values(folders).some((folder) => path.startsWith(`/${folder}/`))
  );
}
