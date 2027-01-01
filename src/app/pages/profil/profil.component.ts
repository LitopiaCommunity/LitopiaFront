import { CommonModule } from '@angular/common';
import { HttpContext } from '@angular/common/http';
import {
  Component,
  computed,
  inject,
  SecurityContext,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DomSanitizer } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatTooltipModule } from '@angular/material/tooltip';
import {
  catchError,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  Observable,
  of,
  shareReplay,
  startWith,
  switchMap,
  tap,
} from 'rxjs';
import { OnlinePlayerDto, UserEntity, UsersService } from '../../apis/litopia-api';
import { GuestService } from '../../game-server/guest.service';
import { PlayerStatsService } from '../../game-server/player-stats.service';
import { AuthenticationService } from '../../auth/services/authentication.service';
import { FooterComponent } from '../../layout/footer/footer.component';
import { NotFoundComponent } from '../not-found/not-found.component';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { SeoService } from '../../utils/seo.service';
import { injectPageStatus } from '../../utils/ssr-response';
import {
  getMinecraftBody,
  getMinecraftHead,
  getMnecraftFullSkin,
  getProfilePicture,
  getRole,
  getUserName,
  GUEST_ROLE,
} from '../../utils/user-default';
import { FRESH_REQUEST } from './fresh-request';
import { PlayerMapComponent } from './player-map/player-map.component';
import {
  MemberStatsState,
  PlayerStatsComponent,
} from './player-stats/player-stats.component';

export type ProfileState =
  | { status: 'loading' | 'missing' | 'error' }
  | { status: 'found'; member: UserEntity }
  | { status: 'guest'; guest: OnlinePlayerDto; isPlaying: boolean };

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [
    CommonModule,
    FooterComponent,
    MatTooltipModule,
    NotFoundComponent,
    PageHeaderComponent,
    PlayerMapComponent,
    PlayerStatsComponent,
    RouterLink,
  ],
  templateUrl: './profil.component.html',
  styleUrls: ['./profil.component.scss'],
})
export class ProfilComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly seo = inject(SeoService);
  private readonly userService = inject(UsersService);
  private readonly guests = inject(GuestService);
  private readonly playerStats = inject(PlayerStatsService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly auth = inject(AuthenticationService);
  private readonly setPageStatus = injectPageStatus();

  /** The candidature, rendered from Markdown and sanitized. */
  readonly candidatureHtml = signal('');

  private readonly nickname$ = this.route.paramMap.pipe(
    map((params) => params.get('id') ?? ''),
    distinctUntilChanged(),
  );
  private readonly logged$ = this.auth.currentUserObs.pipe(
    map((user) => !!user.logged),
    distinctUntilChanged(),
  );

  private readonly state$ = combineLatest([this.nickname$, this.logged$]).pipe(
    switchMap(([nickname, logged]) => this.load(nickname, logged)),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  /** Undefined until the first answer. */
  readonly state = toSignal(this.state$);

  /** The statistics follow the player, not the profile: a login does not read them again. */
  readonly stats = toSignal(
    this.state$.pipe(
      map(playerOf),
      distinctUntilChanged(),
      switchMap((player) => this.loadStats(player)),
    ),
    { initialValue: { status: 'loading' } satisfies MemberStatsState },
  );

  /** The player to show on the map: only one the Minecraft server has already seen. */
  readonly playerOnMap = computed(() => {
    const stats = this.stats();
    return stats.status === 'known' ? stats.stats : null;
  });

  protected readonly getUserName = getUserName;
  protected readonly getProfilePicture = getProfilePicture;
  protected readonly getMnecraftFullSkin = getMnecraftFullSkin;
  protected readonly getRole = getRole;
  protected readonly getMinecraftBody = getMinecraftBody;
  protected readonly getMinecraftHead = getMinecraftHead;
  protected readonly guestRole = GUEST_ROLE;

  /** Once logged in, a member may read more: the profile is asked again. */
  private load(nickname: string, logged: boolean): Observable<ProfileState> {
    const request = this.readMember(nickname, logged).pipe(
      switchMap((state) =>
        state.status === 'missing' ? this.followGuest(nickname) : of(state),
      ),
      // After a login, the page already shown stays while the new answer arrives
      filter((state) => !logged || state.status !== 'loading'),
      tap((state) => this.describe(nickname, state)),
    );

    return logged
      ? request
      : request.pipe(startWith<ProfileState>({ status: 'loading' }));
  }

  private readMember(nickname: string, isFresh: boolean): Observable<ProfileState> {
    const options = isFresh
      ? { context: new HttpContext().set(FRESH_REQUEST, true) }
      : undefined;
    return this.userService
      .usersControllerGetUserByNickname(nickname, 'body', false, options)
      .pipe(
        map((member): ProfileState =>
          member ? { status: 'found', member } : { status: 'missing' },
        ),
        catchError(() => of<ProfileState>({ status: 'error' })),
      );
  }

  /** A guest who is given an account gets the page of a member. */
  private followGuest(nickname: string): Observable<ProfileState> {
    return this.guests.watch(nickname).pipe(
      switchMap((state) =>
        state.status === 'member' ? this.readMember(nickname, true) : of(state),
      ),
    );
  }

  private loadStats(
    player: string | null | undefined,
  ): Observable<MemberStatsState> {
    if (player === undefined) {
      return of({ status: 'loading' });
    }
    return player === null
      ? of({ status: 'no-account' })
      : this.playerStats.watch(player);
  }

  private describe(nickname: string, state: ProfileState) {
    this.candidatureHtml.set('');
    if (state.status === 'guest') {
      this.describeGuest(state.guest);
      return;
    }
    if (state.status !== 'found') {
      // An unknown member gets the 404 page, which sets its own status and tags
      if (state.status === 'error') {
        this.setPageStatus(503);
        this.seo.generateTags({
          title: 'Litopia - Profil introuvable',
          description: 'Impossible de charger ce profil pour le moment.',
          noindex: true,
        });
      }
      return;
    }

    const name = getUserName(state.member);
    this.seo.generateTags({
      title: 'Litopia - ' + name,
      description: `Profil de ${name} sur Litopia`,
      image: getProfilePicture(state.member),
    });
    if (state.member.candidature) {
      void this.renderCandidature(state.member.candidature);
    }
  }

  private describeGuest({ minecraftNickname, minecraftUUID }: OnlinePlayerDto) {
    this.seo.generateTags({
      title: 'Litopia - ' + minecraftNickname,
      description: `${minecraftNickname} est de passage sur le serveur Litopia`,
      image: getMinecraftHead(minecraftUUID),
      noindex: true, // The page only exists while the guest plays
    });
  }

  private async renderCandidature(candidature: string) {
    try {
      const { marked } = await import('marked');
      const rawHtml = await marked.parse(candidature);
      this.candidatureHtml.set(
        this.sanitizer.sanitize(SecurityContext.HTML, rawHtml) ?? '',
      );
    } catch {
      this.candidatureHtml.set(
        this.sanitizer.sanitize(SecurityContext.HTML, candidature) ?? '',
      );
    }
  }
}

/** The Minecraft account shown: null for a member without one, undefined without anyone. */
function playerOf(state: ProfileState): string | null | undefined {
  if (state.status === 'guest') {
    return state.isPlaying ? state.guest.minecraftUUID : undefined;
  }
  if (state.status !== 'found') {
    return undefined;
  }
  return state.member.minecraftUser?.minecraftUUID ?? null;
}
