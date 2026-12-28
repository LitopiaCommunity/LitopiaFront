import { describeBlock, describeTravel, describeWorld } from './minecraft-names';

describe('minecraft-names', () => {
  it.each([
    ['minecraft:stone', 'Roche'],
    ['minecraft:kelp_plant', 'Tige d’algue'],
    ['minecraft:deepslate_diamond_ore', 'Minerai de diamant des abîmes'],
    ['minecraft:dark_oak_log', 'Bûche de chêne noir'],
    ['minecraft:stripped_oak_log', 'Bûche de chêne écorcée'],
    ['minecraft:oak_fence_gate', 'Portillon en chêne'],
    ['minecraft:jungle_planks', 'Planches d’acajou'],
    ['minecraft:crimson_stem', 'Tige carmin'],
    ['minecraft:warped_planks', 'Planches biscornues'],
    ['minecraft:stripped_warped_stem', 'Tige biscornue dénudée'],
    ['minecraft:stone_stairs', 'Escalier en roche'],
    ['minecraft:stone_brick_wall', 'Muret de pierre taillée'],
    ['minecraft:andesite_slab', 'Dalle d’andésite'],
    ['minecraft:quartz_slab', 'Dalle de quartz'],
    ['minecraft:white_wool', 'Laine blanche'],
    ['minecraft:light_gray_concrete', 'Béton gris clair'],
    ['minecraft:black_concrete_powder', 'Béton noir en poudre'],
    ['minecraft:stained_glass', 'Stained glass'],
    ['minecraft:waxed_copper_bulb', 'Waxed copper bulb'],
  ])('nomme le bloc %s', (identifier, name) => {
    expect(describeBlock(identifier).name).toBe(name);
  });

  it('nomme les moyens de déplacement, même inconnus', () => {
    expect(describeTravel('minecraft:aviate_one_cm').name).toBe('En élytres');
    expect(describeTravel('minecraft:giant_snail_one_cm').name).toBe('Giant snail');
  });

  it('reconnaît une saison dans le nom du monde', () => {
    expect(describeWorld('LitopiaS9')).toBe('Saison 9');
    expect(describeWorld('Creatif')).toBe('Creatif');
  });
});
