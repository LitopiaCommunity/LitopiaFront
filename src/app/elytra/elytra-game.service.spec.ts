import { TestBed } from '@angular/core/testing';
import { RuntimeConfigService } from '../runtime-config.service';
import { ElytraGame } from './elytra-game.service';

function gameWith(config: Partial<RuntimeConfigService>) {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: RuntimeConfigService,
        useValue: { elytraUrl: '', elytraApiUrl: '', ...config },
      },
    ],
  });
  return TestBed.inject(ElytraGame);
}

describe('les adresses de Litopia Elytra', () => {
  it('n’existent pas tant que le jeu n’est pas publié', () => {
    const game = gameWith({});
    expect(game.isOnline).toBe(false);
    expect([
      game.home,
      game.world('s4'),
      game.course('s4-end'),
      game.standings,
    ]).toEqual([null, null, null, null]);
  });

  it('sont celles de ses écrans une fois publié', () => {
    const game = gameWith({
      elytraUrl: 'https://litopia.fr/elytra/',
      elytraApiUrl: 'https://litopia.fr/api/elytra/',
    });
    expect(game.home).toBe('https://litopia.fr/elytra/');
    expect(game.world('s4')).toBe('https://litopia.fr/elytra/#saison/s4');
    expect(game.course('s4-end')).toBe(
      'https://litopia.fr/elytra/#parcours/s4-end',
    );
    expect(game.standings).toBe(
      'https://litopia.fr/api/elytra/vol-api/classement',
    );
  });
});
