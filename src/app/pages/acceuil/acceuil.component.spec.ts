import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { LISTS } from '../../../testing/archive/views';
import { PlayerCard, PlayerCards } from '../../apis/archive-api';
import { SSR_RESPONSE } from '../../utils/ssr-response';
import { AcceuilComponent } from './acceuil.component';

const PLAYERS: PlayerCards = {
  players: Array.from({ length: 211 }, () => ({}) as PlayerCard),
  refs: [],
};

describe('la page d’accueil', () => {
  let fixture: ComponentFixture<AcceuilComponent>;
  let page: HTMLElement;
  const response = { status: vi.fn(), doNotKeep: vi.fn() };

  beforeEach(() => {
    response.status.mockClear();
    response.doNotKeep.mockClear();
    TestBed.configureTestingModule({
      imports: [AppTestingModule, AcceuilComponent],
      providers: [{ provide: SSR_RESPONSE, useValue: response }],
    });
    fixture = TestBed.createComponent(AcceuilComponent);
    page = fixture.nativeElement as HTMLElement;
  });

  const request = (name: string) =>
    TestBed.inject(HttpTestingController).expectOne(({ url }) =>
      url.endsWith(`/v1/pages/${name}.json`),
    );

  function render() {
    request('chronicles').flush(LISTS.chronicles);
    request('worlds').flush(LISTS.worlds);
    request('players').flush(PLAYERS);
    fixture.detectChanges();
  }

  const texts = (selector: string) =>
    [...page.querySelectorAll(selector)].map((found) =>
      found.textContent?.replace(/\s+/g, ' ').trim(),
    );

  it('montre les saisons telles que l’archive les connaît', () => {
    render();

    expect(texts('app-home-season-card h3')).toHaveLength(14);
    // The dates are those of the fiches
    expect(texts('.number')).toContain('Chapitre 2 · 2017');
    expect(texts('.number')).toContain('Chapitre 14 · depuis 2026');
    expect(
      page.querySelector('app-home-season-card a')!.getAttribute('href'),
    ).toBe('/saisons/kraftopia');
    expect(response.doNotKeep).not.toHaveBeenCalled();
  });

  it('compte ce que l’archive contient, créatifs compris', () => {
    render();
    const places = LISTS.worlds.reduce(
      (total, { placeCount }) => total + placeCount,
      0,
    );

    expect(texts('.figures strong')).toEqual([
      '14',
      expect.any(String),
      places.toLocaleString('fr-FR').replace(/\s/g, ' '),
      '211',
    ]);
    expect(page.querySelector('app-anecdote-card')).not.toBeNull();
  });

  it('mène à l’Atlas, aux cercles et aux groupes', () => {
    render();
    expect(
      [...page.querySelectorAll('app-home-ways a')].map((link) =>
        link.getAttribute('href'),
      ),
    ).toEqual(['/carte/s4', '/lieux/cercles', '/groupes']);
    expect(page.querySelector('app-home-ways img')).not.toBeNull();
  });

  it('mène à une saison depuis sa colline', () => {
    render();
    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);

    page.querySelectorAll<HTMLElement>('app-terrain button')[7].click();
    expect(navigate).toHaveBeenCalledWith('/saisons/s4');
  });

  it('reste là quand l’archive ne répond pas, sans être gardée', () => {
    request('chronicles').flush(null, { status: 502, statusText: 'Bad' });
    fixture.detectChanges();

    expect(page.querySelector('h1')).not.toBeNull();
    expect(page.querySelector('.opening picture')).not.toBeNull();
    expect(page.querySelector('.seasons')).toBeNull();
    expect(page.querySelector('.about')).not.toBeNull();
    expect(response.doNotKeep).toHaveBeenCalled();
    expect(response.status).not.toHaveBeenCalled();
  });
});
