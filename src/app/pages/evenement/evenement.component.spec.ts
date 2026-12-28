import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { EVENTS } from '../../../testing/archive/views';
import { Event, EventPage } from '../../apis/archive-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { typeset } from '../../archive/french-text';

/** The page of an event, once its view has arrived. */
async function render(view: EventPage): Promise<HTMLElement> {
  const harness = await RouterTestingHarness.create(
    `/evenements/${view.event.slug}`,
  );
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.includes('/v1/pages/events/'))
    .flush(view);
  harness.detectChanges();
  return harness.routeNativeElement!;
}

const texts = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

/** A text of the archive, as `texts` reads it. */
const printed = (text: string) => typeset(text).replace(/\s+/g, ' ').trim();

const withEvent = (view: EventPage, changes: Partial<Event>): EventPage => ({
  ...view,
  event: { ...view.event, ...changes },
});

beforeEach(() => {
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la fiche d’un événement', () => {
  it('montre tout un événement riche', async () => {
    const page = await render(EVENTS.rich);
    const { event, media } = EVENTS.rich;

    expect(texts(page, 'h1')).toEqual([printed(event.title)]);
    expect(texts(page, '.lead')).toEqual([printed(event.summary!)]);
    expect(texts(page, '.subtitle')).toEqual(['9 mai 2018']);
    expect(texts(page, 'app-badge')[0]).toBe('Événement');
    expect(texts(page, 'h2')).toEqual([
      'Récit',
      'Joueurs',
      'Lieux',
      'Galerie',
      'Sur le même sujet',
    ]);
    expect(texts(page, 'app-infobox dt')).toEqual(['Date', 'Saison']);
    expect(
      page.querySelector('app-opening-banner a')!.getAttribute('href'),
    ).toContain(media[0].src);
    expect(page.querySelector('.story app-cover-image')).not.toBeNull();
    // The first image already opens the page, the second one is beside the story
    expect(page.querySelectorAll('app-gallery li').length).toBe(
      media.length - 2,
    );
    expect(page.querySelectorAll('app-event-players li').length).toBe(5);
    expect(texts(page, 'app-event-players .group')).toEqual([
      'Les trois exilés',
      'Litodieux',
      'Litodieux',
      'Litodieux',
    ]);
    expect(page.querySelectorAll('#lieux li').length).toBe(5);
    expect(page.querySelectorAll('app-previous-next a').length).toBe(2);
  });

  it('sans image, résumé ni lieu, ne montre aucun bloc vide', async () => {
    const page = await render(EVENTS.poor);

    expect(page.querySelector('app-opening-banner img')).toBeNull();
    expect(page.querySelector('app-opening-banner .moon')).not.toBeNull();
    expect(page.querySelector('.lead')).toBeNull();
    expect(texts(page, 'h2')).toEqual([
      'Récit',
      'Joueurs',
      'Sur le même sujet',
    ]);
    expect(texts(page, 'app-infobox dd')).toEqual([
      '29 juin 2024',
      '21 h 33',
      'Saison 8',
    ]);
  });

  it('sans joueur ni événement proche, ne garde que son récit', async () => {
    const page = await render({
      ...withEvent(EVENTS.poor, { players: [], related: [] }),
      previous: null,
      next: null,
    });
    expect(texts(page, 'h2')).toEqual(['Récit']);
    expect(page.querySelector('app-previous-next a')).toBeNull();
  });

  it('nomme ceux qui n’ont pas de fiche', async () => {
    const playersOther = ['les inscrits'];
    const page = await render(
      withEvent(EVENTS.poor, { players: [], playersOther }),
    );
    expect(texts(page, 'app-event-players p')).toEqual(['Avec les inscrits.']);
  });

  it('sans image, s’ouvre sur le lieu où il s’est passé', async () => {
    const { media, event, refs } = EVENTS.rich;
    const place = refs.find(
      ({ id, thumb }) => event.places.includes(id) && thumb,
    )!;
    const page = await render({ ...EVENTS.rich, media: [] });
    const frame = page.querySelector('app-opening-banner .frame')!;

    expect(media.length).toBeGreaterThan(0);
    expect(frame.getAttribute('href')).toBe(`/lieux/${place.slug}`);
    expect(texts(page, '.plaque')).toEqual([printed(place.name)]);
    expect(page.querySelector('app-gallery')).toBeNull();
    // Its story has no picture beside it: the players take the place
    expect(page.querySelectorAll('.pair app-fiche-section').length).toBe(2);
  });

  it('dit une date floue comme on la connaît', async () => {
    const page = await render(
      withEvent(EVENTS.poor, {
        date: null,
        datePrecision: 'season',
        time: null,
      }),
    );
    expect(texts(page, '.subtitle')).toEqual(['Pendant la saison']);
    expect(texts(page, 'app-infobox dt')).toEqual(['Date', 'Saison']);
  });

  it('ne répète pas l’heure que la date dit déjà', async () => {
    const dateLabel = '29 juin 2024, 21 h 33';
    const page = await render(withEvent(EVENTS.poor, { dateLabel }));
    expect(texts(page, 'app-infobox dt')).toEqual(['Date', 'Saison']);
  });

  it('dit en toutes lettres qu’il est essentiel', async () => {
    const page = await render(withEvent(EVENTS.rich, { prio: 1 }));
    expect(texts(page, 'app-badge')[0]).toBe('Événement essentiel');
  });

  it('montre les chiffres, et plusieurs groupes avec les joueurs', async () => {
    const page = await render(
      withEvent(EVENTS.rich, {
        groups: ['litodieux', 'trois-exiles'],
        figures: [{ label: 'Chiffres', text: '**4 674 messages** en août.' }],
      }),
    );
    expect(texts(page, 'h2').slice(0, 3)).toEqual([
      'Récit',
      'Dans les archives',
      'Joueurs et groupes',
    ]);
    expect(texts(page, '#traces strong')).toEqual(['4 674 messages']);
    expect(texts(page, 'app-fiche-chips li').length).toBe(2);
    expect(texts(page, 'app-infobox dt')).toContain('Groupe principal');
  });

  it('ne remontre pas en grand l’image qui ouvre la page', async () => {
    const [opening] = EVENTS.rich.media;
    const [place] = EVENTS.rich.event.places;
    const page = await render({
      ...withEvent(EVENTS.rich, { places: [place] }),
      placeViews: [],
      refs: EVENTS.rich.refs.map((ref) =>
        ref.id === place ? { ...ref, thumb: opening.thumb } : ref,
      ),
    });
    expect(texts(page, 'h2')).toContain('Lieu');
    expect(page.querySelector('#lieux app-picture-card')).toBeNull();
    expect(page.querySelectorAll('#lieux app-fiche-card').length).toBe(1);
  });

  it('montre un de ses lieux en 3D, une seule fois', async () => {
    const page = await render(EVENTS.rich);
    const links = [
      ...page.querySelectorAll('#lieux a[href="/lieux/s2-chez-torium"]'),
    ];

    expect(page.querySelectorAll('#lieux app-place-map')).toHaveLength(1);
    expect(links).toHaveLength(1);
  });

  it('montre un lieu d’un autre monde quand le sien n’a plus de carte', async () => {
    const page = await render({
      ...withEvent(EVENTS.rich, { places: [] }),
      placeViews: EVENTS.rich.placeViews,
    });

    expect(texts(page, 'h2')).toContain('Lieu');
    expect(texts(page, '#lieux app-place-map-cards .detail')).toEqual([
      'Base · Saison 2',
    ]);
  });
});
