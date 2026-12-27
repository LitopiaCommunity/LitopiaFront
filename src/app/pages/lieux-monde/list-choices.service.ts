import { Injectable } from '@angular/core';

/** What a visitor has chosen in the list of the places of a world. */
export interface ListChoices {
  type: string | null;
  search: string;
  /** How many times he asked for more cards. */
  steps: number;
  /** Whether he asked for all the sets, and not only for the first ones. */
  allSets: boolean;
  /** How far down the page he was when he left it. */
  leftAt?: number;
}

/**
 * Remembers the choices made in each list while the site is open: a visitor who comes back from a place
 * finds the list as he left it. The server always starts from an empty memory.
 */
@Injectable({ providedIn: 'root' })
export class ListChoicesService {
  private readonly choices = new Map<string, ListChoices>();

  get(world: string): ListChoices | undefined {
    return this.choices.get(world);
  }

  set(world: string, choices: ListChoices) {
    this.choices.set(world, choices);
  }
}
