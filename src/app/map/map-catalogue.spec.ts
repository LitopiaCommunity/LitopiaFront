import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../testing/app-testing.module';
import { RuntimeConfigService } from '../runtime-config.service';
import { ArchiveMap, findMap, MapCatalogue, mapIdAt } from './map-catalogue';

const NETHER: ArchiveMap = {
  id: 'litopia_s4_nether',
  name: 'Litopia Saison 4 - Nether',
  season: 'litopia-s4',
  dimension: 'nether',
  roof: { full: 'litopia_s4_nether_complet', minY: 90, maxY: 127 },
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

  it.each([
    [109, undefined, 'litopia_s4_nether_complet'],
    [90, undefined, 'litopia_s4_nether_complet'],
    [89, undefined, 'litopia_s4_nether'],
    // On top of the roof
    [205, undefined, 'litopia_s4_nether'],
    [null, undefined, 'litopia_s4_nether'],
    [40, 'plein', 'litopia_s4_nether_complet'],
    [109, 'masque', 'litopia_s4_nether'],
    [109, 'bati', 'litopia_s4_nether_complet'],
    [40, 'bati', 'litopia_s4_nether'],
  ] as const)('dans le Nether, à la hauteur %s (%s)', (y, wanted, id) => {
    expect(mapIdAt(NETHER, y, wanted)).toBe(id);
  });

  it('ne change pas à la surface', () => {
    expect(mapIdAt(SURFACE, 100, 'plein')).toBe(SURFACE.id);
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
