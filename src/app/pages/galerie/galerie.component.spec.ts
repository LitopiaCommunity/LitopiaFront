import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { Location } from '@angular/common';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS, SEASON_PARTS } from '../../../testing/archive/views';
import { sizeOf } from '../../archive/screen-pictures';
import type {
  GalleryViewerComponent,
  GalleryViewerData,
} from '../../archive/components/gallery/gallery-viewer/gallery-viewer.component';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { Motion } from '../../motion/motion.service';
import { wallPictures } from './pictures';

const { gallery } = LISTS;
const noel = SEASON_PARTS.gallery;

async function settle({ fixture }: RouterTestingHarness) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  fixture.detectChanges();
}

async function render(fragment = '') {
  const harness = await RouterTestingHarness.create(
    `/chroniques/galerie${fragment}`,
  );
  TestBed.inject(HttpTestingController)
    .expectOne((request) => request.url.endsWith('/v1/pages/gallery.json'))
    .flush(gallery);
  await settle(harness);
  return { harness, page: harness.routeNativeElement! };
}

const seasonGallery = () =>
  TestBed.inject(HttpTestingController).match((request) =>
    request.url.includes('/v1/pages/gallery/'),
  );

beforeEach(() => {
  // The browser of the tests does not scroll
  Element.prototype.scrollIntoView = vi.fn();
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [provideRouter(ARCHIVE_ROUTES)],
  });
});

