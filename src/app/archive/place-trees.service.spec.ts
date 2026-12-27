import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { PlaceTree } from './place-tree';
import { PLACE_TREES, PlaceTrees } from './place-trees.service';

const TREE: PlaceTree = { spawn: ['maison'], village: ['puits'] };

describe('PlaceTrees', () => {
  const setUp = (providers: object[] = []) => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        ...providers,
      ],
    });
    return TestBed.inject(PlaceTrees);
  };
  const request = () =>
    TestBed.inject(HttpTestingController).expectOne('/arborescences/s4.json');

  it('demande l’arborescence au site', async () => {
    const tree = firstValueFrom(setUp().ofWorld('s4'));
    request().flush(TREE);

    expect(await tree).toEqual(TREE);
  });

  it('ne garde que l’entourage d’un lieu', async () => {
    const tree = firstValueFrom(
      setUp().around({ id: 'maison', parent: 'spawn', season: 's4' }),
    );
    request().flush(TREE);

    expect(await tree).toEqual({ spawn: ['maison'] });
  });

  it('montre la page sans arborescence quand elle ne vient pas', async () => {
    const tree = firstValueFrom(setUp().ofWorld('s4'));
    request().flush(null, { status: 503, statusText: 'Unavailable' });

    expect(await tree).toEqual({});
  });

  it('lit celle que le serveur garde en mémoire, sans requête', async () => {
    const trees = setUp([
      { provide: PLACE_TREES, useValue: () => Promise.resolve(TREE) },
    ]);

    expect(await firstValueFrom(trees.ofWorld('s4'))).toEqual(TREE);
    TestBed.inject(HttpTestingController).verify();
  });
});
