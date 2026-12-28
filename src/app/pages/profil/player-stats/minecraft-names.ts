/** A name in French and the color of the small cube drawn next to it. */
export interface BlockLook {
  name: string;
  color: string;
}

const UNKNOWN_COLOR = '#8a8f98';

const BLOCKS: Record<string, BlockLook> = {
  stone: { name: 'Roche', color: '#7d7d7d' },
  cobblestone: { name: 'Pierres', color: '#747474' },
  mossy_cobblestone: { name: 'Pierres moussues', color: '#6b7a5a' },
  smooth_stone: { name: 'Roche lisse', color: '#a0a0a0' },
  stone_bricks: { name: 'Pierre taillée', color: '#7a797a' },
  deepslate: { name: 'Ardoise des abîmes', color: '#505055' },
  cobbled_deepslate: { name: 'Pierres des abîmes', color: '#4d4d52' },
  tuff: { name: 'Tuf', color: '#6c6d66' },
  granite: { name: 'Granite', color: '#95674f' },
  diorite: { name: 'Diorite', color: '#bcbcbd' },
  andesite: { name: 'Andésite', color: '#888889' },
  calcite: { name: 'Calcite', color: '#dfe0dc' },
  dripstone_block: { name: 'Bloc de spéléothème', color: '#866b5c' },
  pointed_dripstone: { name: 'Spéléothème pointu', color: '#866b5c' },
  dirt: { name: 'Terre', color: '#866043' },
  coarse_dirt: { name: 'Terre stérile', color: '#77553b' },
  rooted_dirt: { name: 'Terre racineuse', color: '#90684d' },
  grass_block: { name: 'Bloc d’herbe', color: '#6a9f41' },
  dirt_path: { name: 'Chemin de terre', color: '#947a41' },
  farmland: { name: 'Terre labourée', color: '#6e4a2c' },
  podzol: { name: 'Podzol', color: '#5b3f18' },
  mycelium: { name: 'Mycélium', color: '#6f6265' },
  mud: { name: 'Boue', color: '#3c393c' },
  clay: { name: 'Argile', color: '#a0a6b3' },
  gravel: { name: 'Gravier', color: '#837f7e' },
  sand: { name: 'Sable', color: '#dbcfa3' },
  red_sand: { name: 'Sable rouge', color: '#be6621' },
  sandstone: { name: 'Grès', color: '#d8cb9b' },
  red_sandstone: { name: 'Grès rouge', color: '#ba6320' },
  suspicious_sand: { name: 'Sable suspect', color: '#d9cb9c' },
  suspicious_gravel: { name: 'Gravier suspect', color: '#837f7e' },
  snow: { name: 'Neige', color: '#f0f6f8' },
  snow_block: { name: 'Bloc de neige', color: '#f0f6f8' },
  powder_snow: { name: 'Neige poudreuse', color: '#f0f6f8' },
  ice: { name: 'Glace', color: '#91b7fd' },
  packed_ice: { name: 'Glace compactée', color: '#8db4fa' },
  blue_ice: { name: 'Glace bleue', color: '#74a7fd' },
  obsidian: { name: 'Obsidienne', color: '#2c2140' },
  crying_obsidian: { name: 'Obsidienne pleureuse', color: '#3f1a75' },
  bedrock: { name: 'Bedrock', color: '#555555' },
  amethyst_block: { name: 'Bloc d’améthyste', color: '#8561bf' },
  sculk: { name: 'Sculk', color: '#0f3a42' },
  coal_ore: { name: 'Minerai de charbon', color: '#4a4a4a' },
  iron_ore: { name: 'Minerai de fer', color: '#c79a7d' },
  copper_ore: { name: 'Minerai de cuivre', color: '#b9694a' },
  gold_ore: { name: 'Minerai d’or', color: '#f2cf4a' },
  redstone_ore: { name: 'Minerai de redstone', color: '#c81e1e' },
  lapis_ore: { name: 'Minerai de lapis-lazuli', color: '#2f57b8' },
  diamond_ore: { name: 'Minerai de diamant', color: '#5fe3dc' },
  emerald_ore: { name: 'Minerai d’émeraude', color: '#2fce62' },
  nether_quartz_ore: { name: 'Minerai de quartz du Nether', color: '#d9cfc6' },
  nether_gold_ore: { name: 'Minerai d’or du Nether', color: '#c98a35' },
  ancient_debris: { name: 'Débris antiques', color: '#6b4a40' },
  netherrack: { name: 'Netherrack', color: '#7a2f2f' },
  nether_bricks: { name: 'Briques du Nether', color: '#3a1b20' },
  soul_sand: { name: 'Sable des âmes', color: '#513e32' },
  soul_soil: { name: 'Terre des âmes', color: '#4b392e' },
  basalt: { name: 'Basalte', color: '#515257' },
  blackstone: { name: 'Roche noire', color: '#2f2a33' },
  magma_block: { name: 'Bloc de magma', color: '#b0501e' },
  glowstone: { name: 'Pierre lumineuse', color: '#d9ab5c' },
  crimson_nylium: { name: 'Nylium carmin', color: '#8e2222' },
  warped_nylium: { name: 'Nylium biscornu', color: '#2b7265' },
  nether_wart: { name: 'Verrues du Nether', color: '#8a1717' },
  nether_wart_block: { name: 'Bloc de verrues du Nether', color: '#730303' },
  end_stone: { name: 'Pierre de l’End', color: '#dcdf9f' },
  purpur_block: { name: 'Bloc de purpur', color: '#aa7eaa' },
  chorus_plant: { name: 'Plante de Chorus', color: '#6b4a6b' },
  prismarine: { name: 'Prismarine', color: '#639c97' },
  sea_lantern: { name: 'Lanterne aquatique', color: '#b9d6cc' },
  bricks: { name: 'Briques', color: '#97624f' },
  quartz_block: { name: 'Bloc de quartz', color: '#ece6df' },
  bookshelf: { name: 'Bibliothèque', color: '#9a7a4b' },
  glass: { name: 'Verre', color: '#bfe0e6' },
  glass_pane: { name: 'Vitre', color: '#bfe0e6' },
  iron_block: { name: 'Bloc de fer', color: '#dcdcdc' },
  gold_block: { name: 'Bloc d’or', color: '#f6d03d' },
  slime_block: { name: 'Bloc de slime', color: '#6fbf5f' },
  hay_block: { name: 'Botte de paille', color: '#c9a51c' },
  torch: { name: 'Torche', color: '#ffd34f' },
  wall_torch: { name: 'Torche murale', color: '#ffd34f' },
  ladder: { name: 'Échelle', color: '#8f6f43' },
  scaffolding: { name: 'Échafaudage', color: '#c7a955' },
  chest: { name: 'Coffre', color: '#a2752c' },
  furnace: { name: 'Fourneau', color: '#6e6e6e' },
  crafting_table: { name: 'Établi', color: '#93663a' },
  rail: { name: 'Rails', color: '#8c7a5a' },
  powered_rail: { name: 'Rails de propulsion', color: '#c49a3a' },
  redstone_wire: { name: 'Câble de redstone', color: '#c81e1e' },
  spawner: { name: 'Générateur de créatures', color: '#26394a' },
  cobweb: { name: 'Toile d’araignée', color: '#e4e9ea' },
  short_grass: { name: 'Herbes courtes', color: '#6a9f41' },
  tall_grass: { name: 'Hautes herbes', color: '#6a9f41' },
  fern: { name: 'Fougère', color: '#5b8a3a' },
  dead_bush: { name: 'Buisson mort', color: '#8a6a30' },
  vine: { name: 'Lianes', color: '#4b7a2a' },
  moss_block: { name: 'Bloc de mousse', color: '#596d2d' },
  seagrass: { name: 'Herbe aquatique', color: '#33761a' },
  kelp: { name: 'Algue', color: '#57822b' },
  kelp_plant: { name: 'Tige d’algue', color: '#57822b' },
  sugar_cane: { name: 'Canne à sucre', color: '#94c065' },
  bamboo: { name: 'Bambou', color: '#5d9013' },
  cactus: { name: 'Cactus', color: '#567f2b' },
  wheat: { name: 'Plants de blé', color: '#c9a945' },
  carrots: { name: 'Carottes', color: '#e58a1f' },
  potatoes: { name: 'Pommes de terre', color: '#c9a34a' },
  beetroots: { name: 'Betteraves', color: '#a4272c' },
  melon: { name: 'Pastèque', color: '#6f911e' },
  pumpkin: { name: 'Citrouille', color: '#c67618' },
  cocoa: { name: 'Cacao', color: '#8a5a2b' },
  sweet_berry_bush: { name: 'Buisson à baies sucrées', color: '#3f6b45' },
  mossy_stone_bricks: { name: 'Pierre taillée moussue', color: '#6f7a5c' },
  cracked_stone_bricks: { name: 'Pierre taillée craquelée', color: '#767576' },
  chiseled_stone_bricks: { name: 'Pierre sculptée', color: '#777677' },
  deepslate_bricks: { name: 'Ardoise des abîmes taillée', color: '#464647' },
  deepslate_tiles: { name: 'Ardoise des abîmes carrelée', color: '#363637' },
  polished_deepslate: { name: 'Ardoise des abîmes polie', color: '#484849' },
  polished_andesite: { name: 'Andésite polie', color: '#848786' },
  polished_diorite: { name: 'Diorite polie', color: '#c0c1c2' },
  polished_granite: { name: 'Granite poli', color: '#9a6a59' },
  polished_tuff: { name: 'Tuf poli', color: '#616862' },
  tuff_bricks: { name: 'Tuf taillé', color: '#62675f' },
  packed_mud: { name: 'Terre crue', color: '#8e6a4f' },
  mud_bricks: { name: 'Briques de terre crue', color: '#89684f' },
  terracotta: { name: 'Terre cuite', color: '#985e43' },
  smooth_sandstone: { name: 'Grès lisse', color: '#dfd6aa' },
  cut_sandstone: { name: 'Grès taillé', color: '#d9ce9f' },
  coal_block: { name: 'Bloc de charbon', color: '#101010' },
  copper_block: { name: 'Bloc de cuivre', color: '#c06b4f' },
  exposed_copper: { name: 'Cuivre exposé', color: '#a17d67' },
  weathered_copper: { name: 'Cuivre érodé', color: '#6c996e' },
  oxidized_copper: { name: 'Cuivre oxydé', color: '#52a284' },
  cut_copper: { name: 'Cuivre taillé', color: '#bf6a50' },
  raw_iron_block: { name: 'Bloc de fer brut', color: '#a6876b' },
  raw_copper_block: { name: 'Bloc de cuivre brut', color: '#9a694f' },
  raw_gold_block: { name: 'Bloc d’or brut', color: '#dda92e' },
  redstone_block: { name: 'Bloc de redstone', color: '#af1805' },
  lapis_block: { name: 'Bloc de lapis-lazuli', color: '#1e438c' },
  diamond_block: { name: 'Bloc de diamant', color: '#62ede4' },
  emerald_block: { name: 'Bloc d’émeraude', color: '#2acb57' },
  netherite_block: { name: 'Bloc de netherite', color: '#423d3f' },
  budding_amethyst: { name: 'Druse d’améthyste', color: '#8460ba' },
  amethyst_cluster: { name: 'Amas d’améthyste', color: '#a37fcf' },
  sculk_vein: { name: 'Veine de sculk', color: '#0f3a42' },
  smooth_basalt: { name: 'Basalte lisse', color: '#48484e' },
  polished_basalt: { name: 'Basalte poli', color: '#58585b' },
  polished_blackstone: { name: 'Pierre noire', color: '#353038' },
  polished_blackstone_bricks: { name: 'Pierre noire taillée', color: '#302b32' },
  gilded_blackstone: { name: 'Roche noire dorée', color: '#5a452c' },
  red_nether_bricks: { name: 'Briques rouges du Nether', color: '#450709' },
  nether_brick_fence: { name: 'Barrière en briques du Nether', color: '#3a1b20' },
  warped_wart_block: { name: 'Bloc de verrues biscornues', color: '#167778' },
  shroomlight: { name: 'Champilampe', color: '#f0924a' },
  weeping_vines: { name: 'Lianes pleureuses', color: '#8a1a14' },
  weeping_vines_plant: { name: 'Plante de lianes pleureuses', color: '#8a1a14' },
  twisting_vines: { name: 'Lianes tortueuses', color: '#148a7c' },
  twisting_vines_plant: { name: 'Plante de lianes tortueuses', color: '#148a7c' },
  end_stone_bricks: { name: 'Pierre taillée de l’End', color: '#dae0a2' },
  end_rod: { name: 'Barre de l’End', color: '#e9e2d6' },
  purpur_pillar: { name: 'Pilier de purpur', color: '#ac80ac' },
  chorus_flower: { name: 'Fleur de chorus', color: '#977a97' },
  prismarine_bricks: { name: 'Briques de prismarine', color: '#63ab9e' },
  dark_prismarine: { name: 'Prismarine sombre', color: '#335b4b' },
  sponge: { name: 'Éponge', color: '#c4c04b' },
  wet_sponge: { name: 'Éponge mouillée', color: '#abb546' },
  smooth_quartz: { name: 'Bloc de quartz lisse', color: '#ece6df' },
  quartz_bricks: { name: 'Briques de quartz', color: '#ebe5de' },
  quartz_pillar: { name: 'Pilier de quartz', color: '#ebe6e0' },
  bone_block: { name: 'Bloc d’os', color: '#d2ceb3' },
  honey_block: { name: 'Bloc de miel', color: '#fbba34' },
  honeycomb_block: { name: 'Bloc de rayon de miel', color: '#e5941e' },
  redstone_torch: { name: 'Torche de redstone', color: '#d8402a' },
  redstone_wall_torch: { name: 'Torche de redstone murale', color: '#d8402a' },
  lantern: { name: 'Lanterne', color: '#6a5b54' },
  soul_lantern: { name: 'Lanterne des âmes', color: '#486372' },
  campfire: { name: 'Feu de camp', color: '#8a6a45' },
  trapped_chest: { name: 'Coffre piégé', color: '#a2752c' },
  ender_chest: { name: 'Coffre de l’Ender', color: '#2c3e40' },
  barrel: { name: 'Tonneau', color: '#86643a' },
  shulker_box: { name: 'Boîte de Shulker', color: '#8b618b' },
  smoker: { name: 'Fumoir', color: '#555351' },
  blast_furnace: { name: 'Haut fourneau', color: '#505051' },
  hopper: { name: 'Entonnoir', color: '#4b4a4b' },
  dispenser: { name: 'Distributeur', color: '#7a7a7a' },
  dropper: { name: 'Dropper', color: '#7a7a7a' },
  observer: { name: 'Observateur', color: '#616161' },
  piston: { name: 'Piston', color: '#997f55' },
  sticky_piston: { name: 'Piston collant', color: '#7f9a5c' },
  repeater: { name: 'Répéteur de redstone', color: '#a09d9c' },
  comparator: { name: 'Comparateur de redstone', color: '#a6a2a0' },
  lever: { name: 'Levier', color: '#6f675a' },
  redstone_lamp: { name: 'Lampe à redstone', color: '#5f361e' },
  note_block: { name: 'Bloc musical', color: '#593b29' },
  anvil: { name: 'Enclume', color: '#484848' },
  enchanting_table: { name: 'Table d’enchantement', color: '#814b55' },
  brewing_stand: { name: 'Alambic', color: '#7a6551' },
  flower_pot: { name: 'Pot de fleurs', color: '#7c4536' },
  iron_bars: { name: 'Barreaux de fer', color: '#898b88' },
  iron_door: { name: 'Porte en fer', color: '#c2c1c1' },
  iron_trapdoor: { name: 'Trappe en fer', color: '#cac9c9' },
  detector_rail: { name: 'Rails détecteurs', color: '#7b685a' },
  activator_rail: { name: 'Rails déclencheurs', color: '#73574a' },
  tinted_glass: { name: 'Verre teinté', color: '#2c262e' },
  beehive: { name: 'Ruche', color: '#9e804e' },
  bee_nest: { name: 'Nid d’abeilles', color: '#c5974c' },
  dried_kelp_block: { name: 'Bloc d’algues séchées', color: '#323b27' },
  mushroom_stem: { name: 'Tige de champignon', color: '#cbc4b9' },
  red_mushroom_block: { name: 'Bloc de champignon rouge', color: '#c82e2d' },
  brown_mushroom_block: { name: 'Bloc de champignon brun', color: '#956f51' },
  red_mushroom: { name: 'Champignon rouge', color: '#c82e2d' },
  brown_mushroom: { name: 'Champignon brun', color: '#956f51' },
  mangrove_roots: { name: 'Racines de palétuvier', color: '#4a3b26' },
  muddy_mangrove_roots: { name: 'Racines de palétuvier boueuses', color: '#443a30' },
  azalea: { name: 'Azalée', color: '#667c30' },
  azalea_leaves: { name: 'Feuilles d’azalée', color: '#5a722c' },
  flowering_azalea_leaves: { name: 'Feuilles d’azalée fleurie', color: '#646f3d' },
  moss_carpet: { name: 'Tapis de mousse', color: '#596d2d' },
  leaf_litter: { name: 'Tas de feuilles', color: '#8a5f36' },
  bush: { name: 'Buisson', color: '#6a9f41' },
  large_fern: { name: 'Grande fougère', color: '#5b8a3a' },
  dandelion: { name: 'Pissenlit', color: '#f3d02c' },
  poppy: { name: 'Coquelicot', color: '#c8302a' },
  lily_pad: { name: 'Nénuphar', color: '#207f2f' },
  tall_seagrass: { name: 'Hautes herbes aquatiques', color: '#33761a' },
  glow_lichen: { name: 'Lichen lumineux', color: '#708378' },
  cave_vines: { name: 'Lianes des cavernes', color: '#5a6d29' },
  cave_vines_plant: { name: 'Plante de lianes des cavernes', color: '#5a6d29' },
  hanging_roots: { name: 'Racines suspendues', color: '#a1735c' },
  big_dripleaf: { name: 'Grande foliogoutte', color: '#6f8e34' },
  carved_pumpkin: { name: 'Citrouille sculptée', color: '#c67618' },
  jack_o_lantern: { name: 'Citrouille-lanterne', color: '#d69534' },
  melon_stem: { name: 'Tige de pastèque', color: '#8a9a3a' },
  pumpkin_stem: { name: 'Tige de citrouille', color: '#8a9a3a' },
};

