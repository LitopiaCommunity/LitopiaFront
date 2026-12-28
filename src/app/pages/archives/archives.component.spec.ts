import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS } from '../../../testing/archive/views';
import { ArchivesComponent } from './archives.component';
import { DOWNLOADS } from './downloads';

describe('les mondes à télécharger', () => {
  let fixture: ComponentFixture<ArchivesComponent>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AppTestingModule, ArchivesComponent],
    });
    fixture = TestBed.createComponent(ArchivesComponent);
    page = fixture.nativeElement as HTMLElement;
  });

  const request = () =>
    TestBed.inject(HttpTestingController).expectOne(({ url }) =>
      url.endsWith('/v1/pages/worlds.json'),
    );
  const addresses = () =>
    [...page.querySelectorAll('.download')].map((link) =>
      link.getAttribute('href'),
    );
  const online = DOWNLOADS.flatMap(({ url }) => url ?? []);

  it('ne propose pas deux fois le même fichier', () => {
    expect(new Set(online).size).toBe(online.length);
    expect(DOWNLOADS.filter(({ url, size }) => url && !size)).toEqual([]);
  });

  it('montrent leur image, leurs années et leur version', () => {
    request().flush(LISTS.worlds);
    fixture.detectChanges();

    const [s8] = page.querySelectorAll('#survie li');
    expect(s8.textContent).toContain('2024-2026 · Minecraft 1.21.x');
    expect(s8.querySelector('app-archive-image img')).not.toBeNull();
    expect(addresses()).toEqual(online);
  });

  it('mènent à l’Atlas de ceux qui ont une carte', () => {
    request().flush(LISTS.worlds);
    fixture.detectChanges();

    const atlases = [...page.querySelectorAll('.atlas')].map((link) =>
      link.getAttribute('href'),
    );
    expect(atlases).toContain('/carte/s4');
    expect(atlases).toContain('/carte/crea-2019-2021');
    expect(atlases).not.toContain('/carte/litorona');
  });

  it('disent une seule fois lesquels sont perdus', () => {
    request().flush(LISTS.worlds);
    fixture.detectChanges();

    const lost = [...page.querySelectorAll('.lost a')].map((link) =>
      link.getAttribute('href'),
    );
    expect(lost).toEqual([
      '/saisons/s5',
      '/saisons/noel',
      '/saisons/oubliee',
      '/saisons/s1',
      '/saisons/kraftopia',
    ]);
    expect(page.querySelector('.soon')!.textContent).toContain('8,1 Go');
  });

  it('restent là quand l’archive ne répond pas', () => {
    request().flush(null, { status: 502, statusText: 'Bad Gateway' });
    fixture.detectChanges();

    expect(addresses()).toEqual(online);
    expect(page.querySelector('#survie h3')!.textContent).toContain('Saison 8');
  });
});
