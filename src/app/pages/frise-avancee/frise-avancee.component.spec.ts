import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import eventFiles from '../../../testing/archive/v1/events.json';
import mediaFiles from '../../../testing/archive/v1/media.json';
import playerCards from '../../../testing/archive/v1/pages/players.json';
import searchIndex from '../../../testing/archive/v1/search.json';
import { EVENTS, LISTS, SEASON_PARTS } from '../../../testing/archive/views';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import {
  LinkedEvent,
  LinkedPicture,
  NamedFiche,
  timelineLinks,
} from '../../archive/timeline-links';

const { timeline } = LISTS;
const LINKS = timelineLinks({
  events: eventFiles as unknown as LinkedEvent[],
  pictures: new Map(
    (mediaFiles as unknown as LinkedPicture[]).map((one) => [one.id, one]),
  ),
  fiches: searchIndex as unknown as NamedFiche[],
  players: playerCards.players as never,
  trees: [],
});
const ADDRESS = '/chroniques/frise/avancee';

const asked = (part: string): TestRequest[] =>
  TestBed.inject(HttpTestingController).match(({ url }) => url.includes(part));

async function settle({ fixture }: RouterTestingHarness) {
  // The address, then what it opens, then what this asks for
  for (let turn = 0; turn < 4; turn++) {
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve));
  }
  fixture.detectChanges();
}

async function render(query = '') {
  const harness = await RouterTestingHarness.create(ADDRESS + query);
  asked('/v1/pages/timeline.json')[0].flush(timeline);
  await settle(harness);
  asked('/frise/liens.json').forEach((request) => request.flush(LINKS));
  for (const request of asked('/v1/pages/timeline/')) {
    const isSeason2 = request.request.url.endsWith('/s2.json');
    const events = timeline.events.filter(({ season }) =>
      request.request.url.endsWith(`/${season}.json`),
    );
    request.flush(isSeason2 ? SEASON_PARTS.timeline : { season: null, events });
  }
  await settle(harness);
  asked('/v1/pages/events/').forEach((request) => request.flush(EVENTS.rich));
  await settle(harness);
  return { harness, page: harness.routeNativeElement! };
}

const text = (page: Element, selector: string) =>
  page.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim();
const button = (page: Element, words: string) =>
  [...page.querySelectorAll('button')].find((one) =>
    one.textContent!.includes(words),
  )!;
const press = (page: Element, key: string) =>
  page
    .querySelector('app-time-stage')!
    .dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
const query = () =>
  TestBed.inject(Router).parseUrl(TestBed.inject(Router).url).queryParams;

beforeEach(() => {
  // The browser of the tests has no window, nor a canvas
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(1400);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(500);
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

afterEach(() => vi.restoreAllMocks());

describe('la frise avancée', () => {
  it('montre toute l’histoire, et laisse la frise simple aux moteurs de recherche', async () => {
    const { page } = await render();
    expect(text(page, 'h1')).toBe('Frise avancée');
    expect(page.querySelectorAll('.band').length).toBe(timeline.seasons.length);
    expect(page.querySelectorAll('.milestone').length).toBe(
      timeline.events.filter(({ level }) => level === 1).length,
    );
    expect(
      document.head
        .querySelector('meta[name="robots"]')
        ?.getAttribute('content'),
    ).toBe('noindex');
    expect(query()).toEqual({});
  });

  it('ouvre la fiche d’un moment à côté, sans quitter la page, puis la ferme', async () => {
    const { harness, page } = await render();
    page.querySelector<HTMLElement>('[data-event="j03"]')!.click();
    await settle(harness);
    asked('/v1/pages/events/j03').forEach((one) => one.flush(EVENTS.rich));
    await settle(harness);
    expect(text(page, 'app-timeline-sheet h2')).toBe(
      'Ouverture de la Saison 2',
    );
    expect(query()['fiche']).toBe('j03');
    expect(text(page, 'app-timeline-sheet .players')).toBe('Joueurs');

    press(page, 'Escape');
    await settle(harness);
    expect(page.querySelector('app-timeline-sheet')).toBeNull();
    expect(query()['fiche']).toBeUndefined();
  });

  it('ne montre pas en grand l’image d’un écran', async () => {
    const { harness, page } = await render();
    const { thumb } = timeline.events.find(({ id }) => id === 'j03')!;
    page.querySelector<HTMLElement>('[data-event="j03"]')!.click();
    await settle(harness);
    expect(page.querySelector('app-timeline-sheet .opening')).not.toBeNull();

    const [image] = EVENTS.rich.media;
    const media = [{ ...image, thumb, tags: ['site-web'] }];
    asked('/v1/pages/events/').forEach((one) =>
      one.flush({ ...EVENTS.rich, media }),
    );
    await settle(harness);
    expect(page.querySelector('app-timeline-sheet .opening')).toBeNull();
    expect(
      page.querySelectorAll('app-timeline-sheet app-screen-shelf li').length,
    ).toBe(1);
  });

  it('va d’un moment essentiel à l’autre avec les flèches', async () => {
    const { harness, page } = await render('?fiche=j03');
    const first = text(page, 'app-timeline-sheet h2');
    press(page, 'ArrowRight');
    await settle(harness);
    const second = text(page, 'app-timeline-sheet h2');
    expect(second).not.toBe(first);
    press(page, 'ArrowLeft');
    await settle(harness);
    expect(text(page, 'app-timeline-sheet h2')).toBe(first);
  });

  it('range les événements par groupe, et ouvre le groupe', async () => {
    const { harness, page } = await render();
    button(page, 'Groupes').click();
    await settle(harness);
    expect(query()['rangees']).toBe('groupe');
    expect(page.querySelectorAll('.lane').length).toBe(1);
    page.querySelector<HTMLElement>('.lane button')!.click();
    await settle(harness);
    expect(query()['fiche']).toBe('likorp');
    expect(page.querySelectorAll('app-timeline-sheet .events li').length).toBe(
      2,
    );
  });

  it('ne garde que les événements d’une fiche', async () => {
    const { harness, page } = await render('?fiche=likorp');
    button(page, 'Ne garder que ça').click();
    await settle(harness);
    expect(query()['avec']).toBe('likorp');
    expect(text(page, '.alone')).toContain('Seulement');
    // The time has come close to both of them
    const cards = [...page.querySelectorAll<HTMLElement>('.event')];
    expect(cards.map(({ dataset }) => dataset['event'])).toEqual([
      'j59',
      'c330',
    ]);
  });

  it('demande les saisons qui manquent quand l’adresse ouvre une petite histoire', async () => {
    const small = SEASON_PARTS.timeline.events.find(
      ({ level }) => level === 4,
    )!;
    const { page } = await render(`?niveau=essentiel&fiche=${small.id}`);
    expect(text(page, 'app-timeline-sheet header .when')).toContain('Saison 2');
  });

  it('dit qu’une partie manque, et la redemande', async () => {
    const harness = await RouterTestingHarness.create(ADDRESS);
    asked('/v1/pages/timeline.json')[0].flush(timeline);
    await settle(harness);
    asked('/frise/liens.json')[0].flush(LINKS);
    const requests = asked('/v1/pages/timeline/');
    expect(requests.length).toBe(timeline.seasons.length);
    requests.forEach((request) => request.error(new ProgressEvent('error')));
    await settle(harness);
    const page = harness.routeNativeElement!;
    expect(text(page, '.over')).toContain('n’a pas répondu');
    button(page, 'Réessayer').click();
    await settle(harness);
    expect(asked('/v1/pages/timeline/').length).toBe(timeline.seasons.length);
  });
});
