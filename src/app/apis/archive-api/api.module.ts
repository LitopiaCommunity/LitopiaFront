import { NgModule, ModuleWithProviders, SkipSelf, Optional } from '@angular/core';
import { ArchiveConfiguration } from './configuration';
import { HttpClient } from '@angular/common/http';

import { ArchivePubliqueService } from './api/archivePublique.service';

@NgModule({
  imports:      [],
  declarations: [],
  exports:      [],
  providers: []
})
export class ArchiveApiModule {
    public static forRoot(configurationFactory: () => ArchiveConfiguration): ModuleWithProviders<ArchiveApiModule> {
        return {
            ngModule: ArchiveApiModule,
            providers: [ { provide: ArchiveConfiguration, useFactory: configurationFactory } ]
        };
    }

    constructor( @Optional() @SkipSelf() parentModule: ArchiveApiModule,
                 @Optional() http: HttpClient) {
        if (parentModule) {
            throw new Error('ArchiveApiModule is already loaded. Import in your base AppModule only.');
        }
        if (!http) {
            throw new Error('You need to import the HttpClientModule in your AppModule! \n' +
            'See also https://github.com/angular/angular/issues/20575');
        }
    }
}
