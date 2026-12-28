import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../testing/app-testing.module';
import {
  ATLASES,
  EVENTS,
  GROUPS,
  LISTS,
  PLACES,
  SEASONS,
  WORLDS,
} from '../../testing/archive/views';
import { ARCHIVE_ROUTES } from './archive.routes';
import { typeset } from './french-text';

/**
 * Address of the page, file of its view, view, title. The page of a player also reads the site: it has
 * its own tests.
 */
const PAGES: [string, string, object, string][] = [
  ['/saisons/s4', 'seasons/s4', SEASONS.rich, 'Litopia Saison 4'],
  [
    '/saisons/s8',
    'seasons/s8',
    SEASONS.poor,
    'Litopia Saison 8 — Vallée Fleurie',
  ],
  [
    '/evenements/c011',
    'events/c011',
    EVENTS.rich,
    '« À qui appartient cette île ? »',
  ],
  [
    '/evenements/x-log-s8-record',
    'events/x-log-s8-record',
    EVENTS.poor,
    EVENTS.poor.event.title,
  ],
  [
    '/lieux/s4-base',
    'places/s4-base',
    PLACES.rich,
    'Base de Dreidro et Itsvmade',
  ],
  ['/lieux/crea', 'places/crea', PLACES.poor, PLACES.poor.place.name],
  ['/groupes/likorp', 'groups/likorp', GROUPS.rich, GROUPS.rich.group.name],
  ['/groupes/zebicorps', 'groups/zebicorps', GROUPS.poor, 'ZebiCorps ©'],
  [
    '/lieux/monde/kraftopia',
    'worlds/kraftopia',
    WORLDS.rich,
    'Les 11 lieux de Kraftopia',
  ],
  ['/lieux/monde/s1', 'worlds/s1', WORLDS.poor, 'Les lieux de la saison 1'],
  ['/lieux', 'worlds', LISTS.worlds, 'Les lieux de Litopia'],
  [
    '/lieux/cercles',
    'circles',
    LISTS.circles,
    'Les lieux de Litopia, en cercles',
  ],
  ['/carte/kraftopia', 'atlas/kraftopia', ATLASES.poor, 'L’Atlas de Kraftopia'],
  // Without a world, the one that has the most places
  ['/carte', 'atlas/s4', ATLASES.rich, 'L’Atlas de la saison 4'],
  ['/groupes', 'groups', LISTS.groups, 'Les groupes de Litopia'],
  [
    '/chroniques/recit',
    'chronicles',
    LISTS.chronicles,
    'Les chroniques de Litopia, saison par saison',
  ],
  [
    '/chroniques/frise',
    'timeline',
    LISTS.timeline,
    'La frise chronologique de Litopia',
  ],
  ['/chroniques/galerie', 'gallery', LISTS.gallery, 'La galerie de Litopia'],
];

describe('les pages de l’archive', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [provideRouter(ARCHIVE_ROUTES)],
    });
  });

  it.each(PAGES)('%s montre sa vue', async (address, file, view, title) => {
    const harness = await RouterTestingHarness.create(address);
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url.endsWith(`/v1/pages/${file}.json`))
      .flush(view);
    // The pages of places also ask which place holds which
    TestBed.inject(HttpTestingController)
      .match(({ url }) => url.startsWith('/arborescences/'))
      .forEach((request) => request.flush({}));
    // And the list of the groups, their whole life
    TestBed.inject(HttpTestingController)
      .match(({ url }) => url.endsWith('/factions.json'))
      .forEach((request) => request.flush(LISTS.factions));
    harness.detectChanges();

    const page = harness.routeNativeElement!;
    const titles = [...page.querySelectorAll('h1')].map((h1) => h1.textContent);
    expect(titles).toEqual([typeset(title)]);
    // An empty part has no title
    for (const section of page.querySelectorAll('section[id]')) {
      expect(section.querySelector('p, li, dl, img')).not.toBeNull();
    }
  });
});
