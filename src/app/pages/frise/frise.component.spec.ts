import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS, SEASON_PARTS } from '../../../testing/archive/views';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import {
  choiceFrom,
  coversOf,
  isChosen,
  KINDS,
  silenceBefore,
} from './story-line';

const { timeline } = LISTS;
const { seasons, events } = timeline;
const seasonOf = (id: string) => seasons.find((season) => season.id === id)!;

async function settle({ fixture }: RouterTestingHarness) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  fixture.detectChanges();
}

async function render(address = '/chroniques/frise') {
  const harness = await RouterTestingHarness.create(address);
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.endsWith('/v1/pages/timeline.json'))
    .flush(timeline);
  await settle(harness);
  return { harness, page: harness.routeNativeElement! };
}

const texts = (page: Element, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

/** What the seasons ask for. The tests have no window to scroll: all of them are near. */
const requests = (): TestRequest[] =>
  TestBed.inject(HttpTestingController).match((request) =>
    request.url.includes('/v1/pages/timeline/'),
  );

const button = (page: HTMLElement, words: string) =>
  [...page.querySelectorAll('button')].find((found) =>
    found.textContent!.includes(words),
  )!;

beforeEach(() => {
  // The browser of the tests does not scroll
  Element.prototype.scrollIntoView = vi.fn();
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la frise chronologique', () => {
  it('écrit les événements importants, saison après saison', async () => {
    const { page } = await render();
    expect(texts(page, 'h1')).toEqual(['La frise chronologique de Litopia']);
    expect(texts(page, '[aria-pressed=true]')).toEqual(['Détaillé 117']);
    expect(page.querySelectorAll('app-timeline li').length).toBe(events.length);
    expect(texts(page, 'app-frise-season h2')).toEqual([
      'Kraftopia',
      'Saison 2',
      'Saison Noël',
      'LitoronaVirus',
      'Ultime Saison',
    ]);
    // The page of the server does not ask for more
    expect(requests()).toEqual([]);
  });

  it('dit le temps sans serveur, et que l’histoire continue', async () => {
    const { page } = await render();
    expect(texts(page, '.silence')).toEqual(['5 semaines sans serveur']);
    expect(texts(page, '.future')[0]).toContain(
      'L’Ultime Saison n’est pas terminée.',
    );
  });

  it('mène à la frise avancée, en haut et après le dernier événement', async () => {
    const { page } = await render();
    const links = page.querySelectorAll('a[href="/chroniques/frise/avancee"]');
    expect(links.length).toBe(2);
    const further = page.querySelector('.further')!;
    expect(further.contains(links[1])).toBe(true);
    expect(texts(further, 'h2')).toEqual(['Pour aller plus loin']);
    const last = [...page.querySelectorAll('app-frise-season')].at(-1)!;
    expect(
      last.compareDocumentPosition(further) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('ajoute les autres événements d’une saison quand on les demande', async () => {
    const { harness, page } = await render();
    const season = page.querySelector('#s2')!;
    const more = season.querySelector<HTMLAnchorElement>('.end a')!;
    expect(more.textContent!.trim()).toBe('Voir les 26 autres événements');
    // Without JavaScript, it leads to the page of the season
    expect(more.getAttribute('href')).toBe('/saisons/s2#chronologie');

    more.click();
    harness.detectChanges();
    expect(texts(season, '.end')).toEqual([
      'Chargement des autres événements…',
    ]);
    const [request, ...others] = requests();
    expect(others).toEqual([]);
    request.flush(SEASON_PARTS.timeline);
    await settle(harness);
    expect(season.querySelectorAll('app-timeline li').length).toBe(35);
    expect(season.querySelector('.end')).toBeNull();
    expect(TestBed.inject(Router).url).toBe('/chroniques/frise');
  });

  it('replie une saison quand on choisit un autre niveau', async () => {
    const { harness, page } = await render();
    const season = page.querySelector('#s2')!;
    season.querySelector<HTMLAnchorElement>('.end a')!.click();
    harness.detectChanges();
    requests()[0].flush(SEASON_PARTS.timeline);
    await settle(harness);
    button(page, 'Essentiel').click();
    await settle(harness);
    expect(season.querySelectorAll('app-timeline li').length).toBe(
      events.filter(({ season: id, level }) => id === 's2' && level === 1)
        .length,
    );
  });

  it('retire les saisons qui n’ont rien du type choisi, et le dit quand il ne reste rien', async () => {
    const { harness, page } = await render(
      '/chroniques/frise?niveau=tout&type=jalon',
    );
    // Until they are there, the seasons say that they may have some
    expect(texts(page, '.end')).not.toEqual([]);
    const { events: all } = SEASON_PARTS.timeline;
    for (const request of requests()) {
      request.flush({
        ...SEASON_PARTS.timeline,
        events: all.filter(({ kind }) => kind !== 'jalon'),
      });
    }
    await settle(harness);
    const parts = [...page.querySelectorAll<HTMLElement>('app-frise-season')];
    expect(parts.length).toBe(seasons.length);
    expect(parts.every(({ style }) => style.display === 'none')).toBe(true);
    expect(texts(page, '.nothing')[0]).toContain('Aucun événement de ce type');
    button(page, 'Montrer tous les types').click();
    await settle(harness);
    expect(parts.every(({ style }) => style.display === '')).toBe(true);
    expect(page.querySelector('.nothing')).toBeNull();
  });

  it('propose de réessayer quand l’archive ne répond pas', async () => {
    const { harness, page } = await render();
    const season = page.querySelector('#s2')!;
    season.querySelector<HTMLAnchorElement>('.end a')!.click();
    harness.detectChanges();
    requests()[0].error(new ProgressEvent('error'));
    await settle(harness);
    expect(season.querySelectorAll('app-timeline li').length).toBe(9);

    season.querySelector<HTMLButtonElement>('.end button')!.click();
    harness.detectChanges();
    requests()[0].flush(SEASON_PARTS.timeline);
    await settle(harness);
    expect(season.querySelectorAll('app-timeline li').length).toBe(35);
  });

  it('filtre par type, puis le rend', async () => {
    const { harness, page } = await render();
    const jalons = events.filter(({ kind }) => kind === 'jalon').length;
    button(page, 'Jalons').click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/chroniques/frise?type=jalon');
    expect(page.querySelectorAll('app-timeline li').length).toBe(jalons);
    // Nobody knows yet how many of the others are milestones
    expect(page.querySelector('.end')).toBeNull();

    button(page, 'Jalons').click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toBe('/chroniques/frise');
  });

  it('montre toutes les saisons au niveau « Tout », avec tous leurs événements', async () => {
    const { harness, page } = await render('/chroniques/frise?niveau=tout');
    for (const request of requests()) {
      request.flush(SEASON_PARTS.timeline);
    }
    await settle(harness);
    expect(page.querySelectorAll('app-frise-season').length).toBe(
      seasons.length,
    );
    expect(page.querySelectorAll('#s2 app-timeline li').length).toBe(35);
  });

  it('mène à la recherche dans tous les événements quand il n’y a rien', async () => {
    const { harness, page } = await render(
      '/chroniques/frise?type=chronique&niveau=essentiel',
    );
    expect(page.querySelector('app-frise-season')).toBeNull();
    button(page, 'Chercher').click();
    await settle(harness);
    expect(TestBed.inject(Router).url).toContain('niveau=tout');
    expect(requests().length).toBe(seasons.length);
  });
});

describe('le type « archive »', () => {
  const archived = { ...events[0], level: 2, kind: 'archive' } as const;

  it('fait partie des chroniques', () => {
    expect(KINDS.map(({ kind }) => kind)).toEqual(['jalon', 'chronique']);
    expect(isChosen(archived, 'detaille', 'chronique')).toBe(true);
    expect(isChosen(archived, 'detaille', 'jalon')).toBe(false);
  });

  it('mène aux chroniques depuis une ancienne adresse', () => {
    const ask = (name: string) => (name === 'type' ? 'archive' : null);
    expect(choiceFrom(ask).kind).toBe('chronique');
  });
});

describe('choiceFrom', () => {
  it('oublie ce que le site ne connaît pas', () => {
    expect(choiceFrom(() => 'x')).toEqual({
      level: 'detaille',
      kind: null,
    });
  });
});

describe('silenceBefore', () => {
  it('se tait quand les saisons se suivent, ou que la date est vague', () => {
    expect(silenceBefore(seasonOf('kraftopia'), undefined)).toBeNull();
    expect(silenceBefore(seasonOf('s1'), seasonOf('kraftopia'))).toBeNull();
    expect(silenceBefore(seasonOf('bettermc'), seasonOf('s4'))).toBeNull();
  });
});

describe('coversOf', () => {
  it('garde l’image de chaque saison, une seule fois', () => {
    const covers = coversOf(seasons);
    const pictured = seasons.filter(({ image }) => image).length;
    expect(new Set(covers.map(({ id }) => id)).size).toBe(pictured);
    expect(coversOf([])).toEqual([]);
  });
});
