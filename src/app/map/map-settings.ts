import { isPlatformBrowser } from '@angular/common';
import {
  computed,
  DestroyRef,
  inject,
  Injectable,
  PLATFORM_ID,
  signal,
} from '@angular/core';

/** How finely the maps are drawn, once the visitor has decided it himself. */
export interface MapQuality {
  /** In blocks: up to there, the buildings are drawn block by block. */
  readonly details: number;
  /** In blocks: up to there, the relief is at its finest. */
  readonly relief: number;
  /** 1: as many dots as an automatic map draws at its best on this screen. See `stageQuality`. */
  readonly sharpness: number;
}

/** The notches of each setting on a kind of device, from the lightest to the heaviest. */
export type QualitySteps = {
  readonly [Setting in keyof MapQuality]: readonly number[];
};

/** `auto`: each view has its own rules, and follows what the device can do. */
export type MapProfile = 'auto' | FixedProfile;
type FixedProfile = 'light' | 'balanced' | 'beautiful';

interface Device {
  readonly profiles: Readonly<Record<FixedProfile, MapQuality>>;
  /** What the notches show while the choice is automatic. */
  readonly automatic: MapQuality;
  readonly steps: QualitySteps;
}

/**
 * Measured on the spawn of season 4. Details cost the most: 1.2 million triangles at 64 blocks, 3 at 128, 4.8
 * at 200, 7.4 at 256. A relief of 2,000 takes 550 MB more than one of 1,000. Under 1,000, the engine 0.4.0
 * forgets the finest tiles on the north side, and a blurred relief shows in their place.
 */
const COMPUTER: Device = {
  profiles: {
    light: { details: 64, relief: 1_000, sharpness: 0.75 },
    balanced: { details: 128, relief: 1_000, sharpness: 1 },
    beautiful: { details: 200, relief: 1_000, sharpness: 2 },
  },
  automatic: { details: 128, relief: 1_000, sharpness: 1 },
  steps: {
    details: [64, 96, 128, 200, 256],
    relief: [1_000, 2_000],
    sharpness: [0.75, 1, 1.5, 2],
  },
};
/** Without the farthest notches: a page that takes too much memory is closed by the phone. */
const PHONE: Device = {
  profiles: {
    light: { details: 64, relief: 1_000, sharpness: 0.75 },
    balanced: { details: 96, relief: 1_000, sharpness: 1 },
    beautiful: { details: 128, relief: 1_000, sharpness: 1.5 },
  },
  automatic: { details: 96, relief: 1_000, sharpness: 1 },
  steps: {
    details: [64, 96, 128, 200],
    relief: [1_000],
    sharpness: [0.75, 1, 1.5, 2],
  },
};

interface Choices {
  /** A profile by its name: it can still get better in a next version of the site. */
  readonly quality: MapProfile | MapQuality;
  readonly isNight: boolean;
  readonly showsFrameRate: boolean;
}

const UNTOUCHED: Choices = {
  quality: 'auto',
  isNight: false,
  showsFrameRate: false,
};

/** In the storage of the browser. */
export const SAVED_SETTINGS = 'map-settings';

/** What the visitor has decided for the 3D maps, on this device and for the whole site. */
@Injectable({ providedIn: 'root' })
export class MapSettings {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  /** A finger instead of a mouse: less memory, and a battery. */
  readonly isPhone =
    this.isBrowser && window.matchMedia('(pointer: coarse)').matches;
  private readonly device = this.isPhone ? PHONE : COMPUTER;
  private readonly choices = signal(this.read());

  readonly steps: QualitySteps = this.device.steps;

  constructor() {
    if (this.isBrowser) {
      // Another tab of the site has saved a choice, or emptied the storage
      const follow = ({ key }: StorageEvent) => {
        if (key === SAVED_SETTINGS || key === null) {
          this.choices.set(this.read());
        }
      };
      window.addEventListener('storage', follow);
      inject(DestroyRef).onDestroy(() =>
        window.removeEventListener('storage', follow),
      );
    }
  }

  /** Null: automatic. */
  readonly quality = computed<MapQuality | null>(() => {
    const { quality } = this.choices();
    if (quality === 'auto') {
      return null;
    }
    return typeof quality === 'string'
      ? this.device.profiles[quality]
      : quality;
  });
  /** What to show of the choice, even when it is automatic. */
  readonly shownQuality = computed(
    () => this.quality() ?? this.device.automatic,
  );
  /** Null: the settings are those of no profile. */
  readonly profile = computed<MapProfile | null>(() => {
    const quality = this.quality();
    if (!quality) {
      return 'auto';
    }
    const profiles = Object.keys(this.device.profiles) as FixedProfile[];
    return (
      profiles.find((name) => isSame(this.device.profiles[name], quality)) ??
      null
    );
  });
  readonly isNight = computed(() => this.choices().isNight);
  readonly showsFrameRate = computed(() => this.choices().showsFrameRate);
  readonly isUntouched = computed(() => {
    const { quality, isNight, showsFrameRate } = this.choices();
    return quality === 'auto' && !isNight && !showsFrameRate;
  });

  chooseProfile(profile: MapProfile) {
    this.save({ quality: profile });
  }

  /** The other settings stay where they are shown. */
  adjust(change: Partial<MapQuality>) {
    this.save({ quality: { ...this.shownQuality(), ...change } });
  }

  setNight(isNight: boolean) {
    this.save({ isNight });
  }

  showFrameRate(showsFrameRate: boolean) {
    this.save({ showsFrameRate });
  }

  reset() {
    this.save(UNTOUCHED);
  }

  private save(change: Partial<Choices>) {
    this.choices.update((choices) => ({ ...choices, ...change }));
    try {
      window.localStorage.setItem(
        SAVED_SETTINGS,
        JSON.stringify(this.choices()),
      );
    } catch {
      // Private browsing, or a full storage: the choice holds until the page is closed
    }
  }

  private read(): Choices {
    if (!this.isBrowser) {
      return UNTOUCHED;
    }
    try {
      const saved: unknown = JSON.parse(
        window.localStorage.getItem(SAVED_SETTINGS) ?? 'null',
      );
      return this.understand(saved);
    } catch {
      return UNTOUCHED;
    }
  }

  /** An older version of the site, or another kind of device, may have written it. */
  private understand(saved: unknown): Choices {
    const { quality, isNight, showsFrameRate } = {
      ...(saved as Record<string, unknown> | null),
    };
    return {
      quality:
        this.isProfile(quality) || this.isOnSteps(quality) ? quality : 'auto',
      isNight: isNight === true,
      showsFrameRate: showsFrameRate === true,
    };
  }

  private isProfile(saved: unknown): saved is MapProfile {
    return (
      typeof saved === 'string' &&
      (saved === 'auto' || Object.hasOwn(this.device.profiles, saved))
    );
  }

  private isOnSteps(saved: unknown): saved is MapQuality {
    const { details, relief, sharpness } = {
      ...(saved as Partial<MapQuality> | null | undefined),
    };
    const { steps } = this.device;
    return (
      steps.details.includes(details!) &&
      steps.relief.includes(relief!) &&
      steps.sharpness.includes(sharpness!)
    );
  }
}

function isSame(one: MapQuality, other: MapQuality): boolean {
  return (
    one.details === other.details &&
    one.relief === other.relief &&
    one.sharpness === other.sharpness
  );
}
