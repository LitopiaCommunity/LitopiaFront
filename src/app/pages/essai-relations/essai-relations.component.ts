import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { forkJoin, map, Observable, switchMap } from 'rxjs';
import { ArchivePubliqueService, PlayerPage } from '../../apis/archive-api';
import { FicheSectionComponent } from '../../archive/components/fiche-section/fiche-section.component';
import { RelationStarComponent } from '../../archive/components/relation-star/relation-star.component';
import {
  Relations,
  relationsOf,
} from '../../archive/components/relation-star/relations';
import { counted } from '../../archive/french-text';
import { refTable } from '../../archive/refs';
import { freshRequest } from '../../utils/fresh-request';
import { SeoService } from '../../utils/seo.service';
import { injectTransferred } from '../../utils/transferred';

/** From the most linked player to those who only have cards. */
const EXAMPLES = [
  'mrsolarius',
  'dreidro',
  'sekori',
  'gingersong',
  'ppal',
  'itsvmade',
];

interface Example {
  slug: string;
  name: string;
  badge: string;
  relations: Relations;
}

/** The relations of a few players, to try the component on real views. */
@Component({
  selector: 'app-essai-relations',
  imports: [FicheSectionComponent, RelationStarComponent],
  template: `<article>
    <h1>Essai : les relations des joueurs</h1>
    @for (example of examples(); track example.slug) {
      <h2>{{ example.name }}</h2>
      <app-fiche-section
        [anchor]="example.slug"
        title="Ses relations"
        [badge]="example.badge"
      >
        <app-relation-star [relations]="example.relations" />
      </app-fiche-section>
    }
  </article>`,
  styles: `
    article {
      box-sizing: border-box;
      width: 100%;
      max-width: 1200px;
      margin: 0 auto;
      padding: 1.5rem 1rem 4rem;
    }
  `,
})
export class EssaiRelationsComponent {
  private readonly archive = inject(ArchivePubliqueService);
  private readonly transferred = injectTransferred();

  protected readonly examples = toSignal(
    inject(ActivatedRoute).paramMap.pipe(
      map((params) => params.get('slugs')?.split(',') ?? EXAMPLES),
      switchMap((slugs) =>
        this.transferred(`relations-${slugs}`, () => this.load(slugs)),
      ),
      map((pages) => pages.flatMap(examplesOf)),
    ),
  );

  constructor() {
    inject(SeoService).generateTags({
      title: 'Litopia - Essai des relations',
      noindex: true,
    });
  }

  /** Only what the relations need. */
  private load(slugs: string[]): Observable<PlayerPage[]> {
    return forkJoin(
      slugs.map((slug) =>
        this.archive.getPlayerPage(slug, 'body', false, freshRequest()),
      ),
    ).pipe(
      map((pages) =>
        pages.map((page) => ({ ...page, events: [], media: [], citedBy: [] })),
      ),
    );
  }
}

function examplesOf(page: PlayerPage): Example[] {
  const refs = refTable(page.refs);
  const relations = relationsOf(page, refs);
  const examples = [
    { slug: page.player.id, name: page.player.name, relations },
    // The archive does not give the companions yet: his first links stand for them
    ...(relations?.people.length === 2
      ? [
          {
            slug: `${page.player.id}-sans-lien`,
            name: `${page.player.name}, s’il n’avait aucun lien`,
            relations: relationsOf(
              {
                player: { ...page.player, links: [] },
                companions: relations.people.map(({ player }, index) => ({
                  player: player.id,
                  events: 12 - 5 * index,
                })),
              },
              refs,
            ),
          },
        ]
      : []),
  ];
  return examples.flatMap(({ relations, ...example }) =>
    relations
      ? [
          {
            ...example,
            relations,
            badge: counted(
              relations.people.length || relations.companions.length,
              'joueur',
            ),
          },
        ]
      : [],
  );
}
