import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AppTestingModule } from '../../testing/app-testing.module';
import { RuntimeConfigService } from '../runtime-config.service';
import { LiveWorld, OnlinePlayer } from './live-world';

const SITE = 'https://live.example';

describe('la carte en direct', () => {
  let live: LiveWorld;
  let http: HttpTestingController;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    vi.spyOn(
      TestBed.inject(RuntimeConfigService),
      'blueMapUrl',
      'get',
    ).mockReturnValue(`${SITE}/`);
    live = TestBed.inject(LiveWorld);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const answerSettings = () =>
    http.expectOne(`${SITE}/settings.json`).flush({
      maps: ['litopias10', 'litopias10_the_nether', 'essai', 'essai_the_end'],
    });
  const answerPlayers = (map: string, players: object[]) =>
    http.expectOne(`${SITE}/maps/${map}/live/players.json`).flush({ players });

  const failPlayers = (map: string) =>
    http
      .expectOne(`${SITE}/maps/${map}/live/players.json`)
      .error(new ProgressEvent('error'));

  it('trouve ses cartes dans ce que le serveur annonce, sans connaître leur nom', async () => {
    const maps = live.load();
    answerSettings();
    expect((await maps).map(({ id, dimension }) => [id, dimension])).toEqual([
      ['litopias10', 'overworld'],
      ['litopias10_the_nether', 'nether'],
    ]);
  });

  it('dit qui est en ligne et dans quelle dimension, puis regarde de nouveau', async () => {
    const seen: (readonly OnlinePlayer[] | null)[] = [];
    const watching = live
      .watchPlayers()
      .subscribe((players) => seen.push(players));
    await vi.advanceTimersByTimeAsync(0);
    answerSettings();
    await vi.advanceTimersByTimeAsync(0);
    const zoe = { uuid: 'z', name: 'Zoe' };
    const ada = { uuid: 'a', name: 'Ada' };
    answerPlayers('litopias10', [zoe, { ...ada, foreign: true }, {}]);
    answerPlayers('litopias10_the_nether', [{ ...zoe, foreign: true }, ada]);
    expect(seen).toEqual([
      [
        { ...ada, dimension: 'nether' },
        { ...zoe, dimension: 'overworld' },
      ],
    ]);

    // A dimension that does not answer only hides its own players
    await vi.advanceTimersByTimeAsync(5_000);
    failPlayers('litopias10');
    answerPlayers('litopias10_the_nether', [ada]);
    expect(seen.at(-1)).toEqual([{ ...ada, dimension: 'nether' }]);

    await vi.advanceTimersByTimeAsync(5_000);
    failPlayers('litopias10');
    failPlayers('litopias10_the_nether');
    expect(seen.at(-1)).toBeNull();

    // Nobody listens any more: the server of the game is left alone
    watching.unsubscribe();
    await vi.advanceTimersByTimeAsync(120_000);
    http.verify();
  });

  it('ne demande rien quand la page est cachée, puis reprend', async () => {
    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const watching = live.watchPlayers().subscribe();
    await vi.advanceTimersByTimeAsync(20_000);
    http.expectNone(`${SITE}/settings.json`);
    hidden.mockReturnValue(false);
    await vi.advanceTimersByTimeAsync(5_000);
    answerSettings();
    watching.unsubscribe();
  });

  it.each([{}, { maps: [] }, null])(
    'prend une réponse sans carte pour une panne : %o',
    async (settings) => {
      const failed = live.load();
      http.expectOne(`${SITE}/settings.json`).flush(settings);
      await expect(failed).rejects.toBeDefined();
      const maps = live.load();
      answerSettings();
      expect(await maps).toHaveLength(2);
    },
  );

  it('redemande la liste après une panne', async () => {
    const failed = live.load();
    http.expectOne(`${SITE}/settings.json`).error(new ProgressEvent('error'));
    await expect(failed).rejects.toBeDefined();
    void live.load();
    answerSettings();
  });
});
