import { HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import {
  AppTestingModule,
  FakeAuthenticationService,
} from '../../../testing/app-testing.module';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { NotFoundComponent } from '../../pages/not-found/not-found.component';
import { RuntimeConfigService } from '../../runtime-config.service';
import { ThemesChooserService } from '../../utils/themes-chooser.service';
import { SITE_SEARCH } from '../site-search';
import { NavbarComponent } from './navbar.component';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let auth: FakeAuthenticationService;
  let element: HTMLElement;

  const search = { open: vi.fn(), openRandomFiche: vi.fn() };

  async function render(withSearch = true) {
    TestBed.configureTestingModule({
      imports: [AppTestingModule],
      providers: [
        provideRouter([{ path: '**', component: NotFoundComponent }]),
        { provide: SITE_SEARCH, useValue: withSearch ? search : null },
      ],
    });
    auth = TestBed.inject(
      AuthenticationService,
    ) as unknown as FakeAuthenticationService;
    fixture = TestBed.createComponent(NavbarComponent);
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  }

  const click = (selector: string) =>
    element.querySelector<HTMLElement>(selector)!.click();

  afterEach(() => {
    vi.clearAllMocks();
    sessionStorage.clear();
  });

  it('n’a qu’une navigation, et ses quatre onglets', async () => {
    await render();
    expect(element.querySelectorAll('nav').length).toBe(1);
    expect(
      [...element.querySelectorAll('nav a')].map((a) => a.getAttribute('href')),
    ).toEqual(['/chroniques/recit', '/lieux', '/membres', '/jouer']);
  });

  it('dessine le logo dans un lien vers l’accueil, qui dit son nom', async () => {
    await render();
    const link = element.querySelector('.logo')!;
    expect(link.getAttribute('href')).toBe('/');
    expect(link.getAttribute('aria-label')).toBe('Litopia, accueil');
    const logo = link.querySelector('app-litopia-logo')!;
    expect(logo.getAttribute('aria-hidden')).toBe('true');
    expect(logo.querySelectorAll('.sun, .moon').length).toBe(2);
  });

  it('allume l’onglet de la page', async () => {
    await render();
    expect(element.querySelector('[aria-current]')).toBeNull();

    await TestBed.inject(Router).navigateByUrl('/saisons/s4?niveau=tout');
    fixture.detectChanges();
    const current = element.querySelectorAll('[aria-current]');
    expect(current.length).toBe(1);
    expect(current[0].textContent).toContain('Chroniques');
  });

  it('ouvre la recherche et lance le dé', async () => {
    await render();
    click('.search');
    expect(search.open).toHaveBeenCalled();

    vi.useFakeTimers();
    try {
      click('app-surprise-button button');
      click('app-surprise-button button');
      await vi.runAllTimersAsync();
    } finally {
      vi.useRealTimers();
    }
    expect(search.openRandomFiche).toHaveBeenCalledTimes(1);
  });

  it('n’écrit rien sous ses icônes, mais dit leur nom', async () => {
    await render();
    const name = (selector: string) => {
      const found = element.querySelector(selector)!;
      return found.getAttribute('aria-label') ?? found.textContent?.trim();
    };
    expect(name('app-surprise-button button')).toBe('Surprends-moi');
    expect(name('.support')).toBe('Soutenir Litopia sur PayPal');
    expect(name('.more')).toBe('Plus');
    expect(element.querySelector('mat-icon')).toBeNull();
  });

  it('sans recherche branchée, cache le bouton et le dé', async () => {
    await render(false);
    expect(element.querySelector('.search')).toBeNull();
    expect(element.querySelector('app-surprise-button button')).toBeNull();
  });

  it('lance la connexion depuis le bouton « Se connecter »', async () => {
    await render();
    click('.login');
    expect(auth.login).toHaveBeenCalled();
  });

  it('sans compte Minecraft, montre l’avatar Discord, sans lien', async () => {
    await render();
    auth.user.next({ logged: true, discordID: '42', discordAvatar: 'abc' });
    fixture.detectChanges();

    expect(element.querySelector('.login')).toBeNull();
    expect(element.querySelector('a.avatar')).toBeNull();
    expect(element.querySelector<HTMLImageElement>('.avatar img')!.src).toBe(
      'https://cdn.discordapp.com/avatars/42/abc.png',
    );
  });

  it('avec un compte Minecraft, sa tête mène à sa fiche', async () => {
    await render();
    auth.user.next({
      logged: true,
      minecraftUser: { minecraftUUID: 'aa-bb', minecraftNickname: 'Drei' },
    });
    fixture.detectChanges();
    TestBed.inject(HttpTestingController)
      .expectOne((request) => request.url.endsWith('/pages/players.json'))
      .flush({ players: [{ slug: 'dreidro', mcUuids: ['aabb'] }], refs: [] });
    fixture.detectChanges();

    const avatar = element.querySelector('a.avatar')!;
    expect(avatar.getAttribute('href')).toBe('/membre/dreidro');
    expect(avatar.querySelector('img')!.src).toContain('/skins/aabb/face.png');

    // The next page does not ask for all the players again
    const next = TestBed.createComponent(NavbarComponent);
    next.detectChanges();
    TestBed.inject(HttpTestingController).expectNone(() => true);
    expect(
      next.nativeElement.querySelector('a.avatar').getAttribute('href'),
    ).toBe('/membre/dreidro');
  });

  it('change de thème dans le menu, qui reste ouvert', async () => {
    await render();
    click('.more');
    fixture.detectChanges();

    const choices = () => [
      ...document.querySelectorAll<HTMLElement>('[role="menuitemradio"]'),
    ];
    const chosen = () =>
      choices()
        .filter((choice) => choice.getAttribute('aria-checked') === 'true')
        .map((choice) => choice.getAttribute('aria-label'));
    expect(choices()).toHaveLength(3);
    expect(chosen()).toEqual(['Thème de l’appareil']);

    choices()[1].click();
    fixture.detectChanges();
    expect(chosen()).toEqual(['Thème sombre']);
    expect(TestBed.inject(ThemesChooserService).settings.value).toEqual({
      theme: 'dark',
      overrideSystemTheme: true,
    });

    choices()[2].click();
    fixture.detectChanges();
    expect(chosen()).toEqual(['Thème de l’appareil']);
  });

  it('range la carte en ligne et la déconnexion dans le menu', async () => {
    await render();
    auth.user.next({ logged: true });
    fixture.detectChanges();
    click('.more');
    fixture.detectChanges();

    const items = [
      ...document.querySelectorAll<HTMLElement>('[mat-menu-item]'),
    ];
    const item = (text: string) =>
      items.find(({ textContent }) => textContent?.includes(text));
    expect(item('Carte en direct')?.getAttribute('href')).toBe(
      TestBed.inject(RuntimeConfigService).blueMapUrl,
    );
    item('Déconnexion')!.click();
    expect(auth.logout).toHaveBeenCalled();
  });
});
