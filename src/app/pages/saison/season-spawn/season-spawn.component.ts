import {
  afterNextRender,
  Component,
  inject,
  Injector,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { firstValueFrom } from 'rxjs';
import {
  ArchivePubliqueService,
  FicheRef,
  PlaceView,
} from '../../../apis/archive-api';
import { FicheLinkComponent } from '../../../archive/components/fiche-link/fiche-link.component';
import { typeset } from '../../../archive/french-text';
import { ofWorld } from '../../../archive/labels';
import { refTable } from '../../../archive/refs';
import { PlaceMapComponent } from '../../../map/place-map/place-map.component';

/** What the page of the spawn tells about its map. */
interface Spawn {
  views: readonly PlaceView[];
  /** « Le serveur créatif 2021-2023 » : not always the world of the season. */
  note: string | null;
}

/**
 * The spawn of a season, in 3D on a click. The page of a season is already heavy: what the map needs is on the
 * page of the spawn, and only asked for then.
 */
@Component({
  selector: 'app-season-spawn',
  imports: [FicheLinkComponent, PlaceMapComponent],
  templateUrl: './season-spawn.component.html',
  styleUrl: './season-spawn.component.scss',
})
export class SeasonSpawnComponent {
  readonly spawn = input.required<FicheRef>();

  private readonly archive = inject(ArchivePubliqueService);

  private readonly injector = inject(Injector);
  private readonly map = viewChild.required(PlaceMapComponent);

  readonly loaded = linkedSignal<FicheRef, Spawn | null>({
    source: this.spawn,
    computation: () => null,
  });
  readonly isLoading = signal(false);
  readonly hasFailed = signal(false);

  protected readonly noViews: readonly PlaceView[] = [];
  protected readonly typeset = typeset;

  protected async open() {
    const spawn = this.spawn();
    this.isLoading.set(true);
    this.hasFailed.set(false);
    try {
      const { placeViews, refs } = await firstValueFrom(
        this.archive.getPlacePage(spawn.slug),
      );
      const [view] = placeViews;
      if (spawn === this.spawn()) {
        const shown = refTable(refs).get(view?.place);
        this.hasFailed.set(!view);
        this.loaded.set(
          view ? { views: [view], note: otherWorldNote(spawn, shown) } : null,
        );
        // The button that had the focus is gone
        afterNextRender(() => this.map().focus(), { injector: this.injector });
      }
    } catch {
      this.hasFailed.set(true);
    } finally {
      this.isLoading.set(false);
    }
  }
}

/** Null when the map is the one of the season: the page says it already. */
function otherWorldNote(
  spawn: FicheRef,
  shown: FicheRef | undefined,
): string | null {
  if (!shown?.season || shown.id === spawn.id) {
    return null;
  }
  const world = shown.seasonName ?? shown.season;
  return `Cette saison n’a plus de carte : voici sa version ${ofWorld(shown.season, world)}.`;
}
