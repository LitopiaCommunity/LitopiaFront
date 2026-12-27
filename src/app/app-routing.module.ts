import { ViewportScroller } from '@angular/common';
import { inject, NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ARCHIVE_ROUTES } from './archive/archive.routes';
import { AcceuilComponent } from './pages/acceuil/acceuil.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { VisitedPages } from './utils/visited-pages.service';

const routes: Routes = [
  {
    title: "Litopia - L'Ultime Saison (2016-2026)",
    path: '',
    component: AcceuilComponent,
    data: { animation: 'acceuil' },
  },
  {
    title: 'Litopia - Archives & Téléchargements',
    path: 'archives',
    loadComponent: () =>
      import('./pages/archives/archives.component').then(
        (m) => m.ArchivesComponent,
      ),
    data: { animation: 'archives' },
  },
  {
    title: 'Litopia - Règlement',
    path: 'reglement',
    loadComponent: () =>
      import('./pages/reglement/reglement.component').then(
        (m) => m.ReglementComponent,
      ),
    data: { animation: 'reglement' },
  },
  {
    title: 'Litopia - Membres',
    path: 'membres',
    loadComponent: () =>
      import('./pages/membres/membres.component').then(
        (m) => m.MembresComponent,
      ),
    data: { animation: 'membres' },
  },
  {
    // No title here: the page names itself after the member, and the router would
    // write this one over it when the profile comes straight from the transfer cache.
    path: 'membres/profile/:id',
    loadComponent: () =>
      import('./pages/profil/profil.component').then((m) => m.ProfilComponent),
    data: { animation: 'profil' },
  },
  ...ARCHIVE_ROUTES,
  { path: '**', component: NotFoundComponent, data: { animation: '404' } },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, {
      initialNavigation: 'enabledBlocking',
      scrollPositionRestoration: 'enabled',
      anchorScrolling: 'enabled',
    }),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {
  constructor() {
    // Created now, to know every page since the first one
    inject(VisitedPages);
    inject(ViewportScroller).setOffset(() => [0, headerHeight()]);
  }
}

/** The room that styles.scss leaves above an anchor. */
function headerHeight(): number {
  return parseInt(getComputedStyle(document.documentElement).scrollPaddingTop);
}
