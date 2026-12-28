import {
  Inject,
  Injectable,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  Signal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';
import { User } from './auth-user';
import { isPlatformBrowser } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { AuthPopupComponent } from '../auth-popup/auth-popup.component';

type WindowWithIdleCallback = Window & {
  requestIdleCallback?: (
    callback: () => void,
    options?: { timeout: number },
  ) => number;
};

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService implements OnDestroy {
  private currentUserSubject: BehaviorSubject<Partial<User>>;
  private loginChannel?: BroadcastChannel;
  public currentUserObs: Observable<Partial<User>>;
  /** The same user as a signal, for templates. */
  public readonly currentUser: Signal<Partial<User>>;
  private readonly statusKnown = signal(false);
  /** False until the site has said whether the visitor is connected: `logged: false` is then a guess. */
  public readonly isStatusKnown = this.statusKnown.asReadonly();

  constructor(
    @Inject(PLATFORM_ID) private platformId: object,
    @Inject('WINDOWS') private windows: WindowWithIdleCallback,
    private readonly http: HttpClient,
    private readonly dialog: MatDialog,
    private readonly zone: NgZone,
  ) {
    this.currentUserSubject = new BehaviorSubject<Partial<User>>({
      logged: false,
    });
    this.currentUserObs = this.currentUserSubject.asObservable();
    this.currentUser = toSignal(this.currentUserObs, { requireSync: true });
    if (isPlatformBrowser(this.platformId)) {
      this.listenForLogin();
      this.scheduleInitialUserStatusUpdate();
    }
  }

  /**
   * The login popup tells the site it is done through BroadcastChannel (and localStorage as a
   * fallback). We can't wait for the popup to close: Discord's login page sends a
   * Cross-Origin-Opener-Policy header that cuts the popup off, and `child.closed` becomes true
   * as soon as Discord is shown, long before the user has logged in.
   */
  private listenForLogin() {
    try {
      this.loginChannel = new BroadcastChannel('litopia-auth');
      this.loginChannel.onmessage = () => this.updateUserStatus();
    } catch {
      // BroadcastChannel absent : le signal passe par l'événement storage ci-dessous
    }
    this.windows?.addEventListener?.('storage', this.onStorage);
  }

  private readonly onStorage = (event: StorageEvent) => {
    if (event.key === 'litopia-auth') {
      this.updateUserStatus();
    }
  };

  ngOnDestroy() {
    this.loginChannel?.close();
    this.windows?.removeEventListener?.('storage', this.onStorage);
  }

  private scheduleInitialUserStatusUpdate() {
    let hasStarted = false;
    const startUpdate = () => {
      if (hasStarted) {
        return;
      }

      hasStarted = true;
      this.deferUserStatusUpdate();
    };

    if (this.windows?.document?.readyState === 'complete') {
      startUpdate();
      return;
    }

    this.windows?.addEventListener?.('load', startUpdate, { once: true });
    // Outside Angular: a pending timer would make the router ignore the jumps to a section
    this.zone.runOutsideAngular(() =>
      this.windows?.setTimeout?.(() => this.zone.run(startUpdate), 1500),
    );
  }

  private deferUserStatusUpdate() {
    if (this.windows?.requestIdleCallback) {
      this.windows.requestIdleCallback(() => this.updateUserStatus(), {
        timeout: 2000,
      });
      return;
    }

    this.windows?.setTimeout(() => this.updateUserStatus(), 250);
  }

  public get currentUserValue(): Partial<User> {
    return this.currentUserSubject.value;
  }

  public async login() {
    if (isPlatformBrowser(this.platformId)) {
      const continueLogin = await this.infoLoginPopup();
      if (!continueLogin) return;
      const child = this.popupCenter('/api/auth/login', 1000, 700);
      if (!child) {
        // Popup blocked: log in in this window, the back comes back to the home page
        this.windows.location.href = '/api/auth/login';
      }
      // The popup itself says when the login is done (see listenForLogin)
    }
  }

  private async infoLoginPopup() {
    const displayPopupJson = this.windows.localStorage.getItem(
      'display-login-popup',
    );
    const displayPopup =
      typeof displayPopupJson === 'undefined' || displayPopupJson === null
        ? true
        : JSON.parse(displayPopupJson);
    let openLoginBox = true;
    if (displayPopup) {
      const ref = this.dialog.open(AuthPopupComponent, {
        data: { canLogin: false },
        maxWidth: '100vw',
        panelClass: 'auth-panel',
      });
      openLoginBox = await firstValueFrom(ref.afterClosed());
    }
    return !!openLoginBox;
  }

  public async logout() {
    try {
      await firstValueFrom(this.http.get('/api/auth/logout'));
    } catch {
      // Déjà déconnecté ou back injoignable : le statut relu ci-dessous fait foi
    }
    this.updateUserStatus();
  }

  public updateUserStatus() {
    if (!isPlatformBrowser(this.platformId)) {
      this.currentUserSubject.next({ logged: false });
      return;
    }

    this.http.get<User>('/api/auth/status').subscribe({
      next: (value) => {
        this.currentUserSubject.next({
          ...value,
          logged: true,
        });
        this.statusKnown.set(true);
      },
      error: () => {
        this.currentUserSubject.next({ logged: false });
        this.statusKnown.set(true);
      },
    });
  }

  popupCenter(url: string, w: number, h: number) {
    const parentWindow = this.windows?.top ?? this.windows;
    const outerHeight = parentWindow?.outerHeight ?? 0;
    const outerWidth = parentWindow?.outerWidth ?? 0;
    const screenY = parentWindow?.screenY ?? 0;
    const screenX = parentWindow?.screenX ?? 0;
    const y = outerHeight / 2 + screenY - h / 2;
    const x = outerWidth / 2 + screenX - w / 2;
    return (
      this.windows?.open(
        url,
        '',
        `toolbar=no, location=no, directories=no, status=no, menubar=no, scrollbars=no, resizable=no, copyhistory=no, width=${w}, height=${h}, top=${y}, left=${x}`,
      ) ?? null
    );
  }
}
