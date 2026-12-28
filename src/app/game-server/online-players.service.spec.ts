import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Subscription } from 'rxjs';
import { FakeEventSource } from '../../testing/fake-event-source';
import { onlinePlayers } from '../../testing/game-data';
import { OnlinePlayersService, OnlinePlayersState } from './online-players.service';

describe('OnlinePlayersService', () => {
  let http: HttpTestingController;
  let state: OnlinePlayersState;
  let subscription: Subscription;

  beforeEach(() => {
    vi.useFakeTimers();
    FakeEventSource.install();
  });

  afterEach(() => {
    subscription.unsubscribe();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function watch(platform: 'browser' | 'server' = 'browser') {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withXhr()),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    subscription = TestBed.inject(OnlinePlayersService)
      .watch()
      .subscribe((value) => (state = value));
  }

  const request = () =>
    http.expectOne((req) => req.url.endsWith('/api/game-server/players'));

  it('montre la première réponse, puis le direct', () => {
    watch();
    expect(state).toEqual({ status: 'loading' });

    request().flush(onlinePlayers());
    expect(state).toEqual({ status: 'known', game: onlinePlayers(), live: false });

    const empty = onlinePlayers({ online: 0, players: [] });
    FakeEventSource.last.send('players', empty);
    expect(state).toEqual({ status: 'known', game: empty, live: true });
  });

  it('garde le direct quand la première réponse arrive après lui', () => {
    watch();
    const recent = onlinePlayers({ online: 0, players: [] });
    FakeEventSource.last.send('players', recent);
    request().flush(onlinePlayers());
    expect(state).toEqual({ status: 'known', game: recent, live: true });
  });

  it('garde les derniers joueurs connus pendant une coupure', () => {
    watch();
    request().flush(onlinePlayers());
    FakeEventSource.last.send('players', onlinePlayers());
    FakeEventSource.last.fail();
    expect(state).toEqual({ status: 'known', game: onlinePlayers(), live: false });
  });

  it('ne dit plus qui est en jeu après une longue coupure', () => {
    watch();
    request().flush(onlinePlayers());
    FakeEventSource.last.send('players', onlinePlayers());
    FakeEventSource.last.fail();
    vi.advanceTimersByTime(60_000);
    expect(state).toEqual({ status: 'error' });

    vi.advanceTimersByTime(60_000);
    FakeEventSource.last.send('players', onlinePlayers());
    expect(state).toEqual({ status: 'known', game: onlinePlayers(), live: true });
  });

  it('cherche à nouveau les joueurs au retour sur un onglet longtemps caché', () => {
    let hidden = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    watch();
    FakeEventSource.last.send('players', onlinePlayers());
    hidden = true;
    document.dispatchEvent(new Event('visibilitychange'));
    vi.advanceTimersByTime(60_000);
    expect(state).toEqual({ status: 'loading' });
    vi.restoreAllMocks();
  });

  it('dit que l’API est en erreur, jusqu’à ce que le direct reprenne', () => {
    watch();
    request().flush(null, { status: 500, statusText: 'Error' });
    expect(state).toEqual({ status: 'error' });

    FakeEventSource.last.send('players', onlinePlayers());
    expect(state.status).toBe('known');
  });

  it('côté serveur, abandonne vite une API lente et laisse le navigateur demander', () => {
    watch('server');
    const slow = request();
    vi.advanceTimersByTime(400);
    expect(slow.cancelled).toBe(true);
    expect(state).toEqual({ status: 'loading' });
    expect(FakeEventSource.opened.length).toBe(0);
  });
});
