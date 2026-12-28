import { Area, BlockModel, Box, Faces, Paint, Point, TextureNames } from './block-model';

type ModelMaker = (names: TextureNames, match: string[]) => BlockModel | undefined;

/** The textures of a full block; what is not given follows the usual names of the game. */
interface CubeTextures {
  top?: string;
  side?: string;
  front?: string;
}

const PUMPKIN = { top: 'pumpkin_top', side: 'pumpkin_side' };
const STONE_MACHINE = { top: 'furnace_top', side: 'furnace_side' };
const PISTON = { side: 'piston_side' };

/** The full blocks whose textures do not follow the usual names. */
const CUBES: Record<string, CubeTextures> = {
  beehive: { top: 'beehive_end' },
  bookshelf: { top: 'oak_planks' },
  cartography_table: {
    front: 'cartography_table_side1',
    side: 'cartography_table_side2',
  },
  carved_pumpkin: { ...PUMPKIN, front: 'carved_pumpkin' },
  chiseled_bookshelf: { front: 'chiseled_bookshelf_occupied' },
  crafter: { front: 'crafter_north', side: 'crafter_east' },
  dispenser: STONE_MACHINE,
  dried_kelp_block: { top: 'dried_kelp_top', side: 'dried_kelp_side' },
  dried_ghast: {
    front: 'dried_ghast_hydration_0_north',
    side: 'dried_ghast_hydration_0_east',
    top: 'dried_ghast_hydration_0_top',
  },
  dropper: STONE_MACHINE,
  farmland: { side: 'dirt' },
  frosted_ice: { side: 'frosted_ice_0' },
  jack_o_lantern: { ...PUMPKIN, front: 'jack_o_lantern' },
  magma_block: { side: 'magma' },
  piston: { ...PISTON, top: 'piston_top' },
  respawn_anchor: { side: 'respawn_anchor_side0', top: 'respawn_anchor_top_off' },
  shelf_mushroom: { side: 'shelf_mushroom_particle' },
  smooth_quartz: { side: 'quartz_block_bottom' },
  smooth_red_sandstone: { side: 'red_sandstone_top' },
  smooth_sandstone: { side: 'sandstone_top' },
  smooth_stone_slab: { side: 'smooth_stone_slab_side', top: 'smooth_stone' },
  sniffer_egg: {
    front: 'sniffer_egg_not_cracked_north',
    side: 'sniffer_egg_not_cracked_east',
    top: 'sniffer_egg_not_cracked_top',
  },
  snow_block: { side: 'snow' },
  sticky_piston: { ...PISTON, top: 'piston_top_sticky' },
  straw_bed: { side: 'straw_bed_particle' },
  suspicious_gravel: { side: 'suspicious_gravel_0' },
  suspicious_sand: { side: 'suspicious_sand_0' },
  trial_spawner: {
    side: 'trial_spawner_side_inactive',
    top: 'trial_spawner_top_inactive',
  },
  vault: { front: 'vault_front_off', side: 'vault_side_off' },
};

/** The blocks that are full, except for their height. */
const HEIGHTS: Record<string, number> = {
  daylight_detector: 6,
  dirt_path: 15,
  enchanting_table: 12,
  end_portal_frame: 13,
  farmland: 15,
  sculk_sensor: 8,
  snow: 2,
  straw_bed: 4,
  stonecutter: 9,
};

/** Shown like in the inventory of the game, by the image of the item. */
const ICONS =
  /(^|_)(door|sign|lantern|chain|candle)$|^(bamboo|bell|brewing_stand|campfire|soul_campfire|cake|cauldron|comparator|flower_pot|hopper|kelp|leaf_litter|mangrove_propagule|nether_sprouts|pink_petals|pitcher_plant|pointed_dripstone|repeater|sea_pickle|seagrass|sugar_cane|sulfur_spike|turtle_egg|wildflowers)$/;

/** Shown by the image of an item that has another name. */
const OTHER_ICONS: Record<string, string> = {
  cocoa: 'cocoa_beans',
  lava_cauldron: 'cauldron',
  powder_snow_cauldron: 'cauldron',
  redstone_wire: 'redstone',
  tripwire: 'string',
  water_cauldron: 'cauldron',
};

