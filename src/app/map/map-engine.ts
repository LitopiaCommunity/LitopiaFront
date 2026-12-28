import {
  EnvironmentInjector,
  inject,
  Injectable,
  PLATFORM_ID,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { firstValueFrom, from, timeout } from 'rxjs';
import { RuntimeConfigService } from '../runtime-config.service';
import { MapCatalogue } from './map-catalogue';
import { hasWebGl } from './web-gl';

/** In milliseconds, for 340 KB: a slow phone gets there, a connection that hangs does not. */
const PATIENCE = 20_000;

/** The part of the site that is only downloaded with the first map. */
type EngineModule = typeof import('./engine');

export interface LoadedMapEngine extends EngineModule {
  /**
   * For the components that hold a <bluemap-map>: its settings are only there. To be given as the
   * `environmentInjector` of createComponent(), or to `*ngComponentOutlet`.
   */
  injector: EnvironmentInjector;
}

/** The way to the map engine: 1.3 MB, that no page asks for before a map is opened. */
@Injectable({ providedIn: 'root' })
export class MapEngine {
  private readonly config = inject(RuntimeConfigService);
  private readonly catalogue = inject(MapCatalogue);
  private readonly parent = inject(EnvironmentInjector);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private engine?: Promise<LoadedMapEngine>;

  /** False when the maps are turned off, on the server too: a page is then what it was without them. */
  get isOn(): boolean {
    return this.config.isMap3dOn;
  }

  /** Never on the server. The first call in a browser tries WebGL: not while the page is opening. */
  isSupported(): boolean {
    return this.isBrowser && this.config.isMap3dOn && hasWebGl();
  }

  /** Once for the whole visit. After a failure, the next call tries again. */
  load(): Promise<LoadedMapEngine> {
    this.engine ??= this.download().catch((error: unknown) => {
      this.engine = undefined;
      throw error;
    });
    return this.engine;
  }

  private async download(): Promise<LoadedMapEngine> {
    const engine = await firstValueFrom(
      from(import('./engine')).pipe(timeout(PATIENCE)),
    );
    return {
      ...engine,
      injector: engine.createMapInjector(this.parent, this.catalogue.folder),
    };
  }
}
