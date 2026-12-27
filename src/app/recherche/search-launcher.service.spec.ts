import {
  HttpTestingController,
  TestRequest,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AppTestingModule } from '../../testing/app-testing.module';
import searchIndex from '../../testing/archive/v1/search.json';
import { SearchLauncher } from './search-launcher.service';

describe('SearchLauncher', () => {
  let launcher: SearchLauncher;
  let dialog: MatDialog;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [AppTestingModule] });
    launcher = TestBed.inject(SearchLauncher);
    dialog = TestBed.inject(MatDialog);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => dialog.closeAll());

  function press(init: KeyboardEventInit): KeyboardEvent {
    const event = new KeyboardEvent('keydown', {
      ...init,
      bubbles: true,
      cancelable: true,
    });
    document.body.dispatchEvent(event);
    return event;
  }

  /** The index is only asked for once its code is loaded. */
  function indexRequest(): Promise<TestRequest> {
    return vi.waitFor(() =>
      http.expectOne(({ url }) => url.endsWith('/v1/search.json')),
    );
  }

  it('ouvre la palette avec Ctrl+K ou ⌘K, et la referme', async () => {
    launcher.listenToShortcut();
    expect(press({ key: 'k', ctrlKey: true }).defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(dialog.openDialogs).toHaveLength(1));

    press({ key: 'K', metaKey: true });
    await vi.waitFor(() => expect(dialog.openDialogs).toHaveLength(0));
  });

  it('laisse les autres touches au navigateur', () => {
    launcher.listenToShortcut();
    expect(press({ key: 'k' }).defaultPrevented).toBe(false);
    expect(
      press({ key: 'k', ctrlKey: true, shiftKey: true }).defaultPrevented,
    ).toBe(false);
  });

  it('n’ouvre qu’une palette à la fois', async () => {
    await Promise.all([launcher.open(), launcher.open()]);
    await launcher.open();
    expect(dialog.openDialogs).toHaveLength(1);
  });

  it('mène à une fiche au hasard', async () => {
    const navigate = vi
      .spyOn(TestBed.inject(Router), 'navigateByUrl')
      .mockResolvedValue(true);
    vi.spyOn(Math, 'random').mockReturnValue(0);

    const opened = launcher.openRandomFiche();
    (await indexRequest()).flush(searchIndex);
    http
      .expectOne(({ url }) => url.endsWith('/players.json'))
      .flush({ players: [], refs: [] });
    await opened;

    expect(navigate).toHaveBeenCalledWith('/saisons/kraftopia');
    expect(dialog.openDialogs).toHaveLength(0);
  });

  it('ouvre la palette quand le tirage échoue, pour proposer de réessayer', async () => {
    const opened = launcher.openRandomFiche();
    (await indexRequest()).flush('', { status: 503, statusText: 'Panne' });
    await opened;
    expect(dialog.openDialogs).toHaveLength(1);
  });
});