interface Wood {
  /** A noun, as in "Bûche de chêne"; for the wood of the Nether, an adjective. */
  name: string;
  isAdjective?: boolean;
  isInvariable?: boolean;
  color: string;
}

const WOODS: Record<string, Wood> = {
  oak: { name: 'chêne', color: '#a2834f' },
  spruce: { name: 'sapin', color: '#73552f' },
  birch: { name: 'bouleau', color: '#c1b079' },
  jungle: { name: 'acajou', color: '#a07351' },
  acacia: { name: 'acacia', color: '#a85a32' },
  dark_oak: { name: 'chêne noir', color: '#432b14' },
  mangrove: { name: 'palétuvier', color: '#763631' },
  cherry: { name: 'cerisier', color: '#e3b3ad' },
  pale_oak: { name: 'chêne pâle', color: '#dcd2cd' },
  bamboo: { name: 'bambou', color: '#c2ad51' },
  crimson: {
    name: 'carmin',
    isAdjective: true,
    isInvariable: true,
    color: '#663047',
  },
  warped: { name: 'biscornu', isAdjective: true, color: '#2b6964' },
};

interface WoodPart {
  name: string;
  /** Before the name of the wood. */
  link: 'de' | 'en';
  /** What the name adds to its adjectives: "Planches biscornues". */
  ending: '' | 'e' | 'es';
}

