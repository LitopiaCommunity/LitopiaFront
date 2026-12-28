import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import {
  ALEX_UUID,
  guestPlayer,
  onlinePlayers,
} from '../../../../testing/game-data';
import { OnlinePlayersDto, UserEntity } from '../../../apis/litopia-api';
import { OnlinePlayersState } from '../../../game-server/online-players.service';
import { OnlinePlayersComponent } from './online-players.component';

describe('OnlinePlayersComponent', () => {
  let fixture: ComponentFixture<OnlinePlayersComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    fixture = TestBed.createComponent(OnlinePlayersComponent);
    element = fixture.nativeElement as HTMLElement;
    const alex = {
      discordNickname: 'Alex',
      minecraftUser: { minecraftUUID: ALEX_UUID, minecraftNickname: 'AlexMC' },
    } as UserEntity;
    fixture.componentRef.setInput('members', [alex]);
  });

  function show(state: OnlinePlayersState) {
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();
  }

  function showGame(changes: Partial<OnlinePlayersDto> = {}) {
    show({ status: 'known', game: onlinePlayers(changes), live: true });
  }

  const text = () => (element.textContent ?? '').replace(/\s+/g, ' ');

  it('compte les joueurs et les places prises', () => {
    showGame();
    expect(text()).toContain('1 / 20 joueur connecté');
    expect(element.querySelectorAll('.online__slot').length).toBe(20);
    expect(element.querySelectorAll('.online__slot--taken').length).toBe(1);
  });

  it('mène au profil d’un membre, pas à celui d’un inconnu', () => {
    const stranger = guestPlayer({ guest: false });
    const players = [...onlinePlayers().players, stranger];
    showGame({ online: 2, players });

    const links = Array.from(element.querySelectorAll('a'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/membres/profile/AlexMC',
    ]);
    expect(text()).toContain('Visiteuse');
    expect(text()).toContain('2 / 20 joueurs connectés');
  });

  it('présente un invité et mène à sa page', () => {
    showGame({ players: [guestPlayer()] });
    expect(text()).toContain('Visiteuse Invité');
    const link = element.querySelector('a');
    expect(link?.getAttribute('href')).toBe('/membres/profile/Visiteuse');
  });

  it('ne dit pas invité un membre que l’API n’a pas encore reconnu', () => {
    const [alex] = onlinePlayers().players;
    showGame({ players: [{ ...alex, guest: true }] });
    expect(text()).not.toContain('Invité');
  });

  it('dit qu’il n’y a personne en jeu', () => {
    showGame({ online: 0, players: [] });
    expect(text()).toContain('Personne en jeu');
  });

  it('dit que le serveur de jeu ne répond pas', () => {
    showGame({ serverOnline: false, online: 0, max: null, players: [] });
    expect(text()).toContain('Le serveur de jeu ne répond pas');
    expect(element.querySelector('.online__count')).toBeNull();
    expect(element.querySelector('.online__dot--live')).toBeNull();
  });

  it('reste discret pendant l’attente et quand l’API est en erreur', () => {
    show({ status: 'loading' });
    expect(text()).toContain('Recherche des joueurs');
    show({ status: 'error' });
    expect(text()).toContain('Impossible de savoir');
  });
});
