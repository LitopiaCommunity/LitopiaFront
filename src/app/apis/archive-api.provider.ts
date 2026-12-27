import { Provider } from '@angular/core';
import { RuntimeConfigService } from '../runtime-config.service';
import { ArchiveConfiguration } from './archive-api/configuration';

/** Le client généré de l'archive lit la même API que le reste du site, sous /api/archive. */
export function provideArchiveApi(): Provider {
  return {
    provide: ArchiveConfiguration,
    useFactory: (runtimeConfig: RuntimeConfigService) =>
      new ArchiveConfiguration({
        basePath: runtimeConfig.apiBasePath + '/api/archive',
      }),
    deps: [RuntimeConfigService],
  };
}