const WOOD_PARTS: Record<string, WoodPart> = {
  log: { name: 'Bûche', link: 'de', ending: 'e' },
  wood: { name: 'Bois', link: 'de', ending: '' },
  block: { name: 'Bloc', link: 'de', ending: '' },
  stem: { name: 'Tige', link: 'de', ending: 'e' },
  hyphae: { name: 'Hyphes', link: 'de', ending: 'es' },
  planks: { name: 'Planches', link: 'de', ending: 'es' },
  leaves: { name: 'Feuilles', link: 'de', ending: 'es' },
  sapling: { name: 'Pousse', link: 'de', ending: 'e' },
  stairs: { name: 'Escalier', link: 'en', ending: '' },
  slab: { name: 'Dalle', link: 'en', ending: 'e' },
  fence: { name: 'Barrière', link: 'en', ending: 'e' },
  fence_gate: { name: 'Portillon', link: 'en', ending: '' },
  door: { name: 'Porte', link: 'en', ending: 'e' },
  trapdoor: { name: 'Trappe', link: 'en', ending: 'e' },
  button: { name: 'Bouton', link: 'en', ending: '' },
  pressure_plate: { name: 'Plaque de pression', link: 'en', ending: 'e' },
  sign: { name: 'Pancarte', link: 'en', ending: 'e' },
  wall_sign: { name: 'Pancarte murale', link: 'en', ending: 'e' },
  hanging_sign: { name: 'Pancarte suspendue', link: 'en', ending: 'e' },
};

