import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../testing/app-testing.module';
import { RuntimeConfigService } from '../runtime-config.service';
import { ArchivePubliqueService, Season } from './archive-api';

describe('provideArchiveApi', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [
        {
          provide: RuntimeConfigService,
          useValue: { apiBasePath: 'https://api.example.test' },
        },
      ],
    });
  });

  it('lit une fiche typée sous /api/archive, à l’adresse de la configuration', () => {
    let season: Season | undefined;
    TestBed.inject(ArchivePubliqueService)
      .getSeason('s4')
      .subscribe((answer) => (season = answer));

    TestBed.inject(HttpTestingController)
      .expectOne('https://api.example.test/api/archive/v1/seasons/s4.json')
      .flush({ id: 's4', name: 'Saison 4' });

    expect(season?.name).toBe('Saison 4');
  });
});
