import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  inject,
  Injector,
  linkedSignal,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { RouterLink } from '@angular/router';
import { SearchEntry } from '../../apis/archive-api';
import {
  BadgeComponent,
  BadgeTone,
} from '../../archive/components/badge/badge.component';
import {
  counted,
  formatNumber,
  quoted,
  typeset,
} from '../../archive/french-text';
import { PixelIconComponent } from '../../pixel/pixel-icon.component';
import { RandomFiche } from '../random-fiche.service';
import { RecentFiches } from '../recent-fiches.service';
import { groupResults } from '../search-groups';
import {
  entryPath,
  SearchIndex,
  SearchIndexService,
} from '../search-index.service';
import { isExact, isSearchable, search, SearchResult } from '../search-ranking';
import {
  SearchRow,
  SearchRowComponent,
} from '../search-row/search-row.component';
import { searchPages, SitePage } from '../site-pages';

const MAX_RECENT = 5;
const SHOWN_PER_GROUP = 5;
const SHOWN_MORE = 20;

/** The options are numbered through all the sections, in the order of the arrow keys. */
interface FicheOption extends SearchRow {
  index: number;
  path: string;
}

interface PageOption extends SitePage {
  index: number;
}

/** A titled part of the list. */
interface Section {
  key: string;
  title: string;
  tone: BadgeTone;
  /** Of results, shown or not. */
  count: string | null;
  pages: PageOption[];
  fiches: FicheOption[];
  /** « Voir plus de lieux », when some are left. */
  more: { index: number; label: string } | null;
}

/** « Voir plus d’événements » */
function moreLabel(title: string): string {
  const name = title.toLowerCase();
  return `Voir plus ${/^[aeéiouy]/.test(name) ? 'd’' : 'de '}${name}`;
}

/**
 * The search palette. The focus stays in the field: the arrows move through the list, that the field
 * describes to screen readers (« combobox » pattern). The results are true links.
 */
@Component({
  selector: 'app-search-dialog',
  imports: [
    BadgeComponent,
    MatDialogModule,
    PixelIconComponent,
    RouterLink,
    SearchRowComponent,
  ],
  templateUrl: './search-dialog.component.html',
  styleUrl: './search-dialog.component.scss',
})
export class SearchDialogComponent {
  private readonly dialog =
    inject<MatDialogRef<SearchDialogComponent>>(MatDialogRef);
  private readonly injector = inject(Injector);
  private readonly randomFiche = inject(RandomFiche);
  private readonly searchIndex = inject(SearchIndexService);
  private readonly recentPaths = inject(RecentFiches).paths();

  readonly query = signal('');
  readonly index = signal<SearchIndex | null>(null);
  readonly failed = signal(false);

  readonly isSearching = computed(() => isSearchable(this.query()));
  private readonly results = computed(() => {
    const index = this.index();
    return index ? search(index.documents, this.query()) : [];
  });
  private readonly groups = computed(() => groupResults(this.results()));
  private readonly pages = computed(() =>
    this.index() ? searchPages(this.query()) : [],
  );
  /** How many results each group shows. Another query starts again with the first ones. */
  private readonly shown = linkedSignal<string, Record<string, number>>({
    source: this.query,
    computation: () => ({}),
  });

  readonly sections = computed(() =>
    this.isSearching() ? this.resultSections() : this.recentSections(),
  );
  /** The die closes the list as long as nothing is searched. */
  readonly randomIndex = computed(() =>
    this.index() && !this.isSearching() ? countOptions(this.sections()) : null,
  );
  readonly optionCount = computed(
    () => countOptions(this.sections()) + (this.randomIndex() === null ? 0 : 1),
  );
  /** The option that Enter opens. */
  readonly active = linkedSignal({ source: this.query, computation: () => 0 });
  /** Enter came before the index. Another query forgets it. */
  private readonly opensWhenReady = linkedSignal({
    source: this.query,
    computation: () => false,
  });

  /** Said by the screen readers after each change. */
  readonly status = computed(() => {
    if (this.failed()) {
      return '';
    }
    if (!this.index()) {
      return 'Chargement de l’archive…';
    }
    if (!this.isSearching()) {
      return '';
    }
    const count = this.results().length + this.pages().length;
    return count === 0 ? 'Aucun résultat' : counted(count, 'résultat');
  });

  private readonly field =
    viewChild.required<ElementRef<HTMLInputElement>>('field');
  private readonly options = viewChildren<ElementRef<HTMLElement>>('option');

