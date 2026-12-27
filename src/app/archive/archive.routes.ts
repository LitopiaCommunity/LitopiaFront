import { Routes } from '@angular/router';
import { FICHE_FOLDERS } from './fiche-path';

/**
 * The pages of the archive. No title here: each page names itself after what it shows, and the
 * router would write its own over it when the view comes straight from the transfer cache.
 */
export const ARCHIVE_ROUTES: Routes = [
  {
    path: 'chroniques/recit',
    loadComponent: () =>
      import('../pages/recit/recit.component').then((m) => m.RecitComponent),
    data: { animation: 'recit' },
  },
  {
    path: `${FICHE_FOLDERS.season}/:slug`,
    loadComponent: () =>
      import('../pages/saison/saison.component').then((m) => m.SaisonComponent),
    data: { animation: 'saison' },
  },
  {
    path: `${FICHE_FOLDERS.event}/:slug`,
    loadComponent: () =>
      import('../pages/evenement/evenement.component').then(
        (m) => m.EvenementComponent,
      ),
    data: { animation: 'evenement' },
  },
  {
    path: 'lieux',
    loadComponent: () =>
      import('../pages/lieux/lieux.component').then((m) => m.LieuxComponent),
    data: { animation: 'lieux' },
  },
  {
    path: `${FICHE_FOLDERS.world}/:slug`,
    loadComponent: () =>
      import('../pages/lieux-monde/lieux-monde.component').then(
        (m) => m.LieuxMondeComponent,
      ),
    data: { animation: 'lieux-monde' },
  },
  {
    path: `${FICHE_FOLDERS.place}/:slug`,
    loadComponent: () =>
      import('../pages/lieu/lieu.component').then((m) => m.LieuComponent),
    data: { animation: 'lieu' },
  },
  {
    path: 'groupes',
    loadComponent: () =>
      import('../pages/groupes/groupes.component').then(
        (m) => m.GroupesComponent,
      ),
    data: { animation: 'groupes' },
  },
  {
    path: `${FICHE_FOLDERS.group}/:slug`,
    loadComponent: () =>
      import('../pages/groupe/groupe.component').then((m) => m.GroupeComponent),
    data: { animation: 'groupe' },
  },
  {
    path: `${FICHE_FOLDERS.player}/:slug`,
    loadComponent: () =>
      import('../pages/membre/membre.component').then((m) => m.MembreComponent),
    data: { animation: 'membre' },
  },
  {
    // Internal and not indexed: goes away once its charts are on the pages of the groups
    path: 'demonstration/factions',
    loadComponent: () =>
      import('../pages/demo-factions/demo-factions.component').then(
        (m) => m.DemoFactionsComponent,
      ),
    data: { animation: 'demonstration' },
  },
];
