import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { EVENTS, PLACES, SEASONS } from '../../../testing/archive/views';
import { EventCard, FicheRef, Place, PlacePage } from '../../apis/archive-api';
import { PlaceTree } from '../../archive/place-tree';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { RuntimeConfigService } from '../../runtime-config.service';

/** The page of a place, once its view has arrived. */
async function render(view: PlacePage, tree: PlaceTree = {}) {
  const harness = await RouterTestingHarness.create(
    `/lieux/${view.place.slug}`,
  );
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.includes('/v1/pages/places/'))
    .flush(view);
  TestBed.inject(HttpTestingController)
    .match(({ url }) => url.startsWith('/arborescences/'))
    .forEach((request) => request.flush(tree));
  harness.detectChanges();
  return { harness, page: harness.routeNativeElement! };
}

const texts = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

/** A place of which almost nothing is known. */
const UNKNOWN: PlacePage = {
  place: {
    ...PLACES.rich.place,
    aliases: [],
    owners: [],
    contributors: [],
    groups: [],
    parent: null,
    coord: null,
    versions: [],
    description: null,
  },
  children: [],
  routes: [],
  neighbours: [],
  events: [],
  media: [],
  citedBy: [],
  placeViews: [],
  refs: PLACES.rich.refs.filter(({ type }) => type === 'season'),
};

const unknownWith = (
  place: Partial<Place>,
  view: Partial<PlacePage> = {},
): PlacePage => ({
  ...UNKNOWN,
  ...view,
  place: { ...UNKNOWN.place, ...place },
});

