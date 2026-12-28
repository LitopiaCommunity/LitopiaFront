import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Subject, Subscription } from 'rxjs';
import { guestPlayer, onlinePlayers } from '../../testing/game-data';
import { OnlinePlayerDto, OnlinePlayersDto } from '../apis/litopia-api';
import { GuestService, GuestState } from './guest.service';
import { OnlinePlayersService, OnlinePlayersState } from './online-players.service';

describe('GuestService', () => {
  let players: Subject<OnlinePlayersState>;
  let state: GuestState | undefined;
  let hasEnded: boolean;
  let subscription: Subscription;

  beforeEach(() => vi.useFakeTimers());

  afterEach(() => {
    subscription.unsubscribe();
    vi.useRealTimers();
  });

  function watch(platform: 'browser' | 'server' = 'browser') {
    players = new Subject();
    state = undefined;
    hasEnded = false;
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: platform },
        { provide: OnlinePlayersService, useValue: { watch: () => players } },
      ],
    });
    subscription = TestBed.inject(GuestService)
      .watch('visiteuse')
      .subscribe({ next: (value) => (state = value), complete: () => (hasEnded = true) });
  }

  function publish(changes: Partial<OnlinePlayersDto>) {
    players.next({ status: 'known', game: onlinePlayers(changes), live: true });
  }

  const guest = guestPlayer();
  const playing: GuestState = { status: 'guest', guest, isPlaying: true };
  const gone: GuestState = { status: 'guest', guest, isPlaying: false };

  it('trouve un invité connecté, sans tenir compte de la casse', () => {
    watch();
    players.next({ status: 'loading' });
    expect(state).toEqual({ status: 'loading' });
    publish({ players: [guest] });
    expect(state).toEqual(playing);
  });

  it('suit son départ et son retour', () => {
    watch();
    publish({ players: [guest] });
    publish({ players: [] });
    expect(state).toEqual(gone);
    publish({ players: [guest] });
    expect(state).toEqual(playing);
  });

  it('ne trouve ni un absent, ni un joueur qui a un compte', () => {
    watch();
    publish({ players: [] });
    expect(state).toEqual({ status: 'missing' });
    expect(hasEnded).toBe(true);

    TestBed.resetTestingModule();
    watch();
    publish({ players: [guestPlayer({ guest: false })] });
    expect(state).toEqual({ status: 'missing' });
  });

  it('n’a aucun invité avec une API qui ne les connaît pas encore', () => {
    watch();
    const { minecraftUUID, minecraftNickname, joinedAt } = guest;
    const player = { minecraftUUID, minecraftNickname, joinedAt } as OnlinePlayerDto;
    publish({ players: [player] });
    expect(state).toEqual({ status: 'missing' });
  });

  it('garde l’invité pendant une coupure du direct', () => {
    watch();
    publish({ players: [guest] });
    players.next({ status: 'loading' });
    players.next({ status: 'error' });
    expect(state).toEqual(playing);
  });

  it('attend une minute avant de dire parti un invité dont le serveur ne répond plus', () => {
    watch();
    publish({ players: [guest] });
    publish({ serverOnline: false, players: [] });
    vi.advanceTimersByTime(59_000);
    expect(state).toEqual(playing);
    vi.advanceTimersByTime(2_000);
    expect(state).toEqual(gone);
  });

  it('oublie l’attente quand le serveur revient à temps', () => {
    watch();
    publish({ players: [guest] });
    publish({ serverOnline: false, players: [] });
    vi.advanceTimersByTime(30_000);
    publish({ players: [guest] });
    vi.advanceTimersByTime(60_000);
    expect(state).toEqual(playing);
  });

  it('annonce que l’invité est devenu membre, puis s’arrête', () => {
    watch();
    publish({ players: [guest] });
    publish({ players: [] });
    publish({ players: [guestPlayer({ guest: false })] });
    expect(state).toEqual({ status: 'member' });
    expect(hasEnded).toBe(true);
  });

  it('trouve l’invité quand la liste, illisible au chargement, revient', () => {
    watch();
    players.next({ status: 'error' });
    expect(state).toEqual({ status: 'missing' });
    publish({ serverOnline: false, players: [] });
    expect(state).toEqual({ status: 'missing' });
    publish({ players: [guest] });
    expect(state).toEqual(playing);
  });

  it('au rendu serveur, ne conclut qu’à la fin et n’attend personne', () => {
    watch('server');
    players.next({ status: 'loading' });
    expect(state).toBeUndefined();
    players.next({ status: 'loading' }); // The answer of a server rendering that failed
    players.complete();
    expect(state).toEqual({ status: 'missing' });
  });
});
