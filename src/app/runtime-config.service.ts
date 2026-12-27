import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { isPlatformServer } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';

export interface RuntimeConfig {
  apiBasePath: string;
  /** The live map: a site of its own, for a link. */
  blueMapUrl: string;
  /** The maps of the past seasons, shown inside the pages. */
  mapArchiveUrl: string;
  /** False: no 3D map at all, the pictures stay. */
  isMap3dOn: boolean;
}

/** MAP_3D=off turns the 3D maps off. Not an empty address: it would give the default one back. */
export function isMap3dOn(setting: string | undefined): boolean {
  return !['off', 'false', '0', 'no'].includes(
    setting?.trim().toLowerCase() ?? '',
  );
}

type RuntimeConfigWindow = Window & {
  __LITOPIA_RUNTIME_CONFIG__?: Partial<RuntimeConfig>;
};

@Injectable({ providedIn: 'root' })
export class RuntimeConfigService {
  private config: RuntimeConfig = {
    apiBasePath: environment.apiBasePath,
    blueMapUrl: environment.blueMapUrl,
    mapArchiveUrl: environment.mapArchiveUrl,
    isMap3dOn: true,
  };

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  load(): Promise<void> {
    if (isPlatformServer(this.platformId)) {
      const env = (
        globalThis as { process?: { env?: Record<string, string | undefined> } }
      ).process?.env;
      this.config.apiBasePath =
        env?.['API_BASE_PATH'] || environment.apiBasePath;
      this.config.blueMapUrl = env?.['BLUE_MAP_URL'] || environment.blueMapUrl;
      this.config.mapArchiveUrl =
        env?.['MAP_ARCHIVE_URL'] || environment.mapArchiveUrl;
      this.config.isMap3dOn = isMap3dOn(env?.['MAP_3D']);
      return Promise.resolve();
    }

    const inlineConfig = this.getInlineRuntimeConfig();

    if (inlineConfig) {
      this.applyConfig(inlineConfig);
      return Promise.resolve();
    }

    return firstValueFrom(
      this.http.get<Partial<RuntimeConfig>>('/runtime-config.json'),
    )
      .then((cfg) => {
        this.applyConfig(cfg);
      })
      .catch(() => {
        // Pas de configuration publiée : on garde les valeurs du build
      });
  }

  private getInlineRuntimeConfig(): Partial<RuntimeConfig> | null {
    if (typeof window === 'undefined') {
      return null;
    }

    return (window as RuntimeConfigWindow).__LITOPIA_RUNTIME_CONFIG__ ?? null;
  }

  private applyConfig(cfg?: Partial<RuntimeConfig> | null) {
    if (cfg?.apiBasePath) {
      this.config.apiBasePath = cfg.apiBasePath;
    }

    if (cfg?.blueMapUrl) {
      this.config.blueMapUrl = cfg.blueMapUrl;
    }

    if (cfg?.mapArchiveUrl) {
      this.config.mapArchiveUrl = cfg.mapArchiveUrl;
    }

    if (cfg?.isMap3dOn !== undefined) {
      this.config.isMap3dOn = cfg.isMap3dOn;
    }
  }

  get apiBasePath(): string {
    return this.config.apiBasePath;
  }

  get blueMapUrl(): string {
    return this.config.blueMapUrl;
  }

  get mapArchiveUrl(): string {
    return this.config.mapArchiveUrl;
  }

  get isMap3dOn(): boolean {
    return this.config.isMap3dOn;
  }
}