describe('la galerie', () => {
  it('montre les plus belles images de chaque saison', async () => {
    const { page } = await render();
    expect(page.querySelectorAll('app-gallery-chapter').length).toBe(14);
    expect(page.querySelectorAll('app-gallery-chapter li').length).toBe(42);
    expect(page.querySelector('.subtitle')!.textContent).toMatch(
      /^1\s980 images · 14 saisons$/,
    );
    expect(seasonGallery()).toEqual([]);
  });

  it('mène de chaque image à la fiche qui la montre', async () => {
    const { page } = await render();
    const [first] = gallery.seasons[0].images;
    const source = gallery.refs.find(({ id }) => id === first.sources[0])!;
    const tile = page.querySelector(`li:has([href$="${first.src}"])`)!;
    expect(tile.querySelector('.legend a')!.getAttribute('href')).toContain(
      `/${source.slug}`,
    );
    // The original file, for those who have no JavaScript
    expect(tile.querySelector('.picture')!.getAttribute('href')).toContain(
      first.src,
    );
  });

  it('ajoute toutes les images d’une saison, sans répéter les premières', async () => {
    const { harness, page } = await render();
    const season = page.querySelector('#noel')!;
    const more = season.querySelector<HTMLAnchorElement>('.end a')!;
    expect(more.textContent!.trim()).toBe('Voir les 25 autres images');
    expect(more.getAttribute('href')).toBe('/saisons/noel#galerie');

    more.click();
    harness.detectChanges();
    harness.detectChanges();
    // Neither the focus nor the counts before they are there
    expect(season.contains(document.activeElement)).toBe(false);
    expect(season.querySelector('.count')).toBeNull();
    seasonGallery()[0].flush(noel);
    await settle(harness);
    const files = [...season.querySelectorAll('.picture')].map((link) =>
      link.getAttribute('href'),
    );
    expect(files.length).toBe(28);
    expect(new Set(files).size).toBe(28);
    expect(season.querySelector('.end')).toBeNull();
    // The button is gone: the focus is on the first picture
    expect(season.querySelector('.picture')).toBe(document.activeElement);
  });

  it('coupe une saison en mois, chacun avec son compte et son adresse', async () => {
    const { harness, page } = await render();
    const season = page.querySelector('#noel')!;
    season.querySelector<HTMLAnchorElement>('.end a')!.click();
    harness.detectChanges();
    seasonGallery()[0].flush(noel);
    await settle(harness);
    const months = [...season.querySelectorAll('h3')];
    expect(
      months.map((month) => month.textContent!.replace(/\s+/g, ' ').trim()),
    ).toEqual(['Décembre 2019 8 images', 'Janvier 2020 20 images']);
    expect(months[1].querySelector('a')!.getAttribute('href')).toBe(
      '/chroniques/galerie#noel-2020-01',
    );
    expect(season.querySelector('#noel-2020-01')).not.toBeNull();
  });

  it('montre en petit les images d’écran, à la fin de leur mois', async () => {
    const { harness, page } = await render();
    const season = page.querySelector('#noel')!;
    season.querySelector<HTMLAnchorElement>('.end a')!.click();
    harness.detectChanges();
    seasonGallery()[0].flush(noel);
    await settle(harness);
    const small = noel.images.filter((image) => sizeOf(image) === 'small');
    expect(small.length).toBeGreaterThan(0);
    const shelved = [
      ...season.querySelectorAll('app-screen-shelf .picture'),
    ].map((link) => link.getAttribute('href')!);
    expect(shelved.length).toBe(small.length);
    expect(
      small.every(({ src }) => shelved.some((href) => href.endsWith(src))),
    ).toBe(true);

    // From the shelf, the viewer opens on the right one
    const open = vi.spyOn(TestBed.inject(MatDialog), 'open');
    const links = [...season.querySelectorAll<HTMLElement>('.picture')];
    const last = links.at(-1)!;
    last.click();
    await vi.waitFor(() => expect(open).toHaveBeenCalled());
    const { media, index } = open.mock.calls[0][1]!.data as GalleryViewerData;
    expect(last.getAttribute('href')).toContain(media[index].src);
    expect(media.map(({ src }) => src)).toEqual(
      links.map((link) =>
        link.getAttribute('href')!.replace(/^.*\/(?=medias\/)/, ''),
      ),
    );
  });

  it('va d’un coup au mois qui vient de se déplier, puis en glissant', async () => {
    vi.spyOn(TestBed.inject(Motion), 'isAllowed').mockReturnValue(true);
    const scroll = vi.mocked(Element.prototype.scrollIntoView);
    const { harness } = await render('#noel-2020-01');
    seasonGallery()[0].flush(noel);
    await settle(harness);
    // The browser would move the end of a slow scroll by the height of what has just come
    expect(scroll.mock.calls).toEqual([[{ behavior: 'instant' }]]);

    await harness.navigateByUrl('/chroniques/galerie#noel-2019-12');
    await settle(harness);
    expect(scroll.mock.calls.slice(1)).toEqual([[{ behavior: 'smooth' }]]);
  });

  it('déplie la saison jusqu’au mois de l’adresse', async () => {
    const { harness, page } = await render('#noel-2020-01');
    seasonGallery()[0].flush(noel);
    await settle(harness);
    expect(page.querySelectorAll('#noel li').length).toBe(28);
    expect(page.querySelector('#noel-2020-01')).not.toBeNull();
    // The others wait
    expect(seasonGallery()).toEqual([]);
  });

  it('propose de réessayer quand l’archive ne répond pas', async () => {
    const { harness, page } = await render();
    const season = page.querySelector('#noel')!;
    season.querySelector<HTMLAnchorElement>('.end a')!.click();
    harness.detectChanges();
    seasonGallery()[0].error(new ProgressEvent('error'));
    await settle(harness);
    expect(season.querySelectorAll('li').length).toBe(3);
    season.querySelector<HTMLButtonElement>('.end button')!.click();
    harness.detectChanges();
    expect(seasonGallery().length).toBe(1);
  });

  it('ouvre la visionneuse sur l’image choisie, parmi celles de sa saison', async () => {
    const { page } = await render();
    const open = vi.spyOn(TestBed.inject(MatDialog), 'open');
    page.querySelectorAll<HTMLAnchorElement>('#s2 .picture')[1].click();
    await vi.waitFor(() => expect(open).toHaveBeenCalled());
    const { images } = gallery.seasons.find(({ id }) => id === 's2')!;
    const { media, index } = open.mock.calls[0][1]!.data as GalleryViewerData;
    expect(index).toBe(1);
    expect(media.map(({ id }) => id).sort()).toEqual(
      images.map(({ id }) => id).sort(),
    );
  });

  it('donne à la visionneuse toute la saison, sans déplier le mur', async () => {
    const { page } = await render();
    const open = vi.spyOn(TestBed.inject(MatDialog), 'open');
    const season = page.querySelector('#noel')!;
    season.querySelector<HTMLAnchorElement>('.picture')!.click();
    await vi.waitFor(() => expect(open).toHaveBeenCalled());
    const { media, later } = open.mock.calls[0][1]!.data as GalleryViewerData;
    expect(media).toHaveLength(3);
    expect(later!.total).toBe(28);
    const others = later!.load();
    seasonGallery()[0].flush(noel);
    const ids = [...media, ...(await others)].map(({ id }) => id);
    expect(new Set(ids).size).toBe(28);
    expect(season.querySelectorAll('li').length).toBe(3);
  });

  it('donne à la visionneuse les fiches des images, et le dé de toutes les saisons', async () => {
    const { page } = await render();
    const open = vi.spyOn(TestBed.inject(MatDialog), 'open');
    page.querySelector<HTMLAnchorElement>('#noel .picture')!.click();
    await vi.waitFor(() => expect(open).toHaveBeenCalled());
    const { media, later, lucky } = open.mock.calls[0][1]!
      .data as GalleryViewerData;
    expect(lucky).toHaveLength(42);
    const load = later!.load();
    seasonGallery()[0].flush(noel);
    const sources = new Map(noel.images.map((image) => [image.id, image]));
    for (const { id, fiches } of [...media, ...(await load)]) {
      expect(fiches!.map((fiche) => fiche.id)).toEqual(
        sources.get(id)!.sources,
      );
    }
  });

  it('ouvre une image au hasard, parmi celles que le dé peut encore tirer', async () => {
    const { page } = await render();
    const open = vi.spyOn(TestBed.inject(MatDialog), 'open');
    page.querySelector<HTMLButtonElement>('.dice')!.click();
    await vi.waitFor(() => expect(open).toHaveBeenCalled());
    const { media, lucky } = open.mock.calls[0][1]!.data as GalleryViewerData;
    expect(media).toHaveLength(42);
    // The very same: the die then only moves among them
    expect(lucky).toBe(media);
  });

  it('n’ouvre qu’une visionneuse pour un double clic', async () => {
    const { page } = await render();
    const dialog = TestBed.inject(MatDialog);
    const open = vi.spyOn(dialog, 'open');
    const picture = page.querySelector<HTMLAnchorElement>('#s2 .picture')!;
    picture.click();
    picture.click();
    await vi.waitFor(() => expect(open).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(dialog.openDialogs).toHaveLength(1);
    dialog.closeAll();
  });
});

describe('l’image de la visionneuse, dans l’adresse', () => {
  const lastOfNoel = noel.images.at(-1)!;
  const address = () => TestBed.inject(Router).url;
  const viewers = () => TestBed.inject(MatDialog).openDialogs;
  const shown = () =>
    (
      viewers()[0]?.componentInstance as GalleryViewerComponent | undefined
    )?.item().id;

  beforeEach(() => {
    // What the browser of the tests does not have
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = () => undefined;
        disconnect = () => undefined;
      },
    );
    Element.prototype.scrollTo ??= () => undefined;
    vi.spyOn(window, 'scrollTo').mockReturnValue();
    // The application does it when it starts
    TestBed.inject(Router).setUpLocationChangeListener();
  });

  afterEach(() => {
    TestBed.inject(MatDialog).closeAll();
    vi.unstubAllGlobals();
  });

  it('est une étape de l’historique, que la croix retire', async () => {
    const { page } = await render('#noel');
    const [best] = gallery.seasons.find(({ id }) => id === 'noel')!.images;
    page
      .querySelector<HTMLElement>(`#noel .picture[href$="${best.src}"]`)!
      .click();
    await vi.waitFor(() => expect(shown()).toBe(best.id));
    expect(address()).toBe(
      `/chroniques/galerie?saison=noel&image=${best.id}#noel`,
    );
    viewers()[0].componentInstance.close();
    await vi.waitFor(() => expect(address()).toBe('/chroniques/galerie#noel'));
    expect(viewers()).toHaveLength(0);
  });

  it('suit la visionneuse, et « Précédent » y ramène depuis une fiche', async () => {
    const { harness, page } = await render();
    page.querySelector<HTMLElement>('.dice')!.click();
    await vi.waitFor(() => expect(viewers()).toHaveLength(1));
    viewers()[0].componentInstance.move(1);
    const id = shown()!;
    await vi.waitFor(() =>
      expect(address()).toBe(`/chroniques/galerie?image=${id}`),
    );
    // Still there: the address has only followed it
    expect(viewers()).toHaveLength(1);

    await TestBed.inject(Router).navigateByUrl('/evenements/c107');
    await vi.waitFor(() => expect(viewers()).toHaveLength(0));
    expect(address()).toBe('/evenements/c107');

    TestBed.inject(Location).back();
    await vi.waitFor(() => {
      harness.detectChanges();
      TestBed.inject(HttpTestingController)
        .match((request) => request.url.endsWith('/v1/pages/gallery.json'))
        .forEach((request) => request.flush(gallery));
      expect(shown()).toBe(id);
    });
  });

  it('se ferme avec « Précédent »', async () => {
    const { page } = await render();
    page.querySelector<HTMLElement>('.dice')!.click();
    await vi.waitFor(() => expect(viewers()).toHaveLength(1));
    TestBed.inject(Location).back();
    await vi.waitFor(() => expect(viewers()).toHaveLength(0));
    await vi.waitFor(() => expect(address()).toBe('/chroniques/galerie'));
  });

  it('déplie la saison pour une image qui n’est pas encore au mur', async () => {
    const { harness, page } = await render(
      `?saison=noel&image=${lastOfNoel.id}`,
    );
    seasonGallery()[0].flush(noel);
    await settle(harness);
    await vi.waitFor(() => expect(shown()).toBe(lastOfNoel.id));
    expect(page.querySelectorAll('#noel li').length).toBe(28);
    // Nothing before it on the site: the cross stays on the page
    viewers()[0].componentInstance.close();
    await vi.waitFor(() => expect(address()).toBe('/chroniques/galerie'));
  });

  it('s’en va quand l’archive ne la connaît pas', async () => {
    const { harness } = await render('?saison=noel&image=perdue');
    seasonGallery()[0].flush(noel);
    await settle(harness);
    await vi.waitFor(() => expect(address()).toBe('/chroniques/galerie'));
    expect(viewers()).toHaveLength(0);
  });
});

