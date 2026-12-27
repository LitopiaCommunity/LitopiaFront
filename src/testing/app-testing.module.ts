import {
  NgModule,
  inject,
  provideEnvironmentInitializer,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule, MatIconRegistry } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DomSanitizer } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

import { provideArchiveApi } from '../app/apis/archive-api.provider';
import { AppComponent } from '../app/app.component';
import { AuthPopupComponent } from '../app/auth/auth-popup/auth-popup.component';
import { User } from '../app/auth/services/auth-user';
import { AuthenticationService } from '../app/auth/services/authentication.service';
import { FooterComponent } from '../app/layout/footer/footer.component';
import { NavbarComponent } from '../app/layout/navbar/navbar.component';
import { SectionNavComponent } from '../app/layout/section-nav/section-nav.component';
import { PlayerHeadComponent } from '../app/archive/components/player-head/player-head.component';
import { SurpriseButtonComponent } from '../app/layout/surprise-button/surprise-button.component';
import { ThemeChooserComponent } from '../app/layout/navbar/theme-chooser/theme-chooser.component';
import { AProposComponent } from '../app/pages/acceuil/a-propos/a-propos.component';
import { AcceuilComponent } from '../app/pages/acceuil/acceuil.component';
import { FullscreenImgTextComponent } from '../app/pages/acceuil/fullscreen-img-text/fullscreen-img-text.component';
import { SeasonPresentationsComponent } from '../app/pages/acceuil/season-presentations/season-presentations.component';
import { TimelineItemComponent } from '../app/pages/acceuil/timeline/timeline-item/timeline-item.component';
import { TimelineComponent } from '../app/pages/acceuil/timeline/timeline.component';
import { NotFoundComponent } from '../app/pages/not-found/not-found.component';
import { AppearDirective } from '../app/utils/appear.directive';
import { provideFrenchLocale } from '../app/utils/french-locale';
import { PictureContentDeliveryComponent } from '../app/utils/picture-content-delivery/picture-content-delivery.component';

/** Stockage en mémoire, pour ne pas écrire dans le localStorage du navigateur de test. */
export class MemoryStorage implements Pick<
  Storage,
  'getItem' | 'setItem' | 'removeItem' | 'clear'
> {
  private readonly items = new Map<string, string>();

  getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    this.items.set(key, String(value));
  }

  removeItem(key: string): void {
    this.items.delete(key);
  }

  clear(): void {
    this.items.clear();
  }
}

/** Doublure du service d'authentification : aucune requête, aucun écouteur global. */
export class FakeAuthenticationService {
  readonly user = new BehaviorSubject<Partial<User>>({ logged: false });
  readonly currentUserObs = this.user.asObservable();
  readonly currentUser = signal<Partial<User>>({ logged: false });
  readonly isStatusKnown = signal(true);
  login = vi.fn();
  logout = vi.fn();
  updateUserStatus = vi.fn();

  constructor() {
    this.user.subscribe((user) => this.currentUser.set(user));
  }

  get currentUserValue(): Partial<User> {
    return this.user.value;
  }
}

/** Les mêmes déclarations que AppModule (src/app/app.module.ts). */
const APP_DECLARATIONS = [
  AppComponent,
  NavbarComponent,
  ThemeChooserComponent,
  AcceuilComponent,
  FullscreenImgTextComponent,
  SeasonPresentationsComponent,
  TimelineComponent,
  TimelineItemComponent,
  AProposComponent,
  AuthPopupComponent,
];

/**
 * Remplace AppModule dans les tests de composants : mêmes déclarations et mêmes modules
 * importés, sans BrowserModule ni initialisation de la configuration d'exécution, avec
 * HttpClient de test, un routeur vide, des animations neutres et des doublures pour les
 * jetons du navigateur (WINDOWS, LOCALSTORAGE, PREFERSCOLOR).
 */
@NgModule({
  declarations: APP_DECLARATIONS,
  imports: [
    NotFoundComponent,
    NoopAnimationsModule,
    RouterModule,
    FooterComponent,
    SectionNavComponent,
    SurpriseButtonComponent,
    PlayerHeadComponent,
    PictureContentDeliveryComponent,
    AppearDirective,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatTooltipModule,
    MatCheckboxModule,
    MatDialogModule,
    FormsModule,
  ],
  exports: APP_DECLARATIONS,
  providers: [
    provideRouter([]),
    provideHttpClient(withXhr()),
    provideHttpClientTesting(),
    provideArchiveApi(),
    provideFrenchLocale(),
    { provide: 'WINDOWS', useValue: window },
    { provide: 'LOCALSTORAGE', useFactory: () => new MemoryStorage() },
    {
      provide: 'PREFERSCOLOR',
      useFactory: () => window.matchMedia('(prefers-color-scheme: dark)'),
    },
    { provide: AuthenticationService, useClass: FakeAuthenticationService },
    provideEnvironmentInitializer(() => {
      // AppModule enregistre ces icônes au démarrage ; ici elles restent vides.
      const registry = inject(MatIconRegistry);
      const sanitizer = inject(DomSanitizer);
      for (const name of ['github', 'discord', 'warning']) {
        registry.addSvgIconLiteral(
          name,
          sanitizer.bypassSecurityTrustHtml('<svg></svg>'),
        );
      }
    }),
  ],
})
export class AppTestingModule {}