/** Other places, one out of two with a picture. */
function placeRefs(count: number): FicheRef[] {
  const model = PLACES.poor.refs.find(({ type }) => type === 'place')!;
  return Array.from({ length: count }, (_, index) => ({
    ...model,
    id: `p${index}`,
    slug: `p${index}`,
    name: `Lieu ${index}`,
    thumb: index % 2 === 0 ? 'vignettes/lieu.webp' : null,
  }));
}

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la fiche d’un lieu', () => {
  it('ouvre un lieu bien illustré sur sa grande image', async () => {
    const [image] = PLACES.rich.media;
    const { page } = await render({
      ...PLACES.rich,
      media: [{ ...image, w: 2560, h: 1369 }],
    });

    expect(page.querySelector('app-banner-image')).not.toBeNull();
    expect(page.querySelector('app-cover-image')).toBeNull();
    expect(page.querySelector('.description')).not.toBeNull();
  });

  it('laisse sur le côté une image trop petite, ou de taille inconnue', async () => {
    const [image] = PLACES.rich.media;
    const { page } = await render({
      ...PLACES.rich,
      media: [{ ...image, w: null, h: null }],
      placeViews: [],
    });

    expect(page.querySelector('app-banner-image')).toBeNull();
    expect(page.querySelector('.facts app-cover-image')).not.toBeNull();
    // It is already there
    expect(page.querySelector('#galerie')).toBeNull();
  });

  it('ouvre sur la carte un lieu qui n’a qu’une petite image, gardée à côté', async () => {
    const [image] = PLACES.rich.media;
    const { page } = await render({
      ...PLACES.rich,
      media: [{ ...image, w: 420, h: 236 }],
    });

    expect(
      page.querySelector('.banner app-place-map .backdrop'),
    ).not.toBeNull();
    expect(page.querySelector('.facts app-cover-image')).not.toBeNull();
    expect(page.querySelector('.on-a-map')!.getAttribute('href')).toBe(
      '/carte/s4?lieu=s4-base-de-dreidro-et-itsvmade',
    );
  });

  it('sans aucune image, met la carte sous un ciel de nuit', async () => {
    const { page } = await render(
      unknownWith({}, { placeViews: PLACES.rich.placeViews }),
    );

    expect(page.querySelector('app-place-opening .moon')).not.toBeNull();
  });

  it('retrouve son image d’ouverture quand les cartes sont éteintes', async () => {
    vi.spyOn(
      TestBed.inject(RuntimeConfigService),
      'isMap3dOn',
      'get',
    ).mockReturnValue(false);
    const { page } = await render(PLACES.rich);

    expect(page.querySelector('app-place-map')).toBeNull();
    expect(page.querySelector('app-banner-image')).not.toBeNull();
  });

  it('montre la vignette d’une construction du créatif', async () => {
    const { page } = await render(PLACES.poor);

    expect(
      page.querySelector('.facts app-archive-image img')!.getAttribute('src'),
    ).toContain(PLACES.poor.place.vignette);
    expect(texts(page, '.subtitle')).toEqual(['Créatif 2019-2021']);
    expect(page.querySelector('#voisins .all-places')!.textContent).toContain(
      'du serveur créatif 2019-2021',
    );
  });

  it('n’a aucune partie vide pour un lieu presque inconnu', async () => {
    const { page } = await render(UNKNOWN);

    expect(texts(page, 'h2')).toEqual([]);
    expect(texts(page, 'dt')).toEqual(['Monde', 'Type']);
    expect(page.querySelector('.facts app-archive-image')).toBeNull();
    expect(page.querySelector('app-rich-text')).toBeNull();
    expect(page.querySelector('app-copy-button')).toBeNull();
  });

  it('donne les coordonnées, même sans la hauteur', async () => {
    const { page } = await render(
      unknownWith({
        coord: { x: 120, y: null, z: -340, dimension: 'nether' },
      }),
    );

    expect(texts(page, 'dt')).toEqual([
      'Monde',
      'Coordonnées',
      'Dimension',
      'Type',
    ]);
    expect(texts(page, 'dd')[1]).toContain('120 / ? / -340');
    expect(
      page.querySelector('app-copy-button button')!.getAttribute('aria-label'),
    ).toBe('Copier /tp 120 ~ -340');
    // Neither the live map nor the Atlas: only the circles have it
    expect(texts(page, '.on-a-map')).toEqual(['Voir dans les cercles']);
  });

  it('mène à la carte en direct pour un lieu du monde ouvert', async () => {
    const { page } = await render(
      unknownWith({
        season: 'ultime',
        coord: { x: 1, y: 2, z: 3, dimension: 'overworld' },
      }),
    );

    const [live, circles] = [...page.querySelectorAll('.on-a-map')].map(
      (link) => link.getAttribute('href'),
    );
    expect(live).toBe(`/carte/ultime?lieu=${UNKNOWN.place.id}`);
    expect(circles).toBe(`/lieux/cercles?dans=${UNKNOWN.place.id}`);
  });

  it('range les sous-lieux : une rangée d’images, puis les autres, repliés', async () => {
    const children = placeRefs(20);
    const { harness, page } = await render(
      unknownWith(
        {},
        {
          children: children.map(({ id }) => id),
          refs: [...UNKNOWN.refs, ...children],
        },
      ),
    );
    const section = page.querySelector<HTMLElement>('#sur-place')!;

    expect(section.querySelectorAll('.large li').length).toBe(6);
    expect(section.querySelectorAll('.small li').length).toBe(14);
    expect(section.querySelectorAll('.folded').length).toBe(8);
    section.querySelector('button')!.click();
    harness.detectChanges();
    expect(section.querySelectorAll('.folded').length).toBe(0);
  });

  it('met les quartiers en avant, puis range le reste par type', async () => {
    const children = placeRefs(14).map((child, index) => ({
      ...child,
      kind: index < 8 ? 'base' : index < 12 ? 'monument' : 'ferme',
    }));
    const { page } = await render(
      unknownWith(
        { id: 'ville', season: 's4' },
        {
          children: children.map(({ id }) => id),
          refs: [...UNKNOWN.refs, ...children],
        },
      ),
      { ville: children.map(({ id }) => id), p0: ['a', 'b'] },
    );

    expect(texts(page, '#sur-place app-place-set-card a')).toEqual(['Lieu 0']);
    expect(texts(page, '#sur-place app-place-set-card .count')).toEqual([
      '2 lieux à l’intérieur',
    ]);
    expect(texts(page, '#sur-place h3')).toEqual([
      'Bases 7',
      'Monuments 4',
      'Et aussi 2',
    ]);
  });

  it('mène d’un sous-lieu à son ensemble et à ses voisins', async () => {
    const [parent, sibling, other] = placeRefs(3);
    const { page } = await render(
      unknownWith(
        { id: 'maison', parent: parent.id },
        {
          neighbours: [
            { place: sibling.id, distance: 12 },
            { place: other.id, distance: 300 },
          ],
          refs: [...UNKNOWN.refs, parent, sibling, other],
        },
      ),
      { [parent.id]: ['maison', sibling.id, 'phare'] },
    );

    expect(texts(page, 'app-part-of a')).toEqual([parent.name]);
    expect(page.querySelector('app-part-of')!.textContent).toContain(
      'avec 2 autres lieux',
    );
    expect(texts(page, 'nav ol a').at(-1)).toBe(parent.name);
    expect(texts(page, '#ensemble app-fiche-cards a')).toEqual([sibling.name]);
    expect(texts(page, '#voisins app-fiche-cards a')).toEqual([other.name]);
  });

  it('garde l’ensemble et les voisins sans l’arborescence', async () => {
    const [parent, sibling] = placeRefs(2);
    const { page } = await render(
      unknownWith(
        { id: 'maison', parent: parent.id },
        {
          neighbours: [{ place: sibling.id, distance: 12 }],
          refs: [...UNKNOWN.refs, parent, sibling],
        },
      ),
    );

    expect(texts(page, 'app-part-of a')).toEqual([parent.name]);
    expect(texts(page, '#voisins app-fiche-cards a')).toEqual([sibling.name]);
    expect(page.querySelector('#ensemble')).toBeNull();
  });

  it('dit de quand vient une autre version, et si on en est sûr', async () => {
    const version = { ...placeRefs(1)[0], seasonName: 'Créatif 2019-2021' };
    const { page } = await render(
      unknownWith(
        {
          versions: [
            {
              place: version.id,
              state: 'identique',
              confidence: 'probable',
              align: null,
            },
          ],
        },
        { refs: [...UNKNOWN.refs, version] },
      ),
    );

    expect(texts(page, '#versions h2')).toEqual(['Sa version en créatif']);
    expect(texts(page, '#versions .detail')).toEqual([
      'Créatif 2019-2021 · identique · rapprochement probable',
    ]);
  });

  it('nomme les habitants à côté des bâtisseurs', async () => {
    const { players } = EVENTS.rich.event;
    const { page } = await render(
      unknownWith(
        { owners: players.slice(0, 1), contributors: players.slice(1, 3) },
        { refs: [...UNKNOWN.refs, ...EVENTS.rich.refs] },
      ),
    );

    expect(texts(page, '#habitants h2')).toEqual(['Bâtisseurs et habitants']);
    expect(page.querySelectorAll('#habitants app-player-list').length).toBe(2);
  });

  it('mène aux lieux d’un chemin, sans ce lieu ni le chemin lui-même', async () => {
    const [here, road, other] = placeRefs(3);
    const { page } = await render(
      unknownWith(
        { id: here.id },
        {
          routes: [
            {
              id: 'r1',
              name: road.name,
              kind: 'glace',
              dimension: 'nether',
              length: 1253.4,
              places: [here.id, road.id, other.id],
            },
          ],
          refs: [...UNKNOWN.refs, here, road, other],
        },
      ),
    );

    expect(texts(page, '.roads .detail')).toEqual([
      'Route de glace · Nether · 1 253 blocs',
    ]);
    expect(texts(page, '.roads a')).toEqual([other.name]);
  });

  it('raconte peu d’événements en grand, et ne montre pas deux fois une image', async () => {
    const [image] = PLACES.rich.media;
    const events = SEASONS.rich.events
      .slice(0, 2)
      .map((event) => ({ ...event, thumb: image.thumb }));
    const { page } = await render(unknownWith({}, { media: [image], events }));

    expect(page.querySelectorAll('app-moment-list li').length).toBe(2);
    expect(page.querySelector('app-moment-list img')).toBeNull();
    expect(page.querySelector('app-event-list')).toBeNull();
  });

  it('ne garde en grand que les plus importants d’une longue liste', async () => {
    const { events } = SEASONS.rich;
    const { page } = await render(unknownWith({}, { events }));
    const isTold = ({ title }: EventCard) =>
      texts(page, 'app-moment-list h3').includes(title);

    expect(page.querySelectorAll('app-moment-list li').length).toBe(3);
    // Each event is once in the page
    expect(page.querySelectorAll('app-event-list li').length).toBe(
      events.length - 3,
    );
    expect(events.filter(isTold).every(({ level }) => level <= 2)).toBe(true);
  });
});
