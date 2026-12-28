import { Routes } from '@angular/router';
import {
  ATLAS_FOLDER,
  atlasPath,
  FICHE_FOLDERS,
  FIRST_ATLAS_WORLD,
} from './fiche-path';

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
    path: 'chroniques/frise',
    loadComponent: () =>
      import('../pages/frise/frise.component').then((m) => m.FriseComponent),
    data: { animation: 'frise' },
  },
  {
    path: 'chroniques/frise/avancee',
    loadComponent: () =>
      import('../pages/frise-avancee/frise-avancee.component').then(
        (m) => m.FriseAvanceeComponent,
      ),
    data: { animation: 'frise-avancee' },
  },
  {
    path: 'chroniques/galerie',
    loadComponent: () =>
      import('../pages/galerie/galerie.component').then(
        (m) => m.GalerieComponent,
      ),
    data: { animation: 'galerie' },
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
  // Before the places: « cercles » is not one of them
  {
    path: 'lieux/cercles',
    loadComponent: () =>
      import('../pages/lieux-cercles/lieux-cercles.component').then(
        (m) => m.LieuxCerclesComponent,
      ),
    data: { animation: 'lieux-cercles' },
  },
  {
    path: ATLAS_FOLDER,
    pathMatch: 'full',
    redirectTo: atlasPath(FIRST_ATLAS_WORLD),
  },
  {
    path: `${ATLAS_FOLDER}/:slug`,
    loadComponent: () =>
      import('../pages/atlas/atlas.component').then((m) => m.AtlasComponent),
    data: { animation: 'atlas' },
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
    path: 'reseau',
    loadComponent: () =>
      import('../pages/reseau/reseau.component').then((m) => m.ReseauComponent),
    data: { animation: 'reseau' },
  },
  {
    path: `${FICHE_FOLDERS.player}/:slug`,
    loadComponent: () =>
      import('../pages/membre/membre.component').then((m) => m.MembreComponent),
    data: { animation: 'membre' },
  },
];
