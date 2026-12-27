import { PlayerCard } from '../../apis/archive-api';
import { minecraftAccount, profilePath } from './profile-link';

const card = (slug: string, ...mcUuids: string[]) =>
  ({ slug, mcUuids }) as PlayerCard;

describe('l’adresse de la fiche d’un membre connecté', () => {
  const account = { uuid: 'aaaa-BBBB', name: 'Dreidro' };

  it('est trouvée par l’un de ses comptes, avec ou sans tirets', () => {
    const cards = [card('autre', 'cccc'), card('dreidro', 'dddd', 'aaaabbbb')];
    expect(profilePath(account, cards)).toBe('/membre/dreidro');
  });

  it('est à son pseudo quand l’archive n’a pas de fiche', () => {
    expect(profilePath(account, [])).toBe('/membre/Dreidro');
  });

  it('demande un compte Minecraft lié', () => {
    expect(minecraftAccount({ discordID: '42' })).toBeNull();
    expect(minecraftAccount({ minecraftUser: null })).toBeNull();
    expect(
      minecraftAccount({
        minecraftUser: { minecraftUUID: 'a', minecraftNickname: 'b' },
      }),
    ).toEqual({ uuid: 'a', name: 'b' });
  });
});
