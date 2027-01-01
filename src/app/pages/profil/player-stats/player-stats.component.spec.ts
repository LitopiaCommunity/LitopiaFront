import { ComponentFixture, TestBed } from '@angular/core/testing';
import { playerStats } from '../../../../testing/game-data';
import { PlayerStatsDto } from '../../../apis/litopia-api';
import { MemberStatsState, PlayerStatsComponent } from './player-stats.component';

describe('PlayerStatsComponent', () => {
  let fixture: ComponentFixture<PlayerStatsComponent>;
  let element: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    fixture = TestBed.createComponent(PlayerStatsComponent);
    element = fixture.nativeElement as HTMLElement;
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  function show(state: MemberStatsState) {
    fixture.componentRef.setInput('state', state);
    fixture.detectChanges();
  }

  function showStats(stats: PlayerStatsDto, live = false) {
    show({ status: 'known', stats, live });
  }

  /** The texts found, with plain spaces: French numbers use several kinds of spaces. */
  const texts = (selector: string) =>
    Array.from(element.querySelectorAll(selector)).map((node) =>
      (node.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );

  it('montre les gros chiffres, la saison et la date du relevé', () => {
    showStats(playerStats());
    expect(texts('.hero__value')).toEqual(['123,46 km', '4 321', '10 h 00 min']);
    expect(texts('.hero__note').slice(0, 2)).toEqual([
      '12,35 km par heure de jeu',
      '432 par heure de jeu',
    ]);
    expect(texts('.number__value')).toEqual(['7', '250', '2', '9 000']);
    expect(texts('.stats__season')).toEqual(['Saison 9']);
    expect(texts('.stats__date')[0]).toMatch(/^Relevé du \d\d\/12\/2026 à/);
    expect(texts('.stats__online')).toEqual([]);
  });

  it('détaille les déplacements et les blocs, du plus grand au plus petit', () => {
    showStats(playerStats());
    expect(texts('.bar__label')).toEqual([
      'En élytres',
      'À pied',
      'Roche',
      'Bûche de chêne',
    ]);
    expect(texts('.bar__value')).toEqual(['100,00 km', '23,46 km', '4 000', '321']);
  });

  it('montre la vie et l’armure d’un joueur en jeu, jamais celles d’un joueur parti', () => {
    const vitals = { health: 13, maxHealth: 20, armor: 8 };
    showStats(playerStats({ online: true, vitals }), true);
    expect(texts('.vital__label')).toEqual(['Vie', 'Armure']);
    expect(texts('.vital__count')).toEqual(['6,5 / 10', '4 / 10']);

    showStats(playerStats({ online: false, vitals }), true);
    expect(texts('.vital__count')).toEqual([]);

    showStats(playerStats({ online: true, vitals: null }), true);
    expect(texts('.vital__count')).toEqual([]);
  });

  it('place chaque icône dans le libellé de son petit chiffre', () => {
    showStats(playerStats());
    expect(texts('.number__label .number__icon')).toEqual([
      'heart_broken',
      'pest_control',
      'sports_kabaddi',
      'keyboard_double_arrow_up',
    ]);
  });

  it('fait monter les chiffres d’un joueur en jeu', () => {
    const stats = playerStats({ online: true });
    showStats(stats, true);
    expect(texts('.stats__online')).toEqual(['En jeu']);

    const summary = { ...stats.summary, distanceCm: 12_355_600, blocksMined: 4_330 };
    showStats({ ...stats, summary }, true);
    expect(texts('.hero__value').slice(0, 2)).toEqual(['123,56 km', '4 330']);
    expect(texts('.hero__note').slice(0, 2)).toEqual([
      '+ 100 m depuis l’ouverture de la page',
      '+ 9 depuis l’ouverture de la page',
    ]);
  });

  it('fait monter les petits chiffres et les barres, qui changent d’ordre sans être recréées', () => {
    const stats = playerStats({ online: true });
    showStats(stats, true);
    const bars = Array.from(element.querySelectorAll('.bar'));

    showStats(
      {
        ...stats,
        summary: { ...stats.summary, deaths: 8, jumps: 9_002 },
        stats: {
          'minecraft:custom': {
            ...stats.stats['minecraft:custom'],
            'minecraft:walk_one_cm': 20_000_000,
          },
          'minecraft:mined': {
            ...stats.stats['minecraft:mined'],
            'minecraft:dirt': 1,
          },
        },
      },
      true,
    );
    expect(texts('.number__value')).toEqual(['8', '250', '2', '9 002']);
    expect(texts('.bar__label')).toEqual([
      'À pied',
      'En élytres',
      'Roche',
      'Bûche de chêne',
      'Terre',
    ]);
    expect(texts('.bar__value')[0]).toBe('200,00 km');
    const widths = Array.from(
      element.querySelectorAll<HTMLElement>('.bar__fill'),
      (fill) => fill.style.width,
    );
    expect(widths.slice(0, 2)).toEqual(['100%', '50%']);
    const moved = Array.from(element.querySelectorAll('.bar'));
    expect(moved.slice(0, 4)).toEqual([bars[1], bars[0], bars[2], bars[3]]);
  });

  it('suit le nombre de sortes de blocs cassées', () => {
    const kinds = (count: number) =>
      playerStats({
        stats: {
          'minecraft:mined': Object.fromEntries(
            Array.from({ length: count }, (_, i) => [`minecraft:kind_${i}`, i + 1]),
          ),
        },
      });
    showStats(kinds(9), true);
    expect(texts('.stats__more')).toEqual(['Sur 9 sortes de blocs cassées.']);
    showStats(kinds(10), true);
    expect(texts('.stats__more')).toEqual(['Sur 10 sortes de blocs cassées.']);
  });

  it('garde le point de départ quand le joueur part et revient', () => {
    const stats = playerStats({ online: true });
    const summary = { ...stats.summary, blocksMined: 4_821 };
    showStats(stats, true);
    showStats({ ...stats, summary }, true);
    showStats({ ...stats, summary, online: false }, true);
    expect(texts('.hero__note')[1]).toBe('+ 500 depuis l’ouverture de la page');

    const later = { ...summary, blocksMined: 4_822 };
    showStats({ ...stats, summary: later }, true);
    expect(texts('.hero__note')[1]).toBe('+ 501 depuis l’ouverture de la page');

    const world = 'LitopiaS10';
    showStats({ ...stats, summary: later, world }, true);
    expect(texts('.hero__note')[1]).toBe('482 par heure de jeu');
  });

  it('fait tourner l’horloge du temps de jeu tant que le direct arrive', () => {
    showStats(playerStats({ online: true }), true);
    vi.advanceTimersByTime(3_000);
    fixture.detectChanges();
    expect(texts('.hero__value')[2]).toBe('10 h 00 min 03 s');

    // The clock stops with the stream, without going back
    showStats(playerStats({ online: true }), false);
    vi.advanceTimersByTime(3_000);
    fixture.detectChanges();
    expect(texts('.hero__value')[2]).toBe('10 h 00 min 03 s');

    const late = playerStats({ online: true });
    late.summary = { ...late.summary, playTimeTicks: 20 * 3600 * 10 + 20 };
    showStats(late, true);
    expect(texts('.hero__value')[2]).toBe('10 h 00 min 03 s');
    showStats({ ...late, world: 'LitopiaS10' }, true);
    expect(texts('.hero__value')[2]).toBe('10 h 00 min 01 s');
  });

  it('n’annonce pas les chiffres du direct aux lecteurs d’écran', () => {
    showStats(playerStats({ online: true }), true);
    expect(
      element.querySelector('[aria-live], [role="status"], [role="alert"]'),
    ).toBeNull();
  });

  it('reste entier avec un relevé vide', () => {
    showStats(playerStats({ stats: {} }));
    expect(texts('.bar__label')).toEqual([]);
    expect(texts('.stats__subtitle')).toEqual([]);
  });

  it.each([
    ['loading', 'Lecture des statistiques'],
    ['no-account', 'Aucun compte Minecraft'],
    ['none', 'Pas encore de relevé'],
    ['error', 'indisponibles pour le moment'],
  ] as const)('explique l’état « %s »', (status, message) => {
    show({ status });
    expect(texts('.stats__message')[0]).toContain(message);
    expect(texts('.hero')).toEqual([]);
  });
});
