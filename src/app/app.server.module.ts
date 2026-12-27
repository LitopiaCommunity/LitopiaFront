import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ErrorHandler, NgModule } from '@angular/core';
import { ServerModule } from '@angular/platform-server';

import { AppModule } from './app.module';
import { AppComponent } from './app.component';
import { ServerTimeoutInterceptor } from './utils/server-timeout.interceptor';
import { SsrErrorHandler } from './utils/ssr-error-handler';

@NgModule({
  imports: [AppModule, ServerModule],
  bootstrap: [AppComponent],
  providers: [
    { provide: ErrorHandler, useClass: SsrErrorHandler },
    {
      provide: HTTP_INTERCEPTORS,
      useClass: ServerTimeoutInterceptor,
      multi: true,
    },
  ],
})
export class AppServerModule {}
