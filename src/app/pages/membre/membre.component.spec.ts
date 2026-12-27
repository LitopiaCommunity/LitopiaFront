import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Meta, Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import {
  AppTestingModule,
  FakeAuthenticationService,
} from '../../../testing/app-testing.module';
import { LISTS, PLAYERS } from '../../../testing/archive/views';
import { UserEntity } from '../../apis/litopia-api';
import { ARCHIVE_ROUTES } from '../../archive/archive.routes';
import { typeset } from '../../archive/french-text';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { SSR_RESPONSE } from '../../utils/ssr-response';

const DREIDRO: UserEntity = {
  discordID: '1',
  discordNickname: 'dreidro',
  discordAvatar: '',
  role: 'litogod',
  candidature: '# Bonjour\nJe **bâtis**. <script>alert(1)</script>',
  candidatureProposalAt: '2020-08-22T10:14:52.000Z',
  candidatureAcceptedAt: '2020-08-25T13:16:31.000Z',
  lastActivity: '2012-12-12T00:00:00.000Z',
  minecraftUser: {
    // Without hyphens, as LitopiaBack can write it
    minecraftUUID: PLAYERS.rich.player.mcUuid!.replaceAll('-', ''),
    minecraftNickname: 'Dreidro',
  },
};

const PEWI7: UserEntity = {
  ...DREIDRO,
  role: 'inactive-litopien',
  minecraftUser: { minecraftUUID: 'pewi', minecraftNickname: 'PEWI7' },
};

const DOWN = 503;
type Answer = object | null | number;

const response = { status: vi.fn() };

beforeEach(() => {
  response.status.mockClear();
  TestBed.configureTestingModule({
    imports: [AppTestingModule],
    providers: [
      provideRouter(ARCHIVE_ROUTES),
      { provide: SSR_RESPONSE, useValue: response },
    ],
  });
});

/** Answers the request whose address holds this text, if there is one. */
function answer(address: string, body: Answer) {
  TestBed.inject(HttpTestingController)
    .match((request) => request.url.includes(address))
    .forEach((request) =>
      typeof body === 'number'
        ? request.flush(null, { status: body, statusText: 'Erreur' })
        : request.flush(body),
    );
}

const answerSite = (user: Answer) => {
  answer('/users/by-nickname', user);
  answer('/pages/worlds.json', LISTS.worlds);
};

async function render(slug: string, archive: Answer, site: Answer) {
  const harness = await RouterTestingHarness.create(`/membre/${slug}`);
  answer('/pages/players/', archive);
  answerSite(site);
  harness.detectChanges();
  return { harness, page: harness.routeNativeElement! };
}

const texts = (page: HTMLElement, selector: string) =>
  [...page.querySelectorAll(selector)].map((found) =>
    found.textContent?.replace(/\s+/g, ' ').trim(),
  );

