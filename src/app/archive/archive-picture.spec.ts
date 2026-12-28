import { TestBed } from '@angular/core/testing';
import { ArchiveConfiguration, Media, Picture } from '../apis/archive-api';
import { AppTestingModule } from '../../testing/app-testing.module';
import { SEASONS } from '../../testing/archive/views';
import {
  ArchiveImage,
  archivePicture,
  coveringSizes,
  injectArchivePicture,
  sizePath,
} from './archive-picture';

const PICTURE: Picture = {
  path: 'images/m1',
  w: 1366,
  h: 768,
  widths: [256, 512, 1024, 1366],
};
const IMAGE: ArchiveImage = {
  picture: PICTURE,
  thumb: 'vignettes/m1.webp',
  src: 'medias/m1.png',
};
const describeImage = (image: ArchiveImage) =>
  archivePicture(image, (path) => `/api/archive/${path}`);

describe('archivePicture', () => {
  it('propose les largeurs que l’archive annonce, et aucune autre', () => {
    const picture = describeImage(IMAGE)!;

    for (const format of ['avif', 'webp', 'jpeg'] as const) {
      expect(picture.srcsets![format]).toBe(
        [256, 512, 1024, 1366]
          .map((width) => `/api/archive/images/m1/${width}.${format} ${width}w`)
          .join(', '),
      );
    }
    expect(picture).toMatchObject({
      src: '/api/archive/images/m1/1024.jpeg',
      width: 1366,
      height: 768,
      spare: '/api/archive/vignettes/m1.webp',
    });
  });

  it('va jusqu’à 2560 pour les plus grands écrans', () => {
    const widths = [256, 512, 1024, 1600, 1920, 2048, 2560];
    const large = { ...PICTURE, w: 3840, h: 2160, widths };

    for (const format of ['avif', 'webp', 'jpeg'] as const) {
      expect(
        describeImage({ ...IMAGE, picture: large })!.srcsets![format],
      ).toBe(
        widths
          .map((width) => `/api/archive/images/m1/${width}.${format} ${width}w`)
          .join(', '),
      );
    }
  });

  it('n’agrandit jamais une petite image', () => {
    const small = { ...PICTURE, w: 200, h: 100 };
    expect(
      describeImage({ ...IMAGE, picture: { ...small, widths: [200] } })!
        .srcsets!.avif,
    ).toBe('/api/archive/images/m1/200.avif 200w');
    // Even if the archive were wrong
    expect(
      describeImage({ ...IMAGE, picture: { ...small, widths: [200, 256] } })!
        .srcsets!.avif,
    ).toBe('/api/archive/images/m1/200.avif 200w');
  });

  it('garde la vignette, puis l’original, quand il n’y a pas de tailles', () => {
    const files = [
      { ...IMAGE, picture: null },
      { ...IMAGE, picture: undefined },
      { ...IMAGE, picture: { ...PICTURE, widths: [] } },
      { thumb: null, src: 'medias/m1.png' },
    ].map(describeImage);

    expect(files.map((file) => file?.srcsets)).toEqual([
      null,
      null,
      null,
      null,
    ]);
    expect(files.map((file) => file?.src)).toEqual([
      '/api/archive/vignettes/m1.webp',
      '/api/archive/vignettes/m1.webp',
      '/api/archive/vignettes/m1.webp',
      '/api/archive/medias/m1.png',
    ]);
  });

  it('ne montre rien d’une fiche sans image', () => {
    expect(describeImage({ picture: null, thumb: null })).toBeNull();
  });

  it('ne prend l’original comme secours que s’il n’y a pas de vignette', () => {
    expect(describeImage({ ...IMAGE, thumb: null })!.spare).toBe(
      '/api/archive/medias/m1.png',
    );
    expect(describeImage({ picture: PICTURE, thumb: null })!.spare).toBeNull();
  });
});

describe('injectArchivePicture', () => {
  it('lit les vraies vues, sous l’adresse de l’archive', () => {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    const picture = TestBed.runInInjectionContext(injectArchivePicture);
    const media: Media = SEASONS.rich.media[0];
    const { basePath } = TestBed.inject(ArchiveConfiguration);

    expect(picture(media)).toMatchObject({
      src: `${basePath}/${media.picture!.path}/1024.jpeg`,
      spare: `${basePath}/${media.thumb}`,
    });
    expect(picture(null)).toBeNull();
  });
});

describe('coveringSizes', () => {
  it('prend la plus grande taille d’une image très allongée', () => {
    const strip = { ...IMAGE, picture: { ...PICTURE, w: 1653, h: 124 } };
    expect(coveringSizes(strip, '320px')).toBe('1653px');
  });

  it('garde la largeur du cadre pour les autres, ou sans taille connue', () => {
    expect(coveringSizes(IMAGE, '320px')).toBe('320px');
    expect(coveringSizes({ thumb: null }, '320px')).toBe('320px');
  });
});

describe('sizePath', () => {
  it('donne l’adresse d’une seule taille', () => {
    expect(sizePath(PICTURE, 256, 'webp')).toBe('images/m1/256.webp');
  });
});
