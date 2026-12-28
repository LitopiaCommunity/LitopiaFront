import { DatePipe, NgTemplateOutlet } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OnlinePlayerDto, UserEntity } from '../../../apis/litopia-api';
import { OnlinePlayersState } from '../../../game-server/online-players.service';
import { getMinecraftHead, getUserName } from '../../../utils/user-default';

interface PlayerView {
  uuid: string;
  name: string;
  head: string;
  joinedAt: string;
  /** The name in the address of the profile; absent for a player the site knows nothing about. */
  profile?: string;
  isGuest: boolean;
}

/** Beyond this, the slots would be too thin to count. */
const MOST_SLOTS = 60;

/** The players connected to the game server right now. */
@Component({
  selector: 'app-online-players',
  standalone: true,
  imports: [DatePipe, NgTemplateOutlet, RouterLink],
  templateUrl: './online-players.component.html',
  styleUrls: ['./online-players.component.scss'],
})
export class OnlinePlayersComponent {
  readonly state = input.required<OnlinePlayersState>();
  /** The members known by the page, to link a player to a profile. */
  readonly members = input.required<UserEntity[]>();

  readonly game = computed(() => {
    const state = this.state();
    return state.status === 'known' ? state.game : null;
  });
  readonly isLive = computed(() => {
    const state = this.state();
    return state.status === 'known' && state.live && state.game.serverOnline;
  });

  /** One slot per seat on the server, true when taken. */
  readonly slots = computed<boolean[]>(() => {
    const seats = this.game()?.max ?? 0;
    const taken = this.game()?.online ?? 0;
    if (seats > MOST_SLOTS) {
      return [];
    }
    return Array.from({ length: seats }, (_, index) => index < taken);
  });

  private readonly profiles = computed(() => {
    const profiles = new Map<string, string>();
    for (const member of this.members()) {
      if (member.minecraftUser) {
        profiles.set(member.minecraftUser.minecraftUUID, getUserName(member));
      }
    }
    return profiles;
  });

  readonly players = computed<PlayerView[]>(() =>
    (this.game()?.players ?? []).map((player) => this.view(player)),
  );

  private view(player: OnlinePlayerDto): PlayerView {
    const member = this.profiles().get(player.minecraftUUID);
    // Absent from the answers of an older API
    const isGuest = !member && !!player.guest;
    return {
      uuid: player.minecraftUUID,
      name: player.minecraftNickname,
      head: getMinecraftHead(player.minecraftUUID),
      joinedAt: player.joinedAt,
      profile: member ?? (isGuest ? player.minecraftNickname : undefined),
      isGuest,
    };
  }
}