/** Flat images whose name is not the one of the block. */
const FLAT: Record<string, string> = {
  azalea: 'azalea_plant',
  bamboo_sapling: 'bamboo_stage0',
  fire: 'fire_0',
  small_dripleaf: 'small_dripleaf_stem_top',
  soul_fire: 'soul_fire_0',
  sunflower: 'sunflower_front',
};

/** Full blocks that can be seen through: without this, their holes would make them flat. */
const OPEN_CUBES =
  /leaves$|glass$|^(ice|frosted_ice|slime_block|honey_block|spawner|trial_spawner|vault|mangrove_roots|scaffolding|flowering_azalea|composter|straw_bed)$|_grate$/;

const DYES: Record<string, string> = {
  white: '#f9fffe',
  light_gray: '#9d9d97',
  gray: '#474f52',
  black: '#1d1d21',
  brown: '#835432',
  red: '#b02e26',
  orange: '#f9801d',
  yellow: '#fed83d',
  lime: '#80c71f',
  green: '#5e7c16',
  cyan: '#169c9c',
  light_blue: '#3ab3da',
  blue: '#3c44aa',
  purple: '#8932b8',
  magenta: '#c74ebd',
  pink: '#f38baa',
};

/** Where the head is in the image of the creature: its corner and its size. */
const HEADS: Record<string, { texture: string; corner: [number, number]; size: number }> = {
  creeper: { texture: 'entity/creeper/creeper', corner: [0, 0], size: 8 },
  dragon: { texture: 'entity/enderdragon/dragon', corner: [112, 30], size: 16 },
  piglin: { texture: 'entity/piglin/piglin', corner: [0, 0], size: 8 },
  player: { texture: 'entity/player/slim/steve', corner: [0, 0], size: 8 },
  skeleton: { texture: 'entity/skeleton/skeleton', corner: [0, 0], size: 8 },
  wither_skeleton: { texture: 'entity/skeleton/wither_skeleton', corner: [0, 0], size: 8 },
  zombie: { texture: 'entity/zombie/zombie', corner: [0, 0], size: 8 },
};

/** The materials whose name does not give the block. */
const MATERIALS: Record<string, string> = {
  bamboo: 'bamboo_planks',
  heavy_weighted: 'iron_block',
  light_weighted: 'gold_block',
  petrified_oak: 'oak_planks',
};

/** The shapes cut in a material, as boxes from the farthest to the closest. */
const SHAPES: Record<string, [from: Point, to: Point][]> = {
  slab: [[[0, 0, 0], [16, 8, 16]]],
  stairs: [
    [[0, 0, 0], [16, 8, 16]],
    [[0, 8, 0], [8, 16, 16]],
  ],
  wall: [
    [[0, 0, 5], [4, 13, 11]],
    [[4, 0, 4], [12, 16, 12]],
    [[12, 0, 5], [16, 13, 11]],
  ],
  fence: [
    [[0, 0, 6], [4, 16, 10]],
    [[4, 6, 7], [12, 9, 9]],
    [[4, 12, 7], [12, 15, 9]],
    [[12, 0, 6], [16, 16, 10]],
  ],
  fence_gate: [
    [[0, 5, 7], [2, 16, 9]],
    [[2, 6, 7], [14, 9, 9]],
    [[6, 9, 7], [10, 12, 9]],
    [[2, 12, 7], [14, 15, 9]],
    [[14, 5, 7], [16, 16, 9]],
  ],
  button: [[[4, 5, 5], [12, 11, 11]]],
  pressure_plate: [[[1, 0, 1], [15, 1, 15]]],
  carpet: [[[0, 0, 0], [16, 1, 16]]],
};

/** The blocks with a shape of their own. The first one that knows the block gives its model. */
const FAMILIES: [RegExp, ModelMaker][] = [
  [/^grass_block$/, grassBlock],
  [/^sculk_shrieker$/, sculkShrieker],
  [/^lectern$/, lectern],
  [/^beacon$/, beacon],
  [/^cactus$/, cactus],
  [/^conduit$/, conduit],
  [/^decorated_pot$/, decoratedPot],
  [/^grindstone$/, grindstone],
  [/^piston_head$/, pistonHead],
  [/^big_dripleaf$/, bigDripleaf],
  [/^(end_rod|(?:.+_)?lightning_rod)$/, rod],
  [/^((?:.+_)?)copper_golem_statue$/, copperGolem],
  [/^(?:(chipped|damaged)_)?anvil$/, anvil],
  [/^(?:(.+)_)?chest$/, chest],
  [/^(?:(.+)_)?shulker_box$/, shulkerBox],
  [/^(.+?)(?:_wall)?_(?:head|skull)$/, head],
  [/^(.+?)(?:_wall)?_banner$/, banner],
  [/^(.+)_bed$/, bed],
  [/^(.+)_shelf$/, shelf],
  [/^(.+)_trapdoor$/, trapdoor],
  [/^potted_(.+)$/, potted],
  [
    /^(.+)_(stairs|slab|wall|fence_gate|fence|button|pressure_plate|carpet)$/,
    cutShape,
  ],
];

