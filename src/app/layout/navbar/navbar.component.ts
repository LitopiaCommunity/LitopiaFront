import {
  afterNextRender,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { ArchivePubliqueService } from '../../apis/archive-api';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { RuntimeConfigService } from '../../runtime-config.service';
import { injectCurrentUrl } from '../../utils/current-url';
import { playerHead } from '../../utils/user-default';
import { NAV_TABS, placeInSite } from '../navigation';
import { SITE_SEARCH } from '../site-search';
import {
  MinecraftAccount,
  minecraftAccount,
  profilePath,
} from './profile-link';

/** The die keeps rolling at least this long, in milliseconds: one must see it. */
const ROLL_TIME = 500;

/**
 * The header of the site. Its only navigation is written once: under 751 px, the styles put it at the
 * bottom of the screen, under the thumb.
 */
@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  private readonly authentication = inject(AuthenticationService);
  private readonly archive = inject(ArchivePubliqueService);
  private readonly currentUrl = injectCurrentUrl();

  protected readonly search = inject(SITE_SEARCH);
  protected readonly blueMapUrl = inject(RuntimeConfigService).blueMapUrl;
  protected readonly tabs = NAV_TABS;
  readonly currentTab = computed(() => placeInSite(this.currentUrl())?.tab);

  /** The server does not know the keyboard of the visitor: nothing is written until then. */
  readonly shortcut = signal('');
  readonly isRolling = signal(false);

  readonly currentUser = this.authentication.currentUser;
  readonly isStatusKnown = this.authentication.isStatusKnown;
  private readonly account = computed(() =>
    minecraftAccount(this.currentUser()),
  );
  /** His Minecraft head, or else his picture on Discord. */
  readonly avatar = computed(() => {
    const { discordID, discordAvatar } = this.currentUser();
    const account = this.account();
    if (account) {
      return playerHead(account.uuid);
    }
    return discordAvatar
      ? `https://cdn.discordapp.com/avatars/${discordID}/${discordAvatar}.png`
      : 'https://cdn.discordapp.com/embed/avatars/0.png';
  });
  /** Null: no Minecraft account, or his address is not known yet. */
  readonly profile = toSignal(
    toObservable(this.account).pipe(
      switchMap((account) => (account ? this.profileOf(account) : of(null))),
    ),
    { initialValue: null },
  );

  constructor() {
    afterNextRender(() =>
      this.shortcut.set(
        /Mac|iP(hone|ad)/.test(navigator.platform) ? '⌘K' : 'Ctrl K',
      ),
    );
  }

  login() {
    void this.authentication.login();
  }

  logout() {
    void this.authentication.logout();
  }

  /** The time that the archive takes to answer becomes the roll of a die. */
  async rollDie() {
    if (!this.search || this.isRolling()) {
      return;
    }
    this.isRolling.set(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, ROLL_TIME));
      await this.search.openRandomFiche();
    } finally {
      this.isRolling.set(false);
    }
  }

  private profileOf(account: MinecraftAccount): Observable<string> {
    return this.archive.getPlayerCards().pipe(
      map(({ players }) => profilePath(account, players)),
      catchError(() => of(profilePath(account, []))),
    );
  }
}
