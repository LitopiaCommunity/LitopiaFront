import {UserEntity} from "../apis/litopia-api";

export function getUserName(user: UserEntity | undefined) {
  return user?.minecraftUser?.minecraftNickname || user?.discordNickname || 'Inconnu';
}

export function getMinecraftHead(uuid: string) {
  return `https://mc-heads.net/head/${uuid}/left`;
}

export function getProfilePicture(user: UserEntity | undefined) {
  return user?.minecraftUser?.minecraftUUID ?
    getMinecraftHead(user.minecraftUser.minecraftUUID) :
    user?.discordAvatar ? `https://cdn.discordapp.com/avatars/${user?.discordID}/${user?.discordAvatar}.png` : 'https://cdn.discordapp.com/embed/avatars/0.png';
}

export function getMinecraftBody(uuid: string) {
  return `https://api.mineatar.io/body/full/${uuid}?scale=32`;
}

export function getMnecraftFullSkin(user: UserEntity | undefined) {
  return user?.minecraftUser?.minecraftUUID ? getMinecraftBody(user.minecraftUser.minecraftUUID) : 'https://cdn.discordapp.com/embed/avatars/0.png';
}

/** What a player without an account is, in place of a role. */
export const GUEST_ROLE = '👋 Invité';

export function getRole(user: UserEntity | undefined) {
  switch (user?.role){
    case "ghost":
      return "👻 Ghost";
    case "candidate":
      return "📋 Candidat";
    case "pre-accepted":
      return "🗳️ Pre-Accepted";
    case "pretopien":
      return "🌟 Pretopien";
    case "litopien":
      return "🏅 Litopien";
    case "active-litopien":
      return "🔥 Litopien Actif";
    case "inactive-litopien":
      return "🛌 Litopien Inactif";
    case "ban":
      return "🚫 Banni";
    case "refuse":
      return "❌ Refusé";
    case "litogod":
      return "👼 Litodieu";
    case "unique-god":
      return "🔱 Unique Dieu";
    default:
      return "❓ Unknown Role";
  }
}