/** How a block of the game is drawn; undefined when none of its textures is known. */
export function describeModel(id: string, names: TextureNames): BlockModel | undefined {
  const plainId = id.replace(/^(waxed|infested)_/, '').replace(/^(.+_)?candle_cake$/, 'cake');
  for (const [pattern, makeModel] of FAMILIES) {
    const match = pattern.exec(plainId);
    const model = match && makeModel(names, match.slice(1));
    if (model && isDrawable(model, names)) {
      return model;
    }
  }
  return icon(plainId, names) ?? flatImage(plainId, names) ?? cube(plainId, names);
}

/** The visitor chooses the key: "constructor", which every object has, must not be found. */
function lookUp<T>(table: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(table, key) ? table[key] : undefined;
}

function isDrawable(model: BlockModel, names: TextureNames): boolean {
  const paints =
    'flat' in model
      ? model.flat
      : model.boxes.flatMap(({ faces }) => [...faces.top, ...faces.left, ...faces.right]);
  return paints.every((paint) => names.has(paint.texture));
}

/** The images of items that a block may use, out of the thousand of the game. */
export function isUsefulItem(itemId: string): boolean {
  return ICONS.test(itemId) || Object.values(OTHER_ICONS).includes(itemId);
}

function icon(id: string, names: TextureNames): BlockModel | undefined {
  const itemId = lookUp(OTHER_ICONS, id) ?? (ICONS.test(id) ? id.replace('_wall_', '_') : '');
  const texture = `item/${itemId}`;
  return names.has(texture) ? { flat: [{ texture }] } : undefined;
}

function flatImage(id: string, names: TextureNames): BlockModel | undefined {
  const texture = findFlat(id, names);
  return texture ? { flat: [{ texture }] } : undefined;
}

/** The plants, the crops when they are ripe, the torches, the rails, the panes… */
function findFlat(id: string, names: TextureNames): string | undefined {
  if (OPEN_CUBES.test(id)) {
    return undefined;
  }
  const plainId = id
    .replace('wall_torch', 'torch')
    .replace('_wall_fan', '_fan')
    .replace('glass_pane', 'glass');
  const stages = [7, 6, 5, 4, 3, 2, 1].map((stage) => `${plainId}_stage${stage}`);
  const texture = firstKnown([lookUp(FLAT, id), ...stages, plainId, `${plainId}_top`], names);
  const isFlat = texture && (id.endsWith('pane') || names.hasHoles(texture));
  return isFlat ? texture : undefined;
}

function cube(id: string, names: TextureNames): BlockModel | undefined {
  const faces = cubeFaces(id, names);
  return faces && { boxes: [box([0, 0, 0], [16, lookUp(HEIGHTS, id) ?? 16, 16], faces)] };
}

function cubeFaces(id: string, names: TextureNames): Faces | undefined {
  const { top, side, front } = lookUp(CUBES, id) ?? barkOnly(id);
  const sideTexture = firstKnown([side, `${id}_side`, id, `${id}_top`], names);
  if (!sideTexture) {
    return undefined;
  }
  const isDense = id.endsWith('leaves');
  const face = (known: (string | undefined)[]): Paint[] => [
    { texture: firstKnown(known, names) ?? sideTexture, isDense },
  ];
  return {
    top: face([top, `${id}_top`, id]),
    left: face([front, `${id}_front`]),
    right: [{ texture: sideTexture, isDense }],
  };
}

/** "oak_wood" is a log with bark on every face; in the Nether, "crimson_hyphae". */
function barkOnly(id: string): CubeTextures {
  const log = id.replace(/_wood$/, '_log').replace(/_hyphae$/, '_stem');
  return log === id ? {} : { top: log, side: log };
}