/** The shapes cut in a stone, before the name of the stone. */
const STONE_SHAPES: Record<string, string> = {
  stairs: 'Escalier en',
  slab: 'Dalle de',
  wall: 'Muret de',
};

interface Dye {
  masculine: string;
  feminine: string;
  color: string;
}

const DYES: Record<string, Dye> = {
  white: { masculine: 'blanc', feminine: 'blanche', color: '#e9ecec' },
  light_gray: { masculine: 'gris clair', feminine: 'gris clair', color: '#8e8e86' },
  gray: { masculine: 'gris', feminine: 'grise', color: '#3e4447' },
  black: { masculine: 'noir', feminine: 'noire', color: '#1d1d21' },
  brown: { masculine: 'marron', feminine: 'marron', color: '#724728' },
  red: { masculine: 'rouge', feminine: 'rouge', color: '#a12722' },
  orange: { masculine: 'orange', feminine: 'orange', color: '#f07613' },
  yellow: { masculine: 'jaune', feminine: 'jaune', color: '#f8c627' },
  lime: { masculine: 'vert clair', feminine: 'vert clair', color: '#70b919' },
  green: { masculine: 'vert', feminine: 'verte', color: '#546d1b' },
  cyan: { masculine: 'cyan', feminine: 'cyan', color: '#158991' },
  light_blue: { masculine: 'bleu clair', feminine: 'bleu clair', color: '#3aafd9' },
  blue: { masculine: 'bleu', feminine: 'bleue', color: '#35399d' },
  purple: { masculine: 'violet', feminine: 'violette', color: '#792aac' },
  magenta: { masculine: 'magenta', feminine: 'magenta', color: '#bd44b3' },
  pink: { masculine: 'rose', feminine: 'rose', color: '#ed8dac' },
};

