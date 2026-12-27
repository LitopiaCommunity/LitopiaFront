import { Routes } from '@angular/router';

/** Angular replaces it with `false` in an optimised build: the page and its route are then left out. */
declare const ngDevMode: boolean;

/** « /essais/relations », or « /essais/relations/mumix,sekori » for other players. Never in production. */
export const DEMO_ROUTES: Routes = ngDevMode
  ? ['essais/relations', 'essais/relations/:slugs'].map((path) => ({
      path,
      loadComponent: () =>
        import('./essai-relations.component').then(
          (m) => m.EssaiRelationsComponent,
        ),
      data: { animation: 'essai-relations' },
    }))
  : [];
