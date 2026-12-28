import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of } from 'rxjs';
import { AppTestingModule } from '../../../testing/app-testing.module';
import { RuntimeConfigService } from '../../runtime-config.service';
import { COURSES } from './courses';
import { JouerComponent } from './jouer.component';

const API = 'https://litopia.fr/api/elytra';

async function render({ elytraUrl = '', elytraApiUrl = '', world = '' } = {}) {
  TestBed.configureTestingModule({
    imports: [AppTestingModule, JouerComponent],
    providers: [
      {
        provide: RuntimeConfigService,
        useValue: { elytraUrl, elytraApiUrl },
      },
      {
        provide: ActivatedRoute,
        useValue: {
          queryParamMap: of(convertToParamMap(world ? { monde: world } : {})),
        },
      },
    ],
  });
  const fixture: ComponentFixture<JouerComponent> =
    TestBed.createComponent(JouerComponent);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const page = fixture.nativeElement as HTMLElement;
  return {
    fixture,
    page,
    http: TestBed.inject(HttpTestingController),
    text: (selector: string) =>
      page.querySelector(selector)?.textContent?.replace(/\s+/g, ' ').trim(),
  };
}

beforeEach(() => {
  // The browser of the tests plays no film
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue();
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockReturnValue();
});
afterEach(() => vi.restoreAllMocks());

describe('la page du jeu', () => {
  it('ne mène nulle part tant que le jeu n’est pas en ligne', async () => {
    const { page, http, text } = await render();
    expect(text('h1')).toBe('Litopia Elytra');
    expect(text('.note strong')).toBe('Pas encore en ligne.');
    expect(page.querySelector('a.play, a.fly')).toBeNull();
    expect(page.querySelector('app-leaderboard')!.children.length).toBe(0);
    http.verify();
  });

  it('s’ouvre sur la saison 4, et change de monde puis de parcours', async () => {
    const { fixture, page, text } = await render();
    const courses = () => page.querySelectorAll<HTMLElement>('.courses button');
    const inSeason4 = COURSES.filter(({ world }) => world === 's4').length;
    expect(courses().length).toBe(inSeason4);

    [...page.querySelectorAll<HTMLElement>('.worlds button')]
      .find(({ textContent }) => textContent!.includes('Saison 8'))!
      .click();
    fixture.detectChanges();
    expect(text('.where')).toContain('Saison 8');

    courses()[1].click();
    fixture.detectChanges();
    expect(courses()[1].getAttribute('aria-pressed')).toBe('true');
    expect(text('.sheet h3')).toBe(
      courses()[1].textContent!.replace(/\s+/g, ' ').trim(),
    );
  });

  it('ouvre le monde de l’adresse, et la liste des lieux d’un créatif', async () => {
    const { page, text } = await render({ world: 'crea-2019-2021' });
    expect(text('.where')).toContain('Créatif 2019');
    expect(page.querySelector('.ways a')!.getAttribute('href')).toBe(
      '/lieux/monde/crea-2019-2021',
    );
  });

  it('reste sur la saison 4 pour un monde où l’on ne vole pas', async () => {
    const { text } = await render({ world: 'kraftopia' });
    expect(text('.where')).toContain('Saison 4');
  });

  it('passe d’un film à l’autre', async () => {
    const { fixture, page } = await render();
    const films = page.querySelectorAll<HTMLElement>('.deck li button');
    films[2].click();
    fixture.detectChanges();
    expect(films[2].getAttribute('aria-pressed')).toBe('true');
    const video = page.querySelector('video')!;
    expect(video.src).toContain('/assets/elytra/films/s8-cerisiers.mp4');
    expect(page.querySelector('.toggle')!.getAttribute('aria-label')).toBe(
      'Arrêter le film',
    );

    video.dispatchEvent(new Event('ended'));
    fixture.detectChanges();
    expect(films[3].getAttribute('aria-pressed')).toBe('true');
  });

  it('montre le classement quand le serveur du jeu répond', async () => {
    const { fixture, page, http, text } = await render({
      elytraUrl: 'https://litopia.fr/elytra/',
      elytraApiUrl: API,
    });
    expect(page.querySelector('a.fly')!.getAttribute('href')).toContain(
      '#parcours/s4-',
    );
    http.expectOne(`${API}/vol-api/classement`).flush({
      classement: [
        { rang: 1, pseudo: 'Mumix', points: 80, or: 2, argent: 0, bronze: 1 },
      ],
    });
    http
      .expectOne(({ url }) => url.endsWith('/pages/players.json'))
      .flush(null, { status: 502, statusText: 'Bad' });
    fixture.detectChanges();
    expect(text('app-leaderboard li .name')).toBe('Mumix');
    expect(text('app-leaderboard li strong')).toBe('80 points');
  });

  it('se passe du classement quand il ne vient pas', async () => {
    const { fixture, page, http } = await render({ elytraApiUrl: API });
    http
      .expectOne(`${API}/vol-api/classement`)
      .error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(page.querySelector('app-leaderboard')!.children.length).toBe(0);
  });
});