const DYED_BLOCKS: Record<
  string,
  { name: string; feminine?: boolean; ending?: string }
> = {
  wool: { name: 'Laine', feminine: true },
  terracotta: { name: 'Terre cuite', feminine: true },
  concrete: { name: 'Béton' },
  concrete_powder: { name: 'Béton', ending: ' en poudre' },
  stained_glass: { name: 'Verre' },
  stained_glass_pane: { name: 'Vitre', feminine: true },
  carpet: { name: 'Tapis' },
  bed: { name: 'Lit' },
  shulker_box: { name: 'Boîte de Shulker', feminine: true },
  glazed_terracotta: { name: 'Terre cuite émaillée', feminine: true },
};

/** The means of travel, in the words of the game's own statistics. */
const TRAVELS: Record<string, { name: string; icon: string }> = {
  walk: { name: 'À pied', icon: 'directions_walk' },
  sprint: { name: 'En courant', icon: 'directions_run' },
  crouch: { name: 'Accroupi', icon: 'airline_seat_recline_normal' },
  swim: { name: 'À la nage', icon: 'pool' },
  walk_under_water: { name: 'Au fond de l’eau', icon: 'water' },
  walk_on_water: { name: 'Dans l’eau', icon: 'waves' },
  fall: { name: 'En chute libre', icon: 'south' },
  climb: { name: 'En grimpant', icon: 'stairs' },
  fly: { name: 'En volant', icon: 'air' },
  aviate: { name: 'En élytres', icon: 'paragliding' },
  minecart: { name: 'En wagonnet', icon: 'tram' },
  boat: { name: 'En bateau', icon: 'rowing' },
  horse: { name: 'À cheval', icon: 'pets' },
  pig: { name: 'À dos de cochon', icon: 'savings' },
  strider: { name: 'À dos d’arpenteur', icon: 'local_fire_department' },
  happy_ghast: { name: 'À dos de ghast heureux', icon: 'cloud' },
  nautilus: { name: 'À dos de nautile', icon: 'scuba_diving' },
};