function firstKnown(
  textures: (string | undefined)[],
  names: TextureNames,
): string | undefined {
  return textures
    .filter((texture) => texture !== undefined)
    .map((texture) => `block/${texture}`)
    .find((texture) => names.has(texture));
}

function cutShape(names: TextureNames, [material, shape]: string[]): BlockModel | undefined {
  const { top, left, right } = materialFaces(material, shape, names) ?? {};
  if (!top || !left || !right) {
    return undefined;
  }
  const faces = { top, left, right };
  return { boxes: SHAPES[shape].map(([from, to]) => box(from, to, faces)) };
}

/** "stone_brick_stairs" are made of "stone_bricks", "oak_fence" of "oak_planks". */
function materialFaces(
  material: string,
  shape: string,
  names: TextureNames,
): Faces | undefined {
  const blocks = [
    lookUp(MATERIALS, material) ?? `${material}_${shape}`,
    `${material}_wool`,
    material,
    `${material}s`,
    `${material}_planks`,
    `${material}_block`,
  ];
  for (const block of blocks) {
    const faces = cubeFaces(block, names);
    if (faces) {
      return faces;
    }
  }
  return undefined;
}

function box(from: Point, to: Point, faces: Faces, tilt?: number): Box {
  return { from, to, faces, tilt };
}

/** The same texture on the three faces. */
function allFaces(texture: string): Faces {
  const paint = [{ texture }];
  return { top: paint, left: paint, right: paint };
}

/** Three parts of the same texture. */
function parts(texture: string, top: Area, left: Area, right: Area): Faces {
  return {
    top: [{ texture, area: top }],
    left: [{ texture, area: left }],
    right: [{ texture, area: right }],
  };
}

function grassBlock(): BlockModel {
  const side = [
    { texture: 'block/grass_block_side' },
    { texture: 'block/grass_block_side_overlay' },
  ];
  const faces = { top: [{ texture: 'block/grass_block_top' }], left: side, right: side };
  return { boxes: [box([0, 0, 0], [16, 16, 16], faces)] };
}

function sculkShrieker(): BlockModel {
  const side = [{ texture: 'block/sculk_shrieker_side' }];
  const top = [
    { texture: 'block/sculk_shrieker_inner_top' },
    { texture: 'block/sculk_shrieker_top' },
  ];
  return { boxes: [box([0, 0, 0], [16, 8, 16], { top, left: side, right: side })] };
}

function lectern(): BlockModel {
  const sides = 'block/lectern_sides';
  const post: Faces = {
    top: [],
    left: [{ texture: 'block/lectern_front', area: [0, 0, 8, 13] }],
    right: [{ texture: sides, area: [2, 8, 8, 8] }],
  };
  const desk: Faces = {
    top: [{ texture: 'block/lectern_top', area: [0, 1, 16, 13] }],
    left: [{ texture: sides, area: [0, 0, 16, 4] }],
    right: [{ texture: sides, area: [0, 4, 13, 4] }],
  };
  return {
    boxes: [
      box([0, 0, 0], [16, 2, 16], allFaces('block/lectern_base')),
      box([4, 2, 4], [12, 14, 12], post),
      box([0, 12, 0], [16, 16, 13], desk, 22.5),
    ],
  };
}

function beacon(): BlockModel {
  return {
    boxes: [
      box([2, 0, 2], [14, 3, 14], allFaces('block/obsidian')),
      box([3, 3, 3], [13, 14, 13], allFaces('block/beacon')),
      box([0, 0, 0], [16, 16, 16], allFaces('block/glass')),
    ],
  };
}

function cactus(): BlockModel {
  const side = [{ texture: 'block/cactus_side' }];
  const faces = { top: [{ texture: 'block/cactus_top' }], left: side, right: side };
  return { boxes: [box([1, 0, 1], [15, 16, 15], faces)] };
}

function conduit(): BlockModel {
  const faces = parts('entity/conduit/base', [6, 0, 6, 6], [6, 6, 6, 6], [12, 6, 6, 6]);
  return { boxes: [box([3, 3, 3], [13, 13, 13], faces)] };
}

