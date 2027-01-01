import { OnlinePlayerDto, OnlinePlayersDto, PlayerStatsDto } from '../app/apis/litopia-api';

export const ALEX_UUID = '11111111-1111-4111-8111-111111111111';
export const STRANGER_UUID = '22222222-2222-4222-8222-222222222222';

export function onlinePlayers(
  changes: Partial<OnlinePlayersDto> = {},
): OnlinePlayersDto {
  return {
    serverOnline: true,
    online: 1,
    max: 20,
    updatedAt: '2026-12-28T10:00:00Z',
    players: [
      {
        minecraftUUID: ALEX_UUID,
        minecraftNickname: 'AlexMC',
        joinedAt: '2026-12-28T09:30:00Z',
        guest: false,
      },
    ],
    ...changes,
  };
}

/** A player without an account on the site. */
export function guestPlayer(changes: Partial<OnlinePlayerDto> = {}): OnlinePlayerDto {
  return {
    minecraftUUID: STRANGER_UUID,
    minecraftNickname: 'Visiteuse',
    joinedAt: '2026-12-28T09:45:00Z',
    guest: true,
    ...changes,
  };
}

export function playerStats(
  changes: Partial<PlayerStatsDto> = {},
): PlayerStatsDto {
  return {
    minecraftUUID: ALEX_UUID,
    minecraftNickname: 'AlexMC',
    world: 'LitopiaS9',
    worlds: ['LitopiaS9'],
    online: false,
    vitals: null,
    lastSeenAt: '2026-12-27T20:00:00Z',
    updatedAt: '2026-12-27T20:00:00Z',
    summary: {
      distanceCm: 12_345_600,
      blocksMined: 4_321,
      playTimeTicks: 20 * 3600 * 10,
      deaths: 7,
      mobKills: 250,
      playerKills: 2,
      jumps: 9_000,
    },
    stats: {
      'minecraft:mined': {
        'minecraft:stone': 4_000,
        'minecraft:oak_log': 321,
      },
      'minecraft:custom': {
        'minecraft:walk_one_cm': 2_345_600,
        'minecraft:aviate_one_cm': 10_000_000,
        'minecraft:boat_one_cm': 0,
        'minecraft:jump': 9_000,
      },
    },
    ...changes,
  };
}
