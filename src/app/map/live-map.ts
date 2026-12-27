import { Injectable } from '@angular/core';

/** A view that can let its map go, and keep a still picture of it. */
export interface FreezableMap {
  freeze(): Promise<void>;
}

/**
 * Only one map lives at a time: each one holds a graphics context, hundreds of megabytes of tiles, and
 * redraws all the time. The one that opens freezes the previous one.
 */
@Injectable({ providedIn: 'root' })
export class LiveMap {
  private current?: FreezableMap;
  /** Settled once every map that had to go is gone. */
  private departures: Promise<unknown> = Promise.resolve();

  get isTaken(): boolean {
    return !!this.current;
  }

  /** Resolves once the previous maps are gone. */
  async take(map: FreezableMap): Promise<void> {
    const previous = this.current;
    this.current = map;
    if (previous && previous !== map) {
      this.departures = Promise.all([this.departures, previous.freeze()]);
    }
    await this.departures;
  }

  release(map: FreezableMap) {
    if (this.current === map) {
      this.current = undefined;
    }
  }
}