function decoratedPot(): BlockModel {
  const texture = 'entity/decorated_pot/decorated_pot_base';
  const body = parts(texture, [14, 13, 14, 14], [0, 13, 14, 14], [0, 13, 14, 14]);
  const neck = parts(texture, [8, 0, 8, 8], [8, 8, 8, 3], [8, 8, 8, 3]);
  return {
    boxes: [box([1, 0, 1], [15, 13, 15], body), box([4, 13, 4], [12, 16, 12], neck)],
  };
}

function grindstone(): BlockModel {
  const round = [{ texture: 'block/grindstone_round', area: [0, 0, 8, 12] as Area }];
  const flank = [{ texture: 'block/grindstone_side', area: [0, 0, 12, 12] as Area }];
  const leg = allFaces('block/dark_oak_log');
  return {
    boxes: [
      box([2, 0, 6], [4, 13, 10], leg),
      box([4, 4, 2], [12, 16, 14], { top: round, left: round, right: flank }),
      box([12, 0, 6], [14, 13, 10], leg),
    ],
  };
}

function pistonHead(): BlockModel {
  const side = [{ texture: 'block/piston_side' }];
  const plate = { top: [{ texture: 'block/piston_top' }], left: side, right: side };
  return {
    boxes: [
      box([6, 0, 6], [10, 12, 10], allFaces('block/oak_planks')),
      box([0, 12, 0], [16, 16, 16], plate),
    ],
  };
}

function bigDripleaf(): BlockModel {
  const leaf: Faces = {
    top: [{ texture: 'block/big_dripleaf_top' }],
    left: [{ texture: 'block/big_dripleaf_tip', area: [0, 0, 16, 4] }],
    right: [{ texture: 'block/big_dripleaf_side', area: [0, 0, 16, 4] }],
  };
  return {
    boxes: [
      box([5, 0, 5], [11, 15, 11], allFaces('block/big_dripleaf_stem')),
      box([0, 11, 0], [16, 15, 16], leaf),
    ],
  };
}

function rod(_names: TextureNames, [id]: string[]): BlockModel {
  const texture = `block/${id}`;
  if (id === 'end_rod') {
    const foot = parts(texture, [2, 2, 4, 4], [2, 6, 4, 1], [2, 6, 4, 1]);
    const stick = parts(texture, [2, 0, 2, 2], [0, 0, 2, 15], [0, 0, 2, 15]);
    return {
      boxes: [box([6, 0, 6], [10, 1, 10], foot), box([7, 1, 7], [9, 16, 9], stick)],
    };
  }
  const stick = parts(texture, [0, 4, 2, 2], [0, 4, 2, 12], [0, 4, 2, 12]);
  const tip = parts(texture, [0, 0, 4, 4], [0, 0, 4, 4], [0, 0, 4, 4]);
  return {
    boxes: [box([7, 0, 7], [9, 12, 9], stick), box([6, 12, 6], [10, 16, 10], tip)],
  };
}

function anvil(_names: TextureNames, [damage]: string[]): BlockModel {
  const body = allFaces('block/anvil');
  const top = [{ texture: `block/${damage ? `${damage}_` : ''}anvil_top` }];
  return {
    boxes: [
      box([2, 0, 2], [14, 4, 14], body),
      box([4, 4, 3], [12, 5, 13], body),
      box([6, 5, 4], [10, 10, 12], body),
      box([3, 10, 0], [13, 16, 16], { ...body, top }),
    ],
  };
}

/** The images of the chests are upside down in the files of the game. */
function chest(_names: TextureNames, [kind]: string[]): BlockModel {
  const [, wear, copper] = /^(?:(.+)_)?(copper)$/.exec(kind ?? '') ?? [];
  const name = copper ? ['copper', wear].filter(Boolean).join('_') : (kind ?? 'normal');
  const texture = `entity/chest/${name}`;
  const face = (area: Area) => [{ texture, area, upsideDown: true }];
  const lid: Faces = {
    top: face([28, 0, 14, 14]),
    left: face([28, 14, 14, 5]),
    right: face([28, 14, 14, 5]),
  };
  const base: Faces = {
    top: [],
    left: face([28, 33, 14, 10]),
    right: face([28, 33, 14, 10]),
  };
  const lock = parts(texture, [1, 0, 2, 1], [1, 1, 2, 4], [0, 1, 1, 4]);
  return {
    boxes: [
      box([1, 0, 1], [15, 10, 15], base),
      box([1, 9, 1], [15, 14, 15], lid),
      box([7, 7, 15], [9, 11, 16], lock),
    ],
  };
}