describe('le mur, au retour d’une fiche', () => {
  beforeEach(() => TestBed.inject(Router).setUpLocationChangeListener());

  it('a encore ses saisons dépliées, à la même hauteur', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockReturnValue();
    vi.spyOn(
      TestBed.inject(ViewportRuler),
      'getViewportScrollPosition',
    ).mockReturnValue({ top: 4200, left: 0 });
    const { harness, page } = await render();
    page.querySelector<HTMLElement>('#noel .end a')!.click();
    harness.detectChanges();
    seasonGallery()[0].flush(noel);
    await settle(harness);
    expect(page.querySelectorAll('#noel li').length).toBe(28);

    page.querySelector<HTMLElement>('#noel .legend a')!.click();
    await vi.waitFor(() =>
      expect(TestBed.inject(Router).url).not.toContain('galerie'),
    );
    scroll.mockClear();

    TestBed.inject(Location).back();
    await vi.waitFor(() => {
      harness.detectChanges();
      TestBed.inject(HttpTestingController)
        .match((request) => request.url.endsWith('/v1/pages/gallery.json'))
        .forEach((request) => request.flush(gallery));
      expect(scroll).toHaveBeenCalledWith({ top: 4200, behavior: 'instant' });
    });
    const wall = harness.routeNativeElement!;
    expect(wall.querySelectorAll('#noel li').length).toBe(28);
    // The others are still folded
    expect(wall.querySelectorAll('#s2 li').length).toBe(3);
  });

  it('commence en haut pour une nouvelle visite', async () => {
    const scroll = vi.spyOn(window, 'scrollTo').mockReturnValue();
    const { page } = await render();
    expect(page.querySelectorAll('#noel li').length).toBe(3);
    expect(scroll).not.toHaveBeenCalled();
  });
});

describe('wallPictures', () => {
  it('borne les images trop longues, et devine la taille des autres', () => {
    const [image] = noel.images;
    const ratios = [0.2, 1.5, 3.5, null].map(
      (ratio) =>
        wallPictures([{ ...image, tags: [], ratio }], new Map(), null)[0].ratio,
    );
    expect(ratios).toEqual([0.6, 1.5, 3, 16 / 9]);
  });
});
