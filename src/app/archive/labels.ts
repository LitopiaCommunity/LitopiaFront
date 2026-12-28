import {
  Confidence,
  Dimension,
  FicheType,
  GroupRelationType,
  GroupType,
  PlaceSeason,
  PlaceType,
  PlaceVersionState,
  PlayerLinkType,
  RouteKind,
} from '../apis/archive-api';
import { quoted } from './french-text';

/** A kind of thing, as a title and inside a sentence. */
interface Noun {
  label: string;
  /** « une base » */
  withArticle: string;
  feminine: boolean;
}

function masculine(
  label: string,
  withArticle = `un ${label.toLowerCase()}`,
): Noun {
  return { label, withArticle, feminine: false };
}

function feminine(
  label: string,
  withArticle = `une ${label.toLowerCase()}`,
): Noun {
  return { label, withArticle, feminine: true };
}

export const FICHE_TYPES: Record<FicheType, string> = {
  season: 'Saison',
  event: 'Événement',
  place: 'Lieu',
  world: 'Serveur créatif',
  group: 'Groupe',
  player: 'Joueur',
};

/** The titles of lists that hold several types of fiches. */
export const FICHE_TYPES_PLURAL: Record<FicheType, string> = {
  season: 'Saisons',
  event: 'Événements',
  place: 'Lieux',
  world: 'Serveurs créatifs',
  group: 'Groupes',
  player: 'Joueurs',
};

const PLACE_TYPES: Record<PlaceType, Noun> = {
  base: feminine('Base'),
  ville: feminine('Ville'),
  village: masculine('Village'),
  shop: feminine('Boutique'),
  'quartier-commercant': masculine('Quartier commerçant'),
  monument: masculine('Monument'),
  ferme: feminine('Ferme'),
  infrastructure: feminine('Infrastructure'),
  spawn: masculine('Spawn'),
  'lieu-event': masculine('Lieu d’événement'),
  naturel: masculine('Lieu naturel'),
  autre: masculine('Lieu'),
};

const PLACE_TYPES_PLURAL: Record<PlaceType, string> = {
  base: 'Bases',
  ville: 'Villes',
  village: 'Villages',
  shop: 'Boutiques',
  'quartier-commercant': 'Quartiers commerçants',
  monument: 'Monuments',
  ferme: 'Fermes',
  infrastructure: 'Infrastructures',
  spawn: 'Spawns',
  'lieu-event': 'Lieux d’événement',
  naturel: 'Lieux naturels',
  autre: 'Autres',
};

const GROUP_TYPES: Record<GroupType, Noun> = {
  corporation: feminine('Corporation'),
  faction: feminine('Faction'),
  nation: feminine('Nation'),
  culte: masculine('Culte'),
  guilde: feminine('Guilde'),
  confrerie: feminine('Confrérie'),
  equipe: feminine('Équipe'),
  alliance: feminine('Alliance'),
  staff: feminine('Équipe du serveur'),
  rassemblement: masculine('Rassemblement'),
  autre: masculine('Groupe'),
};

/** A type added to the archive after the last generation of its client is « Lieu ». */
export function placeType(type: string | null): Noun {
  return PLACE_TYPES[type as PlaceType] ?? PLACE_TYPES.autre;
}

/** The title of a list of places. */
export function placeTypePlural(type: string | null): string {
  return PLACE_TYPES_PLURAL[type as PlaceType] ?? PLACE_TYPES_PLURAL.autre;
}

/** A type added to the archive after the last generation of its client is « Groupe ». */
export function groupType(type: string | null): Noun {
  return GROUP_TYPES[type as GroupType] ?? GROUP_TYPES.autre;
}

/** The seasons and the creative servers, inside a sentence. */
const WORLDS: Record<PlaceSeason, string> = {
  kraftopia: 'Kraftopia',
  s1: 'la saison 1',
  s2: 'la saison 2',
  pirate: 'la saison Pirate',
  oubliee: 'la saison Oubliée',
  noel: 'la saison de Noël',
  litorona: 'la saison LitoronaVirus',
  s4: 'la saison 4',
  bettermc: 'la saison Better MC',
  s5: 'la saison 5',
  s6: 'la saison 6',
  s7: 'la saison 7',
  s8: 'la saison 8',
  ultime: 'l’Ultime Saison',
  'crea-2019-2021': 'le serveur créatif 2019-2021',
  'crea-2021-2023': 'le serveur créatif 2021-2023',
  'crea-2023-2026': 'le serveur créatif 2023-2026',
};

/** « la saison 4 ». The name is only used for a season that this site does not know yet. */
export function theWorld(id: string, name: string): string {
  return WORLDS[id as PlaceSeason] ?? quoted(name);
}

/** « de la saison 4 », « du serveur créatif 2019-2021 » */
export function ofWorld(id: string, name: string): string {
  return `de ${theWorld(id, name)}`.replace(/^de le /, 'du ');
}

/** « de la saison 4 de Litopia ». Kraftopia came before Litopia. */
export function ofWorldOfLitopia(id: string, name: string): string {
  return id === 'kraftopia'
    ? ofWorld(id, name)
    : `${ofWorld(id, name)} de Litopia`;
}

export const DIMENSIONS: Record<Dimension, string> = {
  overworld: 'Overworld',
  nether: 'Nether',
  end: 'End',
  aether: 'Aether',
  creatif: 'Créatif',
};

export const IN_DIMENSION: Record<Dimension, string> = {
  overworld: 'dans l’Overworld',
  nether: 'dans le Nether',
  end: 'dans l’End',
  aether: 'dans l’Aether',
  creatif: 'en créatif',
};

/** The state of a construction, compared with its version in another world. */
export const PLACE_VERSION_STATES: Record<PlaceVersionState, string> = {
  identique: 'Identique',
  'survie-inachevee': 'La survie est restée inachevée',
  'creatif-inacheve': 'Le créatif est resté un essai',
  differente: 'Refaite autrement',
  'copie-survie': 'Recopiée de la survie',
};

export const ROUTE_KINDS: Record<RouteKind, string> = {
  chemin: 'Chemin',
  pave: 'Chemin pavé',
  bois: 'Chemin de bois',
  rail: 'Voie ferrée',
  glace: 'Route de glace',
  tunnel: 'Tunnel',
  autre: 'Autre voie',
};

/** The titles of the lists of linked players. */
export const PLAYER_LINKS: Record<PlayerLinkType, string> = {
  coequipier: 'Coéquipiers',
  ami: 'Amis',
  amour: 'Amours',
  famille: 'Famille',
  rival: 'Rivaux',
  ennemi: 'Ennemis',
};

/** What someone is for a player. */
export const PLAYER_TIES: Record<PlayerLinkType, string> = {
  coequipier: 'Coéquipier',
  ami: 'Ami',
  amour: 'Amour',
  famille: 'Famille',
  rival: 'Rival',
  ennemi: 'Ennemi',
};

/** How the archive doubts of a link between two players. Nothing for « sûr ». */
export const LINK_DOUBTS: Record<Exclude<Confidence, 'sûr'>, string> = {
  probable: 'Lien probable',
  approx: 'Lien incertain',
};

/**
 * The titles of the lists of linked groups. The archive often writes the same link on both fiches
 * (« filiale » on the company and on its branch): these words do not say which one came first.
 */
export const GROUP_RELATIONS: Record<GroupRelationType, string> = {
  allie: 'Alliés',
  rival: 'Rivaux',
  ennemi: 'Ennemis',
  filiale: 'Filiale',
  scission: 'Scission',
  successeur: 'Succession',
  'membre-de': 'Membre de',
};