/** The look of a block, from its identifier ("minecraft:stone"). */
export function describeBlock(identifier: string): BlockLook {
  const id = withoutNamespace(identifier);
  return (
    BLOCKS[id] ??
    describeDeepOre(id) ??
    describeWood(id) ??
    describeStoneShape(id) ??
    describeDyed(id) ?? { name: readableName(id), color: UNKNOWN_COLOR }
  );
}

/** A means of travel, from its statistic ("minecraft:walk_one_cm"). */
export function describeTravel(identifier: string): {
  name: string;
  icon: string;
} {
  const id = withoutNamespace(identifier).replace(/_one_cm$/, '');
  return TRAVELS[id] ?? { name: readableName(id), icon: 'moving' };
}

/** "LitopiaS9" is season 9; any other world keeps its own name. */
export function describeWorld(world: string): string {
  const season = /^litopia[ _-]?s(\d+)$/i.exec(world);
  return season ? `Saison ${season[1]}` : world;
}

function describeDeepOre(id: string): BlockLook | undefined {
  if (!id.startsWith('deepslate_') || !id.endsWith('_ore')) {
    return undefined;
  }
  const ore = BLOCKS[id.replace('deepslate_', '')];
  return ore && { name: `${ore.name} des abîmes`, color: ore.color };
}

