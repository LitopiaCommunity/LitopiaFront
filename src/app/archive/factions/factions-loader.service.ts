import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ArchivePubliqueService, FactionsPage } from '../../apis/archive-api';
import { freshRequest } from '../../utils/fresh-request';
import { FactionsView } from './factions-view';
import { distinctTies } from './group-ties';

/** The groups of all the seasons, their players and their ties. */
@Injectable({ providedIn: 'root' })
export class FactionsLoader {
  private readonly archive = inject(ArchivePubliqueService);

  load(): Observable<FactionsView> {
    return this.archive
      .getFactionsPage('body', false, freshRequest())
      .pipe(map(factionsView));
  }
}

/** Neither the summaries nor the pictures: the server hands it over inside the page. */
export function factionsView({
  groups,
  players,
  ties,
}: FactionsPage): FactionsView {
  return {
    groups: groups.map(({ id, slug, name, type, seasons }) => ({
      id,
      slug,
      name,
      type,
      seasons: seasons.map(({ season, eventCount }) => ({
        season,
        eventCount,
      })),
    })),
    players,
    ties: distinctTies(ties),
  };
}
