import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { of } from 'rxjs';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { FakeAuthenticationService } from '../../../testing/app-testing.module';
import { ProfilComponent } from './profil.component';

describe('ProfilComponent', () => {
  let fixture: ComponentFixture<ProfilComponent>;
  let http: HttpTestingController;
  let auth: FakeAuthenticationService;

  beforeEach(async () => {
    auth = new FakeAuthenticationService();
    await TestBed.configureTestingModule({
      imports: [ProfilComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: AuthenticationService, useValue: auth },
        { provide: 'WINDOWS', useValue: window },
        {
          provide: ActivatedRoute,
          useValue: { paramMap: of(convertToParamMap({ id: 'Alex' })) },
        },
      ],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProfilComponent);
    fixture.detectChanges();
  });

  const answer = (body: object | null) => {
    http.expectOne((req) => req.url.endsWith('/api/users/by-nickname')).flush(body);
    fixture.detectChanges();
  };
  const content = () => (fixture.nativeElement as HTMLElement).textContent ?? '';

  it('dit qu’un pseudo inconnu n’existe pas', () => {
    answer(null);
    expect(
      (fixture.nativeElement as HTMLElement).querySelector('app-not-found'),
    ).not.toBeNull();
  });

  it('annonce qu’une candidature en attente sera publique une fois acceptée', () => {
    answer({ discordNickname: 'Alex', role: 'candidate' });
    expect(content()).toContain('une fois acceptée');
  });

  it('redemande le profil après une connexion', () => {
    answer({ discordNickname: 'Alex', role: 'candidate' });

    auth.user.next({ logged: true });
    answer({ discordNickname: 'Alex', role: 'candidate', candidature: 'Bonjour' });

    expect(content()).not.toContain('une fois acceptée');
  });
});
