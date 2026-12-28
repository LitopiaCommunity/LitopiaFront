import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS, SEASON_PARTS } from '../../../testing/archive/views';
import type { GalleryViewerData } from '../../archive/components/gallery/gallery-viewer/gallery-viewer.component';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { wallPictures } from './pictures';

const { gallery } = LISTS;
const noel = SEASON_PARTS.gallery;

async function settle({ fixture }: RouterTestingHarness) {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  fixture.detectChanges();
}

async function render() {
  const harness = await RouterTestingHarness.create('/chroniques/galerie');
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
    const tile = page.querySelector('app-gallery-chapter li')!;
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
    seasonGallery()[0].flush(noel);
    await settle(harness);
    const files = [...season.querySelectorAll('.picture')].map((link) =>
      link.getAttribute('href'),
    );
    expect(files.length).toBe(28);
    expect(new Set(files).size).toBe(28);
    expect(season.querySelector('.end')).toBeNull();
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
    expect(open.mock.calls[0][1]!.data).toMatchObject({
      media: images,
      index: 1,
    });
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

describe('wallPictures', () => {
  it('borne les images trop longues, et devine la taille des autres', () => {
    const [image] = noel.images;
    const ratios = [0.2, 1.5, 16, null].map(
      (ratio) => wallPictures([{ ...image, ratio }], new Map())[0].ratio,
    );
    expect(ratios).toEqual([0.6, 1.5, 3, 16 / 9]);
  });
});
