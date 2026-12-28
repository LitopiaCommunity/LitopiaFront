import { PlayerCard } from '../../../apis/archive-api';
import { rankedPlayers, readStandings } from './standings';

const line = (rang: number, pseudo: string) => ({
  rang,
  pseudo,
  points: 100 - rang,
  or: 2,
  argent: 1,
  bronze: 0,
});

describe('le classement du jeu', () => {
  it.each([null, 'non', {}, { classement: 'x' }])(
    'est vide pour une réponse illisible : %o',
    (answer) => expect(readStandings(answer, 5)).toEqual([]),
  );

  it('laisse de côté une ligne abîmée, et garde les premières', () => {
    const answer = {
      classement: [
        line(1, 'Mumix'),
        { pseudo: 'Dreidro' },
        null,
        line(2, 'Loff'),
        line(3, 'Kloela'),
      ],
    };
    expect(readStandings(answer, 2).map(({ pseudo }) => pseudo)).toEqual([
      'Mumix',
      'Loff',
    ]);
  });

  it('retrouve la fiche d’un joueur, quelle que soit la casse', () => {
    const cards = [
      { slug: 'mumix', name: 'mumix', mcName: null, mcUuids: ['a1'] },
      { slug: 'loff', name: 'loff', mcName: 'LoffGuerrier', mcUuids: [] },
    ] as unknown as PlayerCard[];
    const [mumix, loff, unknown] = rankedPlayers(
      [line(1, 'Mumix'), line(2, 'loffguerrier'), line(3, 'Inconnu')],
      cards,
    );
    expect(mumix).toMatchObject({ path: '/membre/mumix', mcUuid: 'a1' });
    expect(loff).toMatchObject({ path: '/membre/loff', mcUuid: null });
    expect(unknown).toMatchObject({ path: null, mcUuid: null });
  });
});
