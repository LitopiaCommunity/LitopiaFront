import { Injectable } from '@angular/core';
import { firstValueFrom, from, timeout } from 'rxjs';
import { hasWebGl } from '../../../map/web-gl';

/** In milliseconds, for 160 KB. */
const PATIENCE = 20_000;

type StageModule = typeof import('./stage');

/** The way to the 3D of the gods: no page asks for it before someone looks at them. */
@Injectable({ providedIn: 'root' })
export class GodStageLoader {
  private stage?: Promise<StageModule>;

  /** In a browser only. The first call tries WebGL: not while the page is opening. */
  isSupported(): boolean {
    return hasWebGl();
  }

  /** Once for the whole visit. After a failure, the next call tries again. */
  load(): Promise<StageModule> {
    this.stage ??= firstValueFrom(
      from(import('./stage')).pipe(timeout(PATIENCE)),
    ).catch((error: unknown) => {
      this.stage = undefined;
      throw error;
    });
    return this.stage;
  }
}
