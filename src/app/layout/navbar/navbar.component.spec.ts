import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavbarComponent } from './navbar.component';
import { AuthenticationService } from '../../auth/services/authentication.service';
import {
  AppTestingModule,
  FakeAuthenticationService,
} from '../../../testing/app-testing.module';
import { RuntimeConfigService } from '../../runtime-config.service';

describe('NavbarComponent', () => {
  let fixture: ComponentFixture<NavbarComponent>;
  let auth: FakeAuthenticationService;
  let element: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppTestingModule],
    }).compileComponents();

    auth = TestBed.inject(AuthenticationService) as unknown as FakeAuthenticationService;
    fixture = TestBed.createComponent(NavbarComponent);
    element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  function loginButtons(): HTMLButtonElement[] {
    return Array.from(element.querySelectorAll('button')).filter((button) =>
      button.textContent?.includes('Se connecter'),
    );
  }

  it('lance la connexion depuis le bouton « Se connecter »', () => {
    loginButtons()[0].click();
    expect(auth.login).toHaveBeenCalled();
  });

  it('affiche l’avatar Discord une fois connecté', () => {
    auth.user.next({ logged: true, discordID: '42', discordAvatar: 'abc' });
    fixture.detectChanges();

    const avatar = element.querySelector<HTMLImageElement>('img.pp');
    expect(avatar?.src).toBe('https://cdn.discordapp.com/avatars/42/abc.png');
  });

  it('pointe le lien Bluemap vers l’adresse de la configuration d’exécution', () => {
    const blueMap = Array.from(element.querySelectorAll('a')).find(
      (link) => link.textContent?.trim() === 'Bluemap',
    );
    expect(blueMap?.getAttribute('href')).toBe(
      TestBed.inject(RuntimeConfigService).blueMapUrl,
    );
  });
});
