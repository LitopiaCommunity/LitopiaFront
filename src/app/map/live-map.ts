import { computed, Injectable, signal } from '@angular/core';
import { isComputer } from '../archive/components/banner-image/wants-original';

/** A view that can let its map go, and keep a still picture of it. */
export interface FreezableMap {
  freeze(): Promise<void>;
  /** When a map has to go, the ones that nobody sees go first. Without an answer, it is seen. */
  isInSight?(): boolean;
}

/**
 * How many maps live together. Each one holds a graphics context and its tiles: about 450 MB, half of it on the
 * graphics card. A browser only gives sixteen contexts to a page, and takes the oldest one back without a
 * word: far from it, there is room for the other 3D scenes. No page has more than three maps.
 */
const ON_COMPUTER = 4;
/** With 4 GB of memory or less, for the browsers that tell it. */
const ON_SMALL_COMPUTER = 2;
/** A phone has neither the memory nor the battery for a second one. */
const ON_PHONE = 1;

/** The maps that live, on the whole site. The one that opens freezes another one when there are too many. */
@Injectable({ providedIn: 'root' })
export class LiveMap {
  /** The oldest first. */
  private maps: readonly FreezableMap[] = [];
  /** Settled once every map that had to go is gone. */
  private departures: Promise<unknown> = Promise.resolve();

  private readonly coverCount = signal(0);
  /** Something hides the whole page: the maps rest. */
  readonly isCovered = computed(() => this.coverCount() > 0);

  /** Whether one more map can open without taking the place of one that is seen. */
  hasRoom(): boolean {
    return this.maps.length < capacity() || !this.maps.every(isInSight);
  }

  /** Resolves once there is room for this map. */
  async take(map: FreezableMap): Promise<void> {
    const others = this.maps.filter((other) => other !== map);
    const excess = Math.max(0, others.length + 1 - capacity());
    const leaving = [
      ...others.filter((other) => !isInSight(other)),
      ...others.filter(isInSight),
    ].slice(0, excess);
    this.maps = [...others.filter((other) => !leaving.includes(other)), map];
    if (leaving.length > 0) {
      this.departures = Promise.all([
        this.departures,
        ...leaving.map((other) => other.freeze()),
      ]);
    }
    await this.departures;
  }

  release(map: FreezableMap) {
    this.maps = this.maps.filter((other) => other !== map);
  }

  /** For what covers the whole window, as the viewer of the galleries. Returns how to uncover the page. */
  cover(): () => void {
    let isOver = false;
    this.coverCount.update((count) => count + 1);
    return () => {
      if (!isOver) {
        isOver = true;
        this.coverCount.update((count) => count - 1);
      }
    };
  }
}

function capacity(): number {
  if (!isComputer()) {
    return ON_PHONE;
  }
  const { deviceMemory = Infinity } = navigator as { deviceMemory?: number };
  return deviceMemory > 4 ? ON_COMPUTER : ON_SMALL_COMPUTER;
}

function isInSight(map: FreezableMap): boolean {
  return map.isInSight?.() ?? true;
}
