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
import { firstValueFrom, Observable } from 'rxjs';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { SSR_RESPONSE } from '../../utils/ssr-response';
import { MemberView, MemberViewService } from './member-view.service';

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

const response = { status: vi.fn(), doNotKeep: vi.fn() };

beforeEach(() => {
  response.status.mockClear();
  response.doNotKeep.mockClear();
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

const auth = () =>
  TestBed.inject(AuthenticationService) as unknown as FakeAuthenticationService;

/** The visitor logs in, and the site answers with the whole profile. */
function logIn(harness: RouterTestingHarness, user: Answer) {
  auth().user.next({ logged: true });
  harness.detectChanges();
  answerSite(user);
  harness.detectChanges();
}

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
      'Ses saisons',
      'Temps forts',
      'Chronologie',
      'Ses relations',
      'Groupes',
      'Ses constructions',
      'Galerie',
      'Candidature',
      'Cité dans',
    ]);
    expect(texts(page, 'app-member-headline li')).toEqual([
      '100 événements',
      '7 saisons',
      '21 temps forts',
      '34 lieux',
      '6 groupes',
      '326 images',
      '905 heures de jeu',
    ]);
    expect(texts(page, 'app-member-headline p')[0]).toMatch(
      /^Dans les archives depuis le 25 août 2020, soit \d(,\d)? ans d’histoire\.$/,
    );
    const columns = [
      ...page.querySelectorAll('app-member-season-chart li a'),
    ].map((link) => [
      link.getAttribute('href'),
      link.getAttribute('aria-label')!.replace(/\s/g, ' '),
    ]);
    expect(columns.length).toBe(7);
    expect(columns[0]).toEqual([
      '/saisons/s4',
      'Saison 4 : 32 événements, 591 h de jeu, du 25 août 2020 au 12 mars 2021',
    ]);
    expect(texts(page, 'app-member-season-chart .record')).toEqual([
      'Année record : 2021 (33 événements)',
    ]);
    expect(page.querySelector('app-anecdote-card')).not.toBeNull();
    expect(page.querySelectorAll('app-place-fan li').length).toBe(6);
    // The role of the site is more recent than the one of the archive
    expect(texts(page, 'app-badge')[0]).toBe('Litodieu');
    expect(texts(page, '.subtitle')).toEqual([
      'Candidature acceptée le 25 août 2020, pour la saison 4',
    ]);
    expect(page.querySelectorAll('app-moment-list li').length).toBe(4);
    expect(page.querySelectorAll('#cercle .star li').length).toBe(7);
    expect(page.querySelector('.skin')).not.toBeNull();
    // Unknown, whatever LitopiaBack says
    expect(page.textContent).not.toContain('2012');
    expect(page.textContent).not.toContain('Dernière connexion');
    expect(response.status).not.toHaveBeenCalled();
  });

  it('n’ouvre pas d’office une longue chronologie, mais montre tout à qui le demande', async () => {
    const important = PLAYERS.rich.events.map((event) => ({
      ...event,
      level: 2 as const,
    }));
    const { harness, page } = await render(
      'dreidro',
      { ...PLAYERS.rich, events: important },
      null,
    );
    const shown = () => page.querySelectorAll('.timeline li').length;
    expect(shown()).toBe(24);

    page
      .querySelector<HTMLButtonElement>('app-level-switch button:last-child')!
      .click();
    harness.detectChanges();
    expect(shown()).toBe(important.length);
  });

  describe('avec des centaines d’événements', () => {
    // Of the third level: neither important nor essential
    const minor = PLAYERS.rich.events.find(({ level }) => level === 3)!;
    const view = {
      ...PLAYERS.rich,
      events: [
        ...PLAYERS.rich.events,
        ...Array.from({ length: 100 }, (_, index) => ({
          ...minor,
          id: `petit-${index}`,
          summary: null,
        })),
      ],
    };
    const count = view.events.length;
    const listed = (page: HTMLElement) =>
      page.querySelectorAll('app-event-list li').length;
    const openList = (harness: RouterTestingHarness) => {
      const list = harness.routeNativeElement!.querySelector<HTMLElement>(
        'app-event-list details',
      )!;
      list.setAttribute('open', '');
      list.dispatchEvent(new Event('toggle'));
      harness.detectChanges();
    };

    it('ne met que les principaux dans la page, sans mentir sur leur nombre', async () => {
      const { page } = await render('dreidro', view, null);
      expect(listed(page)).toBeLessThan(count - 99);
      expect(texts(page, 'app-member-headline li')[0]).toBe(
        `${count} événements`,
      );
      expect(texts(page, 'app-event-list summary')).toEqual([
        `Voir les ${count - page.querySelectorAll('.timeline li').length} autres événements`,
      ]);
      expect(
        page.querySelector('app-event-list .missing a')!.getAttribute('href'),
      ).toBe('/chroniques/recit?niveau=tout');
    });

    it('va chercher les autres quand la liste s’ouvre', async () => {
      const { harness, page } = await render('dreidro', view, null);
      openList(harness);
      expect(texts(page, 'app-event-list .missing')).toEqual([
        'Chargement des autres événements…',
      ]);

      answer('/pages/players/', view);
      harness.detectChanges();
      expect(listed(page)).toBe(count);
      expect(page.querySelector('app-event-list .missing')).toBeNull();
    });

    it('va les chercher aussi pour « Tout »', async () => {
      const { harness, page } = await render('dreidro', view, null);
      page
        .querySelector<HTMLButtonElement>('app-level-switch button:last-child')!
        .click();
      answer('/pages/players/', view);
      harness.detectChanges();
      expect(page.querySelectorAll('.timeline li').length).toBe(count);
    });

    it('mène aux chroniques quand l’archive ne répond pas', async () => {
      const { harness, page } = await render('dreidro', view, null);
      openList(harness);
      answer('/pages/players/', DOWN);
      harness.detectChanges();
      expect(texts(page, 'app-event-list .missing')[0]).toMatch(
        /^\d+ autres événements à lire dans les chroniques\s?\.$/,
      );
    });
  });

  it('dit combien de moments des saisons il a vécus', async () => {
    const highlights = { eventIds: ['c011', 'c012'], total: 84 };
    const { page } = await render(
      'dreidro',
      { ...PLAYERS.rich, highlights },
      null,
    );
    expect(texts(page, 'app-member-highlights p')).toEqual([
      'Dreidro était là pour 2 des 84 moments que retiennent les fiches de saison.',
    ]);
  });

  it('assainit la candidature, et met ses titres sous celui de la section', async () => {
    const { page } = await render('dreidro', PLAYERS.rich, DREIDRO);
    const text = page.querySelector('app-candidature blockquote')!;

    expect(text.querySelector('h3')!.textContent).toBe('Bonjour');
    expect(text.querySelector('strong')!.textContent).toBe('bâtis');
    expect(text.querySelector('script')).toBeNull();
  });

  it('n’appelle aucun autre site depuis une candidature, ni aucun script', async () => {
    const { page } = await render('dreidro', PLAYERS.rich, {
      ...DREIDRO,
      candidature:
        '![Ma base](https://ailleurs.fr/a.png) <img src="https://ailleurs.fr/b.png" onerror="alert(1)">\n\n' +
        '<video src="https://ailleurs.fr/c.mp4"></video>\n\n' +
        '[piège](javascript:alert(1)) et [ma chaîne](https://ailleurs.fr/d)',
    });
    const text = page.querySelector('app-candidature blockquote')!;

    expect(text.textContent).toContain('Ma base');
    expect(text.querySelector('img, video, [onerror]')).toBeNull();
    const links = [...text.querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      expect.stringMatching(/^unsafe:/),
      'https://ailleurs.fr/d',
    ]);
    expect(links[1].getAttribute('rel')).toBe('nofollow ugc noopener');
  });

  it('montre à tous la candidature, sans le moyen de joindre son auteur', async () => {
    const candidature = 'Je veux bâtir, écris à Bob#1234 ou à bob@exemple.fr';
    const user = { ...DREIDRO, candidature };
    const { page } = await render('dreidro', PLAYERS.rich, user);

    expect(texts(page, 'app-candidature blockquote')).toEqual([
      'Je veux bâtir, écris à [masqué] ou à [masqué]',
    ]);
    expect(page.querySelector('app-candidature button')).toBeNull();
  });

  it('replie une longue candidature, toute dans la page', async () => {
    const candidature = `${'Je bâtis. '.repeat(200)}Voilà la fin.`;
    const { harness, page } = await render('dreidro', PLAYERS.rich, {
      ...DREIDRO,
      candidature,
    });
    const text = page.querySelector('app-candidature blockquote')!;
    expect(text.textContent).toContain('Voilà la fin.');
    expect(text.classList).toContain('folded');

    page.querySelector<HTMLButtonElement>('app-candidature button')!.click();
    harness.detectChanges();
    expect(text.classList).not.toContain('folded');
    expect(page.querySelector('app-candidature button')).toBeNull();
  });

  it('ne montre ni ne transmet à un visiteur une candidature en attente', async () => {
    const user: UserEntity = {
      ...DREIDRO,
      role: 'candidate',
      candidature: 'Je suis encore un secret',
    };
    const { harness, page } = await render('dreidro', PLAYERS.rich, user);

    expect(page.textContent).not.toContain('secret');
    // What the server writes in the page for the browser
    const view = await firstValueFrom(
      TestBed.runInInjectionContext(() => {
        const loaded = TestBed.inject(MemberViewService).load('dreidro');
        return new Observable<MemberView>((subscriber) => {
          const subscription = loaded.subscribe(subscriber);
          answer('/pages/players/', PLAYERS.rich);
          answerSite(user);
          return subscription;
        });
      }),
    );
    expect(view.profile!.hasCandidature).toBe(true);
    expect(JSON.stringify(view)).not.toContain('secret');

    logIn(harness, user);
    expect(texts(page, 'app-candidature blockquote')).toEqual([
      'Je suis encore un secret',
    ]);
  });

  it('commence par la candidature quand l’archive en sait peu', async () => {
    const { player } = PLAYERS.poor;
    const user = {
      ...PEWI7,
      minecraftUser: {
        minecraftUUID: player.mcUuid!,
        minecraftNickname: player.name,
      },
    };
    const { page } = await render('alexiis', PLAYERS.poor, user);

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

  it('quand le site est en panne, n’est pas gardée par le serveur et redemande le profil', async () => {
    const { harness, page } = await render('dreidro', PLAYERS.rich, DOWN);
    expect(response.doNotKeep).toHaveBeenCalledOnce();

    answerSite(DREIDRO);
    harness.detectChanges();
    expect(texts(page, 'app-badge')[0]).toBe('Litodieu');
    expect(page.querySelector('app-candidature blockquote')).not.toBeNull();
  });

  it('sans fiche d’archive, montre la seule candidature', async () => {
    const { page } = await render('PEWI7', 404, PEWI7);

    expect(texts(page, 'h1')).toEqual(['PEWI7']);
    expect(texts(page, 'h2')).toEqual(['Candidature']);
    expect(texts(page, '.lead')).toEqual([
      'Candidature acceptée le 25 août 2020, pour la saison 4.',
    ]);
    // A way to go on
    expect(texts(page, 'app-infobox dt')).toEqual(['Accepté pour']);
    expect(page.querySelector('app-infobox dd a')!.getAttribute('href')).toBe(
      '/saisons/s4',
    );
    expect(page.querySelector('.sentence')).toBeNull();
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
      expect.stringMatching(/^Cette candidature n’est pas encore acceptée\./),
    ]);

    auth().user.next({ logged: true });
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