function describeWood(id: string): BlockLook | undefined {
  const bare = id.replace(/^stripped_/, '');
  const [woodId, partId] = splitPrefix(bare, WOODS);
  const wood = WOODS[woodId];
  const part = WOOD_PARTS[partId];
  if (!wood || !part) {
    return undefined;
  }
  const isGreen = partId === 'leaves' && woodId !== 'cherry';
  const stripped = bare === id ? '' : describeStripping(wood, part);
  return {
    name: nameWoodPart(wood, part) + stripped,
    color: isGreen ? '#4f7f33' : wood.color,
  };
}

function nameWoodPart(wood: Wood, part: WoodPart): string {
  if (!wood.isAdjective) {
    return joinWords(`${part.name} ${part.link}`, wood.name);
  }
  const ending = wood.isInvariable ? '' : part.ending;
  return `${part.name} ${wood.name}${ending}`;
}

function describeStripping(wood: Wood, part: WoodPart): string {
  const stripped = wood.isAdjective ? 'dénudé' : 'écorcé';
  return ` ${stripped}${part.ending}`;
}

/** "cobblestone_stairs", from the name of the full block. */
function describeStoneShape(id: string): BlockLook | undefined {
  const [, stoneId, shapeId] = /^(.+)_(stairs|slab|wall)$/.exec(id) ?? [];
  const stone =
    BLOCKS[stoneId] ?? BLOCKS[`${stoneId}s`] ?? BLOCKS[`${stoneId}_block`];
  if (!stone) {
    return undefined;
  }
  const material = stone.name.replace(/^Bloc de /, '');
  const name = material.charAt(0).toLowerCase() + material.slice(1);
  return { name: joinWords(STONE_SHAPES[shapeId], name), color: stone.color };
}

/** "de" becomes "d’" before a vowel. */
function joinWords(start: string, end: string): string {
  return start.endsWith(' de') && /^[aeiouéê]/.test(end)
    ? `${start.slice(0, -1)}’${end}`
    : `${start} ${end}`;
}

function describeDyed(id: string): BlockLook | undefined {
  const [dyeId, blockId] = splitPrefix(id, DYES);
  const block = DYED_BLOCKS[blockId];
  if (!dyeId || !block) {
    return undefined;
  }
  const dye = DYES[dyeId];
  const shade = block.feminine ? dye.feminine : dye.masculine;
  return { name: `${block.name} ${shade}${block.ending ?? ''}`, color: dye.color };
}

/** Splits "dark_oak_log" into "dark_oak" and "log", with the prefixes known by the table. */
function splitPrefix(id: string, table: Record<string, unknown>): string[] {
  const prefix = Object.keys(table).find((key) => id.startsWith(key + '_'));
  return prefix ? [prefix, id.slice(prefix.length + 1)] : ['', id];
}

function withoutNamespace(identifier: string): string {
  return identifier.slice(identifier.indexOf(':') + 1);
}

/** Without a translation, the identifier itself: "waxed_copper_bulb" gives "Waxed copper bulb". */
function readableName(id: string): string {
  const words = id.replaceAll('_', ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}
