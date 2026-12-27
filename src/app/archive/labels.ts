import {
  Dimension,
  EventKind,
  FicheType,
  GroupRelationType,
  GroupType,
  PlaceSeason,
  PlaceType,
  PlaceVersionState,
  PlayerLinkType,
  RouteKind,
} from '../apis/archive-api';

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

export const EVENT_KINDS: Record<EventKind, string> = {
  jalon: 'Jalon',
  chronique: 'Chronique',
  archive: 'Archive',
};

export const PLACE_TYPES: Record<PlaceType, Noun> = {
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

export const GROUP_TYPES: Record<GroupType, Noun> = {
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

/** The end of « une base … », « les 307 lieux … ». */
export const OF_WORLD: Record<PlaceSeason, string> = {
  kraftopia: 'de Kraftopia',
  s1: 'de la saison 1',
  s2: 'de la saison 2',
  pirate: 'de la saison Pirate',
  oubliee: 'de la saison Oubliée',
  noel: 'de la saison de Noël',
  litorona: 'de la saison LitoronaVirus',
  s4: 'de la saison 4',
  bettermc: 'de la saison Better MC',
  s5: 'de la saison 5',
  s6: 'de la saison 6',
  s7: 'de la saison 7',
  s8: 'de la saison 8',
  ultime: 'de l’Ultime Saison',
  'crea-2019-2021': 'du serveur créatif 2019-2021',
  'crea-2021-2023': 'du serveur créatif 2021-2023',
  'crea-2023-2026': 'du serveur créatif 2023-2026',
};

/** « de la saison 4 de Litopia ». Kraftopia came before Litopia. */
export function ofWorldOfLitopia(world: PlaceSeason): string {
  return world === 'kraftopia'
    ? OF_WORLD[world]
    : `${OF_WORLD[world]} de Litopia`;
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

/** The titles of the lists of linked groups. */
export const GROUP_RELATIONS: Record<GroupRelationType, string> = {
  allie: 'Alliés',
  rival: 'Rivaux',
  ennemi: 'Ennemis',
  filiale: 'Filiale de',
  scission: 'Scission de',
  successeur: 'Succède à',
  'membre-de': 'Membre de',
};
