import { Outfit as OutfitFile } from '../../apis/archive-api';
import type { GuestColors } from '../animation/story';
import { SkinModel } from './body/skin-regions';
import {
  createContext,
  drawPlainSkin,
  guessModel,
  prepareSkin,
  SKIN_SIZE,
} from './body/skin-canvas';

/** Where the archive keeps what a character wears. */
export interface OutfitFiles {
  outfit: string;
  skin: string;
  cape: string;
}

export interface Outfit {
  skin: HTMLCanvasElement;
  model: SkinModel;
  cape: HTMLCanvasElement | null;
}

const PATIENCE = 12_000;
const CAPE_RATIO = 2;

/** Fails without a skin: he then keeps his picture. A missing cape only leaves him without one. */
export async function loadOutfit(files: OutfitFiles): Promise<Outfit> {
  const [skinPicture, told] = await Promise.all([
    loadPicture(files.skin),
    readOutfit(files.outfit),
  ]);
  const { naturalWidth: width, naturalHeight: height } = skinPicture;
  if (width !== SKIN_SIZE || ![SKIN_SIZE, SKIN_SIZE / 2].includes(height)) {
    throw new Error(`Not a skin: ${width} × ${height}.`);
  }
  const skin = prepareSkin(skinPicture);
  return {
    skin,
    model: told?.model ?? guessModel(skin),
    cape: told?.hasCape ? await loadCape(files.cape) : null,
  };
}

/** Until his skin is there, or when it is missing, a guest comes in plain colours. */
export function plainOutfit(colors: GuestColors): Outfit {
  return { skin: drawPlainSkin(colors), model: 'classic', cape: null };
}

/** Null: an archive from before the capes, or that does not answer. */
async function readOutfit(
  address: string,
): Promise<Pick<OutfitFile, 'model' | 'hasCape'> | null> {
  try {
    const response = await fetch(address, {
      signal: AbortSignal.timeout(PATIENCE),
    });
    if (!response.ok) {
      return null;
    }
    const { model, hasCape }: Partial<OutfitFile> = await response.json();
    return {
      model: model === 'slim' ? 'slim' : 'classic',
      hasCape: hasCape === true,
    };
  } catch {
    return null;
  }
}

async function loadCape(address: string): Promise<HTMLCanvasElement | null> {
  try {
    const picture = await loadPicture(address);
    const { naturalWidth: width, naturalHeight: height } = picture;
    if (width !== height * CAPE_RATIO) {
      return null;
    }
    const context = createContext(width, height);
    context.drawImage(picture, 0, 0);
    return context.canvas;
  } catch {
    return null;
  }
}

function loadPicture(address: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const picture = new Image();
    // In development, the archive is on another port: WebGL refuses its pictures without this
    picture.crossOrigin = 'anonymous';
    picture.referrerPolicy = 'no-referrer';
    picture.onload = () => resolve(picture);
    picture.onerror = () => reject(new Error(`No picture at ${address}`));
    picture.src = address;
  });
}
