import type { Mock } from "vitest";
import { NgZone, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { of } from 'rxjs';
import { AuthenticationService } from './authentication.service';
import { AuthPopupComponent } from '../auth-popup/auth-popup.component';
import { MemoryStorage } from '../../../testing/app-testing.module';

type Listener = (event: unknown) => void;

/** Fenêtre factice : écouteurs, minuteries et fenêtre surgissante sous contrôle du test. */
function createFakeWindow(options: {
    readyState?: DocumentReadyState;
    popup?: object | null;
    withIdleCallback?: boolean;
} = {}) {
    const listeners = new Map<string, Listener[]>();
    const timers: (() => void)[] = [];
    const idleCallbacks: (() => void)[] = [];

    const fake = {
        document: { readyState: options.readyState ?? 'loading' },
        localStorage: new MemoryStorage(),
        location: { href: '/' },
        top: null,
        outerWidth: 1600,
        outerHeight: 900,
        screenX: 0,
        screenY: 0,
        open: vi.fn().mockName('open').mockReturnValue(options.popup === undefined ? {} : options.popup),
        addEventListener: (type: string, listener: Listener) => {
            listeners.set(type, [...(listeners.get(type) ?? []), listener]);
        },
        removeEventListener: (type: string, listener: Listener) => {
            listeners.set(type, (listeners.get(type) ?? []).filter((l) => l !== listener));
        },
        setTimeout: (callback: () => void) => timers.push(callback),
        requestIdleCallback: options.withIdleCallback
            ? (callback: () => void) => idleCallbacks.push(callback)
            : undefined,
        // Aides du test
        dispatch(type: string, event: unknown = {}) {
            (listeners.get(type) ?? []).forEach((listener) => listener(event));
        },
        runTimers() {
            while (timers.length > 0) {
                timers.shift()!();
            }
        },
        runIdleCallbacks() {
            while (idleCallbacks.length > 0) {
                idleCallbacks.shift()!();
            }
        },
    };
    return fake;
}

type FakeWindow = ReturnType<typeof createFakeWindow>;

const discordUser = {
    discordID: '42',
    discordNickname: 'Steve',
    discordAvatar: 'abc',
};

describe('AuthenticationService', () => {
    let fakeWindow: FakeWindow;
    let dialog: {
        open: Mock;
    };
    let httpMock: HttpTestingController;

    function createService(platform: 'browser' | 'server' = 'browser'): AuthenticationService {
        TestBed.configureTestingModule({
            providers: [
                provideHttpClient(withXhr()),
                provideHttpClientTesting(),
                { provide: PLATFORM_ID, useValue: platform },
                { provide: 'WINDOWS', useValue: fakeWindow },
                { provide: MatDialog, useValue: dialog },
            ],
        });
        httpMock = TestBed.inject(HttpTestingController);
        return TestBed.inject(NgZone).run(() => TestBed.inject(AuthenticationService));
    }

    /** Attend qu'une requête vers `url` soit émise (les messages BroadcastChannel sont asynchrones). */
    async function waitForRequest(url: string, timeoutMs = 1000) {
        const start = Date.now();
        while (Date.now() - start < timeoutMs) {
            const pending = httpMock.match(url);
            if (pending.length > 0) {
                return pending;
            }
            await new Promise((resolve) => setTimeout(resolve, 10));
        }
        return [];
    }

    beforeEach(() => {
        fakeWindow = createFakeWindow();
        dialog = {
            open: vi.fn().mockName('open').mockReturnValue({ afterClosed: () => of(true) }),
        };
    });

    afterEach(() => {
        httpMock.verify();
    });

    describe('côté serveur', () => {
        it('ne lit jamais le statut et considère l’utilisateur déconnecté', () => {
            const service = createService('server');
            fakeWindow.dispatch('load');
            fakeWindow.runTimers();
            service.updateUserStatus();

            httpMock.expectNone('/api/auth/status');
            expect(service.currentUserValue).toEqual({ logged: false });
        });

        it('n’ouvre aucune fenêtre de connexion', async () => {
            const service = createService('server');
            await service.login();
            expect(dialog.open).not.toHaveBeenCalled();
            expect(fakeWindow.open).not.toHaveBeenCalled();
        });
    });

    describe('lecture initiale du statut', () => {
        it('attend le chargement de la page, puis ne lit le statut qu’une fois', () => {
            const service = createService();
            httpMock.expectNone('/api/auth/status');

            fakeWindow.dispatch('load');
            fakeWindow.runTimers(); // délai de 250 ms et filet de sécurité de 1,5 s

            httpMock.expectOne('/api/auth/status').flush(discordUser);
            expect(service.currentUserValue).toEqual({ ...discordUser, logged: true });
        });

        it('part du filet de sécurité si l’événement load n’arrive jamais', () => {
            const service = createService();
            fakeWindow.runTimers();
            httpMock.expectOne('/api/auth/status').flush(discordUser);
            expect(service.currentUserValue.logged).toBe(true);
        });

        it('garde le filet de sécurité hors d’Angular, que le routeur attendrait', () => {
            const setTimeout = vi.spyOn(fakeWindow, 'setTimeout').mockImplementation(() => {
                expect(NgZone.isInAngularZone()).toBe(false);
                return 0;
            });
            createService();
            expect(setTimeout).toHaveBeenCalledOnce();
        });

        it('passe par requestIdleCallback quand la page est déjà chargée', () => {
            fakeWindow = createFakeWindow({
                readyState: 'complete',
                withIdleCallback: true,
            });
            const service = createService();
            httpMock.expectNone('/api/auth/status');

            fakeWindow.runIdleCallbacks();
            httpMock.expectOne('/api/auth/status').flush(discordUser);
            expect(service.currentUserValue.logged).toBe(true);
        });

        it('considère l’utilisateur déconnecté si le back répond une erreur', () => {
            const service = createService();
            fakeWindow.runTimers();
            httpMock
                .expectOne('/api/auth/status')
                .flush(null, { status: 401, statusText: 'Unauthorized' });

            expect(service.currentUserValue).toEqual({ logged: false });
        });
    });

    describe('signal de fin de connexion', () => {
        it('relit le statut quand la page de retour écrit la clé litopia-auth', () => {
            const service = createService();
            fakeWindow.dispatch('storage', { key: 'litopia-auth' });
            httpMock.expectOne('/api/auth/status').flush(discordUser);
            expect(service.currentUserValue.logged).toBe(true);
        });

        it('ignore les autres clés du localStorage', () => {
            const service = createService();
            fakeWindow.dispatch('storage', { key: 'theme' });
            httpMock.expectNone('/api/auth/status');
            expect(service.currentUserValue).toEqual({ logged: false });
        });

        it('relit le statut sur un message du canal litopia-auth', async () => {
            const service = createService();
            const sender = new BroadcastChannel('litopia-auth');
            sender.postMessage('done');

            const requests = await waitForRequest('/api/auth/status');
            sender.close();

            expect(requests.length).toBe(1);
            requests[0].flush(discordUser);
            expect(service.currentUserValue.logged).toBe(true);
        });

        it('cesse d’écouter une fois détruit', async () => {
            const service = createService();
            service.ngOnDestroy();

            const sender = new BroadcastChannel('litopia-auth');
            sender.postMessage('done');
            const requests = await waitForRequest('/api/auth/status', 100);
            sender.close();
            fakeWindow.dispatch('storage', { key: 'litopia-auth' });

            expect(requests.length).toBe(0);
            httpMock.expectNone('/api/auth/status');
        });
    });

    describe('login()', () => {
        it('montre l’avertissement Discord, puis ouvre la fenêtre de connexion', async () => {
            const service = createService();
            await service.login();

            expect(dialog.open).toHaveBeenCalledWith(AuthPopupComponent, {
                data: { canLogin: false },
                maxWidth: '100vw',
                panelClass: 'auth-panel',
            });
            expect(fakeWindow.open).toHaveBeenCalledWith('/api/auth/login', '', expect.stringContaining('width=1000, height=700'));
            expect(fakeWindow.location.href).toBe('/');
        });

        it('n’ouvre rien si l’utilisateur annule l’avertissement', async () => {
            dialog.open.mockReturnValue({ afterClosed: () => of(false) });
            const service = createService();
            await service.login();

            expect(fakeWindow.open).not.toHaveBeenCalled();
        });

        it('saute l’avertissement si « ne plus afficher » a été coché', async () => {
            fakeWindow.localStorage.setItem('display-login-popup', 'false');
            const service = createService();
            await service.login();

            expect(dialog.open).not.toHaveBeenCalled();
            expect(fakeWindow.open).toHaveBeenCalled();
        });

        it('se connecte dans l’onglet si la fenêtre surgissante est bloquée', async () => {
            fakeWindow = createFakeWindow({ popup: null });
            const service = createService();
            await service.login();

            expect(fakeWindow.location.href).toBe('/api/auth/login');
        });

        it('ne relit pas le statut à la fermeture de la fenêtre (Discord la coupe)', async () => {
            const service = createService();
            await service.login();
            httpMock.expectNone('/api/auth/status');
            expect(fakeWindow.open).toHaveBeenCalled();
        });
    });

    describe('logout()', () => {
        it('appelle la déconnexion du back puis relit le statut', async () => {
            const service = createService();
            const done = service.logout();
            httpMock.expectOne('/api/auth/logout').flush({});
            await done;

            httpMock
                .expectOne('/api/auth/status')
                .flush(null, { status: 401, statusText: 'Unauthorized' });
            expect(service.currentUserValue).toEqual({ logged: false });
        });

        it('relit le statut même si la déconnexion échoue', async () => {
            const service = createService();
            const done = service.logout();
            httpMock
                .expectOne('/api/auth/logout')
                .flush(null, { status: 500, statusText: 'Server Error' });
            await done;

            httpMock.expectOne('/api/auth/status').flush(discordUser);
            expect(service.currentUserValue.logged).toBe(true);
        });
    });
});
