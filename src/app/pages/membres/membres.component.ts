import { CommonModule } from '@angular/common';
import { Component, computed, inject, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { OnlinePlayersService } from '../../game-server/online-players.service';
import { SeoService } from '../../utils/seo.service';
import { UserEntity, UsersService } from '../../apis/litopia-api';
import { catchError, of } from 'rxjs';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FooterComponent } from '../../layout/footer/footer.component';
import { PageHeaderComponent } from '../../layout/page-header/page-header.component';
import { OnlinePlayersComponent } from './online-players/online-players.component';
import { ProfilCardComponent } from './profil-card/profil-card.component';

export enum SortType {
  LAST_ACTIVITY = 'lastActivity',
  ARIVAL_DATE = 'arivalDate',
  PLAYER_NAME = 'playerName',
  PLAYER_ROLE = 'playerRole',
}

@Component({
  selector: 'app-membres',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FooterComponent,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    OnlinePlayersComponent,
    PageHeaderComponent,
    ProfilCardComponent,
  ],
  templateUrl: './membres.component.html',
  styleUrls: ['./membres.component.scss'],
})
export class MembresComponent {
  private readonly seo = inject(SeoService);
  private readonly userService = inject(UsersService);

  readonly searchControl = new FormControl<string>(
    this.saved('membersSearch') || '',
  );
  readonly sortControl = new FormControl<SortType>(
    (this.saved('membersSort') as SortType) || SortType.LAST_ACTIVITY,
  );
  private readonly search = toSignal(this.searchControl.valueChanges, {
    initialValue: this.searchControl.value,
  });
  private readonly sort = toSignal(this.sortControl.valueChanges, {
    initialValue: this.sortControl.value,
  });

  private readonly allMembers = this.loadByRoles([
    'inactive-litopien',
    'pretopien',
    'litopien',
    'active-litopien',
    'candidate',
  ]);
  readonly uniqueGods = this.loadByRoles(['unique-god']);
  readonly litogods = this.loadByRoles(['litogod']);

  /** Every account shown on the page, whatever the search. */
  readonly everyone = computed(() => [
    ...(this.uniqueGods() ?? []),
    ...(this.litogods() ?? []),
    ...(this.allMembers() ?? []),
  ]);

  readonly onlinePlayers = toSignal(inject(OnlinePlayersService).watch(), {
    requireSync: true,
  });
  private readonly onlineUuids = computed(() => {
    const state = this.onlinePlayers();
    const players = state.status === 'known' ? state.game.players : [];
    return new Set(players.map((player) => player.minecraftUUID));
  });

  /** The members shown: filtered by the search, then sorted. */
  readonly members = computed(() =>
    this.sortUsers(
      this.filterUsers(this.allMembers() ?? [], this.search()),
      this.sort(),
    ),
  );

  constructor() {
    this.seo.generateTags({
      title: 'Litopia - Membres',
      description: 'Retrouvez la liste des membres de Litopia',
    });

    if (this.isBrowser()) {
      this.searchControl.valueChanges.subscribe((value) => {
        localStorage.setItem('membersSearch', value || '');
      });

      this.sortControl.valueChanges.subscribe((value) => {
        localStorage.setItem('membersSort', value || SortType.LAST_ACTIVITY);
      });
    }
  }

  protected isOnline(user: UserEntity): boolean {
    const uuid = user.minecraftUser?.minecraftUUID;
    return !!uuid && this.onlineUuids().has(uuid);
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined';
  }

  private saved(key: string): string | null {
    return this.isBrowser() ? localStorage.getItem(key) : null;
  }

  /** Undefined until the answer arrives; an empty list if the request fails. */
  private loadByRoles(
    roles: Parameters<UsersService['usersControllerGetUserByRoles']>[0],
  ): Signal<UserEntity[] | undefined> {
    return toSignal(
      this.userService
        .usersControllerGetUserByRoles(roles)
        .pipe(catchError(() => of<UserEntity[]>([]))),
    );
  }

  private filterUsers(
    users: UserEntity[],
    search: string | null,
  ): UserEntity[] {
    if (!search || search.length < 3) {
      return users;
    }
    return users.filter(
      (user) =>
        user.discordNickname.toLowerCase().includes(search.toLowerCase()) ||
        (user.minecraftUser &&
          user.minecraftUser.minecraftNickname
            .toLowerCase()
            .includes(search.toLowerCase())),
    );
  }

  private sortUsers(users: UserEntity[], sort: SortType | null): UserEntity[] {
    if (!sort) {
      return users;
    }
    return [...users].sort((a, b) => this.compareUsers(a, b, sort));
  }

  private compareUsers(a: UserEntity, b: UserEntity, sort: SortType): number {
    switch (sort) {
      case SortType.LAST_ACTIVITY:
        return (
          new Date(b.lastActivity).getTime() -
          new Date(a.lastActivity).getTime()
        );
      case SortType.ARIVAL_DATE:
        return (
          new Date(b.candidatureAcceptedAt).getTime() -
          new Date(a.candidatureAcceptedAt).getTime()
        );
      case SortType.PLAYER_NAME:
        return a.discordNickname.localeCompare(b.discordNickname);
      case SortType.PLAYER_ROLE: {
        const order = [
          'litogod',
          'unique-god',
          'active-litopien',
          'litopien',
          'pretopien',
          'candidate',
          'inactive-litopien',
        ];
        return order.indexOf(a.role) - order.indexOf(b.role);
      }
      default:
        return 0;
    }
  }

  protected readonly SortType = SortType;
}