describe('la fiche d’un joueur', () => {
  it('montre tout un joueur bien documenté', async () => {
    const { page } = await render('dreidro', PLAYERS.rich, DREIDRO);

    expect(texts(page, 'h1')).toEqual(['Dreidro']);
    expect(texts(page, 'h2')).toEqual([
      'Saisons',
      'Grands moments',
      'Chronologie',
      'Son cercle',
      'Groupes',
      'Constructions',
      'Galerie',
      'Candidature',
      'Cité dans',
    ]);
    expect(texts(page, '.figures li')).toEqual([
      '7 saisons',
      '905 heures de jeu',
      '100 événements',
      '26 lieux bâtis',
      '6 groupes',
      '326 images',
    ]);
    // The role of the site is more recent than the one of the archive
    expect(texts(page, 'app-badge')[0]).toBe('Litodieu');
    expect(texts(page, '.subtitle')).toEqual([
      'Candidature acceptée le 25 août 2020, pour la saison 4',
    ]);
    expect(page.querySelectorAll('app-moment-list li').length).toBe(4);
    expect(page.querySelectorAll('app-member-circle li').length).toBe(8);
    expect(page.querySelector('.skin')).not.toBeNull();
    // Unknown, whatever LitopiaBack says
    expect(page.textContent).not.toContain('2012');
    expect(page.textContent).not.toContain('Dernière connexion');
    expect(response.status).not.toHaveBeenCalled();
  });

  it('assainit la candidature, et met ses titres sous celui de la section', async () => {
    const { page } = await render('dreidro', PLAYERS.rich, DREIDRO);
    const text = page.querySelector('app-candidature blockquote')!;

    expect(text.querySelector('h3')!.textContent).toBe('Bonjour');
    expect(text.querySelector('strong')!.textContent).toBe('bâtis');
    expect(text.querySelector('script')).toBeNull();
  });

  it('commence par la candidature quand l’archive en sait peu', async () => {
    const { player } = PLAYERS.poor;
    const { page } = await render('alexiis', PLAYERS.poor, {
      ...PEWI7,
      minecraftUser: {
        minecraftUUID: player.mcUuid!,
        minecraftNickname: player.name,
      },
    });

    expect(texts(page, 'h2')).toEqual(['Candidature']);
    // A season without anything to say about it is only a fact
    expect(texts(page, 'app-infobox dt')).toEqual(['Saison']);
    expect(page.querySelector('.presentation')!.textContent).toContain(
      'découvre Litopia',
    );
  });

  it.each<[string, Answer]>([
    ['inconnu du site', null],
    ['quand le site est en panne', DOWN],
    ['quand son nom est à quelqu’un d’autre', PEWI7],
  ])('garde sa fiche, sans candidature, %s', async (_, site) => {
    const { page } = await render('dreidro', PLAYERS.rich, site);

    expect(texts(page, 'h1')).toEqual(['Dreidro']);
    expect(page.querySelector('app-candidature')).toBeNull();
    expect(texts(page, 'app-badge')[0]).toBe('Litopien inactif');
    expect(response.status).not.toHaveBeenCalled();
  });

  it('sans fiche d’archive, montre la seule candidature', async () => {
    const { page } = await render('PEWI7', 404, PEWI7);

    expect(texts(page, 'h1')).toEqual(['PEWI7']);
    expect(texts(page, 'h2')).toEqual(['Candidature']);
    expect(texts(page, '.lead')).toEqual([
      'Candidature acceptée le 25 août 2020, pour la saison 4.',
    ]);
    expect(page.querySelector('app-infobox')).toBeNull();
    expect(TestBed.inject(Title).getTitle()).toBe('PEWI7, joueur de Litopia');
    expect(response.status).not.toHaveBeenCalled();
  });

  it('avec l’archive en panne, montre le profil et répond 503', async () => {
    const { page } = await render('PEWI7', DOWN, PEWI7);

    expect(texts(page, '[role=status]')).toEqual([
      typeset(
        'L’archive de Litopia ne répond pas pour le moment : cette page est incomplète.',
      ).replace(/\s+/g, ' '),
    ]);
    expect(page.querySelector('app-candidature')).not.toBeNull();
    expect(response.status).toHaveBeenCalledWith(503);
    expect(TestBed.inject(Meta).getTag('name="robots"')?.content).toBe(
      'noindex',
    );
  });

  it('n’existe pas quand personne ne le connaît', async () => {
    const { page } = await render('inconnu', 404, null);
    expect(page.querySelector('app-not-found')).not.toBeNull();
  });

  it.each<[string, number, Answer]>([
    ['l’archive ne le connaît pas et que le site est en panne', 404, DOWN],
    ['tout est en panne', DOWN, DOWN],
    ['l’archive est en panne et que le site ne le connaît pas', DOWN, null],
  ])('ne conclut pas à une absence quand %s', async (_, archive, site) => {
    const { page } = await render('inconnu', archive, site);
    expect(page.querySelector('app-archive-error')).not.toBeNull();
    expect(response.status).toHaveBeenCalledWith(503);
  });

  it('annonce une candidature en attente, et la relit après une connexion', async () => {
    const waiting = {
      ...PEWI7,
      role: 'candidate',
      candidature: '',
      candidatureAcceptedAt: null,
    };
    const { harness, page } = await render('PEWI7', 404, waiting);
    expect(texts(page, 'app-candidature')).toEqual([
      'Cette candidature sera visible par tous une fois acceptée.',
    ]);

    const auth = TestBed.inject(
      AuthenticationService,
    ) as unknown as FakeAuthenticationService;
    auth.user.next({ logged: true });
    harness.detectChanges();
    // Only the site is asked again
    TestBed.inject(HttpTestingController).expectNone((request) =>
      request.url.includes('/pages/players/'),
    );
    answerSite({ ...waiting, candidature: 'Me voici' });
    harness.detectChanges();
    expect(texts(page, 'app-candidature blockquote')).toEqual(['Me voici']);
  });

  it('mentionne ses autres comptes, et cherche aussi sous leurs noms', async () => {
    const view = {
      ...PLAYERS.rich,
      player: {
        ...PLAYERS.rich.player,
        accounts: [{ mcUuid: 'second', mcName: 'MrLunarius', formerNames: [] }],
      },
    };
    const harness = await RouterTestingHarness.create('/membre/dreidro');
    answer('/pages/players/', view);
    answer('/users/by-nickname', null);
    answerSite({
      ...DREIDRO,
      minecraftUser: {
        minecraftUUID: 'second',
        minecraftNickname: 'MrLunarius',
      },
    });
    harness.detectChanges();
    const page = harness.routeNativeElement!;

    expect(texts(page, 'app-infobox dt')).toContain('Autre compte');
    expect(page.querySelector('app-candidature')).not.toBeNull();
  });
});
