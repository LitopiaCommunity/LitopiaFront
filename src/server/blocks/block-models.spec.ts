import { BlockModel, Faces, TextureNames } from './block-model';
import { describeModel } from './block-models';

describe('describeModel', () => {
  /** Textures by name; those that end with "*" have holes. */
  function known(...textures: string[]): TextureNames {
    return {
      has: (texture) => textures.includes(texture) || textures.includes(`${texture}*`),
      hasHoles: (texture) => textures.includes(`${texture}*`),
    };
  }

  function facesOf(model: BlockModel | undefined): string[] {
    const { faces } = (model as { boxes: { faces: Faces }[] }).boxes[0];
    return [faces.top, faces.left, faces.right].map(([paint]) => paint.texture);
  }

  function flatOf(model: BlockModel | undefined): string[] {
    return (model as { flat: { texture: string }[] }).flat.map(({ texture }) => texture);
  }

  it('donne la même texture aux trois faces d’un bloc simple', () => {
    const faces = facesOf(describeModel('stone', known('block/stone')));
    expect(faces).toEqual(['block/stone', 'block/stone', 'block/stone']);
  });

  it('reconnaît le dessus, le côté et l’avant', () => {
    const names = known('block/furnace_top', 'block/furnace_side', 'block/furnace_front');
    expect(facesOf(describeModel('furnace', names))).toEqual([
      'block/furnace_top',
      'block/furnace_front',
      'block/furnace_side',
    ]);
  });

  it('montre le bout d’une bûche, mais de l’écorce partout sur un bois', () => {
    const names = known('block/oak_log', 'block/oak_log_top');
    expect(facesOf(describeModel('oak_log', names))[0]).toBe('block/oak_log_top');
    expect(facesOf(describeModel('oak_wood', names))[0]).toBe('block/oak_log');
  });

  it('taille les escaliers, dalles, murets et clôtures dans leur matière', () => {
    const names = known('block/stone_bricks', 'block/oak_planks', 'block/purpur_block');
    const materials = ['stone_brick_stairs', 'oak_fence', 'purpur_slab', 'waxed_oak_button'];
    expect(materials.map((id) => facesOf(describeModel(id, names))[1])).toEqual([
      'block/stone_bricks',
      'block/oak_planks',
      'block/purpur_block',
      'block/oak_planks',
    ]);
  });

  it('montre à plat les plantes, les cultures mûres et les images d’objets', () => {
    const names = known(
      'block/poppy*',
      'block/wheat_stage0*',
      'block/wheat_stage7*',
      'item/wheat',
      'block/oak_door_top*',
      'item/oak_door',
    );
    expect(flatOf(describeModel('poppy', names))).toEqual(['block/poppy']);
    expect(flatOf(describeModel('wheat', names))).toEqual(['block/wheat_stage7']);
    expect(flatOf(describeModel('oak_door', names))).toEqual(['item/oak_door']);
  });

  it('garde en cube les blocs ajourés, et à plat les vitres', () => {
    const names = known('block/oak_leaves*', 'block/glass*');
    expect(describeModel('oak_leaves', names)).toHaveProperty('boxes');
    expect(describeModel('glass', names)).toHaveProperty('boxes');
    expect(describeModel('glass_pane', names)).toHaveProperty('flat');
  });

  it('ne connaît pas un bloc sans texture', () => {
    expect(describeModel('bloc_inconnu', known('block/stone'))).toBeUndefined();
    expect(describeModel('chest', known('block/stone'))).toBeUndefined();
  });

  it('ne trouve rien pour une couleur ou un nom qui n’est pas du jeu', () => {
    const names = known('entity/banner/banner_base', 'entity/shulker/shulker_white');
    const ids = ['foo_banner', 'foo_shulker_box', 'constructor_head', 'constructor_banner'];
    const others = ['constructor', '__proto__', '__proto___slab', 'constructor_shulker_box'];
    expect([...ids, ...others].map((id) => describeModel(id, names))).toEqual(
      Array(8).fill(undefined),
    );
    expect(describeModel('red_banner', names)).toBeDefined();
  });
});