function shulkerBox(
  _names: TextureNames,
  [color]: string[],
): BlockModel | undefined {
  const texture = `entity/shulker/${color ? 'shulker_white' : 'shulker'}`;
  const dye = color && lookUp(DYES, color);
  if (color && !dye) {
    return undefined;
  }
  const face = (area: Area) => [{ texture, area, dye }];
  const base = { top: [], left: face([16, 44, 16, 8]), right: face([32, 44, 16, 8]) };
  const lid = {
    top: face([16, 0, 16, 16]),
    left: face([16, 16, 16, 12]),
    right: face([32, 16, 16, 12]),
  };
  return {
    boxes: [box([0, 0, 0], [16, 8, 16], base), box([0, 4, 0], [16, 16, 16], lid)],
  };
}

function head(_names: TextureNames, [creature]: string[]): BlockModel | undefined {
  const known = lookUp(HEADS, creature);
  if (!known) {
    return undefined;
  }
  const { texture, size } = known;
  const [x, y] = known.corner;
  const faces = parts(
    texture,
    [x + size, y, size, size],
    [x + size, y + size, size, size],
    [x + 2 * size, y + size, size, size],
  );
  return { boxes: [box([2, 0, 2], [14, 12, 14], faces)] };
}

function banner(_names: TextureNames, [color]: string[]): BlockModel | undefined {
  const texture = 'entity/banner/banner_base';
  const dye = lookUp(DYES, color);
  if (!dye) {
    return undefined;
  }
  return {
    flat: [
      { texture, area: [46, 2, 2, 40], at: [7.5, 0, 1, 16] },
      { texture, area: [1, 1, 20, 40], at: [4, 1, 8, 14], dye },
      { texture, area: [2, 42, 20, 2], at: [4, 0, 8, 1] },
    ],
  };
}

function bed(_names: TextureNames, [color]: string[]): BlockModel {
  const faces = {
    top: [{ texture: `block/${color}_bed_head_up` }],
    left: [{ texture: `block/${color}_bed_foot_south` }],
    right: [{ texture: `block/${color}_bed_head_east` }],
  };
  return { boxes: [box([0, 0, 0], [16, 9, 16], faces)] };
}

function shelf(_names: TextureNames, [wood]: string[]): BlockModel {
  const texture = `block/${wood}_shelf`;
  const side: Area = [16, 0, 3, 16];
  const back = parts(texture, [16, 7, 16, 3], [0, 0, 16, 16], side);
  const bottom = parts(texture, [16, 7, 16, 2], [0, 12, 16, 4], [3, 12, 2, 4]);
  const top = parts(texture, [16, 10, 16, 2], [0, 0, 16, 4], [3, 0, 2, 4]);
  return {
    boxes: [
      box([0, 0, 5], [16, 16, 8], back),
      box([0, 0, 8], [16, 4, 10], bottom),
      box([0, 12, 8], [16, 16, 10], top),
    ],
  };
}

function trapdoor(_names: TextureNames, [material]: string[]): BlockModel {
  const faces = allFaces(`block/${material}_trapdoor`);
  return { boxes: [box([0, 0, 0], [16, 3, 16], faces)] };
}

function potted(names: TextureNames, [plant]: string[]): BlockModel | undefined {
  const texture = findFlat(plant, names) ?? firstKnown([`${plant}_side`], names);
  if (!texture) {
    return undefined;
  }
  return {
    flat: [
      { texture, at: [3, 0, 10, 10] },
      { texture: 'item/flower_pot', at: [3, 6, 10, 10] },
    ],
  };
}

function copperGolem(_names: TextureNames, [wear]: string[]): BlockModel {
  const suffix = wear && `_${wear.slice(0, -1)}`;
  const texture = `entity/copper_golem/copper_golem${suffix}`;
  const body = parts(texture, [6, 15, 8, 6], [6, 21, 8, 6], [14, 21, 6, 6]);
  const golemHead = parts(texture, [10, 0, 8, 10], [10, 10, 8, 5], [18, 10, 10, 5]);
  return {
    boxes: [box([4, 0, 5], [12, 6, 11], body), box([4, 6, 3], [12, 11, 13], golemHead)],
  };
}