  protected readonly quoted = quoted;
  protected readonly typeset = typeset;

  constructor() {
    // Material does it a little later: the first keys would be lost
    afterNextRender(() => this.field().nativeElement.focus());
    void this.load();
  }

  async load() {
    this.failed.set(false);
    try {
      this.index.set(await this.searchIndex.load());
      if (this.opensWhenReady()) {
        this.opensWhenReady.set(false);
        afterNextRender(() => this.openActive(), { injector: this.injector });
      }
    } catch {
      this.failed.set(true);
    }
  }

  protected onKeydown(event: KeyboardEvent) {
    // Enter and the arrows first serve to finish an accented letter or a word
    if (event.isComposing) {
      return;
    }
    switch (event.key) {
      case 'ArrowDown':
        this.move(1);
        break;
      case 'ArrowUp':
        this.move(-1);
        break;
      case 'Enter':
        if (this.index()) {
          this.openActive();
        } else {
          this.opensWhenReady.set(this.isSearching());
        }
        break;
      default:
        return;
    }
    event.preventDefault();
  }

  /** The page changes behind the palette. A click that asks for a new tab leaves it open. */
  protected onFollow(event: MouseEvent) {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey) {
      this.dialog.close();
    }
  }

  protected showMore(key: string) {
    this.shown.update((shown) => ({
      ...shown,
      [key]: (shown[key] ?? SHOWN_PER_GROUP) + SHOWN_MORE,
    }));
  }

  protected openRandomFiche() {
    this.dialog.close();
    void this.randomFiche.open();
  }

  private openActive() {
    this.options()[this.active()]?.nativeElement.click();
  }

  /** After the last option comes the first one. */
  private move(step: number) {
    const count = this.optionCount();
    if (count === 0) {
      return;
    }
    this.active.update((active) => (active + step + count) % count);
    afterNextRender(
      () =>
        this.options()[this.active()]?.nativeElement.scrollIntoView({
          block: 'nearest',
        }),
      { injector: this.injector },
    );
  }

  private resultSections(): Section[] {
    let index = 0;
    const pageSection = (): Section[] =>
      this.pages().length === 0
        ? []
        : [
            {
              key: 'page',
              title: 'Pages du site',
              tone: 'neutral',
              count: null,
              pages: this.pages().map((page) => ({ ...page, index: index++ })),
              fiches: [],
              more: null,
            },
          ];
    // Before the fiches, unless one of them has exactly this name
    const pagesFirst = isExact(this.results()) ? [] : pageSection();
    const ficheSections = this.groups().map(({ key, title, tone, results }) => {
      const shown = this.shown()[key] ?? SHOWN_PER_GROUP;
      const fiches = results
        .slice(0, shown)
        .map((result) => this.toOption(result, index++));
      return {
        key,
        title,
        tone,
        count: formatNumber(results.length),
        pages: [],
        fiches,
        more:
          results.length > shown
            ? { index: index++, label: moreLabel(title) }
            : null,
      };
    });
    return pagesFirst.length > 0
      ? [...pagesFirst, ...ficheSections]
      : [...ficheSections, ...pageSection()];
  }

  private recentSections(): Section[] {
    const entries = this.recentPaths
      .map((path) => this.index()?.findByPath(path))
      .filter((entry): entry is SearchEntry => entry !== undefined)
      .slice(0, MAX_RECENT);
    if (entries.length === 0) {
      return [];
    }
    return [
      {
        key: 'recent',
        title: 'Vues récemment',
        tone: 'neutral',
        count: null,
        pages: [],
        fiches: entries.map((entry, index) =>
          this.toOption({ entry, alias: null }, index),
        ),
        more: null,
      },
    ];
  }

  private toOption(
    { entry, alias }: Pick<SearchResult, 'entry' | 'alias'>,
    index: number,
  ): FicheOption {
    const isPlayer = entry.type === 'player';
    return {
      index,
      path: entryPath(entry),
      entry,
      alias,
      mcUuid: isPlayer ? (this.index()?.mcUuidOf(entry.id) ?? null) : null,
      groupName: isPlayer
        ? (this.index()?.groupNameOf(entry.id) ?? null)
        : null,
    };
  }
}

function countOptions(sections: readonly Section[]): number {
  return sections.reduce(
    (count, { pages, fiches, more }) =>
      count + pages.length + fiches.length + (more ? 1 : 0),
    0,
  );
}
