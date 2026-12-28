import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../testing/app-testing.module';
import { RuntimeConfigService } from '../runtime-config.service';
import {
  ArchiveMap,
  findMap,
  MapCatalogue,
  roofChoices,
  roofShownOn,
} from './map-catalogue';

const NETHER: ArchiveMap = {
  id: 'litopia_s4_nether',
  name: 'Litopia Saison 4 - Nether',
  season: 'litopia-s4',
  dimension: 'nether',
  roof: {
    full: 'litopia_s4_nether_complet',
    minY: 90,
    maxY: 127,
  },
};
const CUT_ONLY: ArchiveMap = {
  ...NETHER,
  roof: { ...NETHER.roof!, full: null },
};
const SURFACE: ArchiveMap = {
  ...NETHER,
  id: 'litopia_s4_overworld',
  dimension: 'overworld',
  roof: null,
};

describe('la carte d’un lieu', () => {
  it('est celle de sa saison et de sa dimension', () => {
    const maps = [NETHER, SURFACE];
    expect(findMap(maps, 'litopia-s4', 'overworld')).toBe(SURFACE);
    expect(findMap(maps, 'litopia-s4', 'end')).toBeUndefined();
    expect(findMap(maps, 'litopia-s2', 'nether')).toBeUndefined();
  });
});

describe('le toit du Nether', () => {
  it('a trois choix dès que sa carte entière est publiée', () => {
    expect(roofChoices(NETHER)).toEqual(['bati', 'plein', 'masque']);
    expect(roofChoices(CUT_ONLY)).toEqual(['masque']);
    expect(roofChoices(SURFACE)).toEqual([]);
  });

  it('montre d’abord ses constructions, puis ce que l’on demande', () => {
    expect(roofShownOn(NETHER)).toBe('bati');
    expect(roofShownOn(NETHER, null)).toBe('bati');
    for (const roof of roofChoices(NETHER)) {
      expect(roofShownOn(NETHER, roof)).toBe(roof);
    }
  });

  it('reste caché quand sa carte entière n’est pas publiée', () => {
    expect(roofShownOn(CUT_ONLY)).toBe('masque');
    expect(roofShownOn(CUT_ONLY, 'plein')).toBe('masque');
  });

  it('n’existe pas à la surface', () => {
    expect(roofShownOn(SURFACE, 'plein')).toBeNull();
  });
});

describe('MapCatalogue', () => {
  it('lit la liste une seule fois, et recommence après une panne', async () => {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    const catalogue = TestBed.inject(MapCatalogue);
    const http = TestBed.inject(HttpTestingController);
    const url = `${TestBed.inject(RuntimeConfigService).mapArchiveUrl}/`;

    const failure = catalogue.load();
    http.expectOne(url).flush(null, { status: 502, statusText: 'Bad Gateway' });
    await expect(failure).rejects.toThrow();

    const maps = catalogue.load();
    void catalogue.load();
    http.expectOne(url).flush({ maps: [NETHER] });
    expect(await maps).toEqual([NETHER]);

    // Without the map that was looked for: the list is read again
    catalogue.forget();
    void catalogue.load();
    http.expectOne(url).flush({ maps: [] });
    http.verify();
  });
});
