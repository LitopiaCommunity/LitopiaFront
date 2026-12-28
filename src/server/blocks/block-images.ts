import type { Request, RequestHandler, Response } from 'express';
import { drawBlock } from './block-drawing';
import { describeModel } from './block-models';
import { BlockTextures, TextureSet } from './block-textures';

const FILE = /^([a-z0-9_]{1,64})\.svg$/;
/** The blocks only change with the version of Minecraft. */
const WEEK_CACHE = 'public, max-age=604800';
const MINUTE_CACHE = 'public, max-age=60';

/** Answers /blocs/<identifier>.svg with the image of the block. */
export function blockImages(blueMapUrl: string): RequestHandler {
  const textures = new BlockTextures(blueMapUrl.replace(/\/+$/, ''));
  return async (request: Request, response: Response) => {
    const id = FILE.exec(request.params['file'])?.[1];
    if (!id) {
      sendFailure(response, 404);
      return;
    }
    const known = await textures.get();
    if (!known) {
      sendFailure(response, 503);
      return;
    }
    const image = draw(id, known);
    if (!image) {
      sendFailure(response, 404);
      return;
    }
    response.set('Cache-Control', WEEK_CACHE);
    response.type('image/svg+xml').send(image);
  };
}

/** Undefined for a block that is unknown, or whose texture cannot be read. */
function draw(id: string, textures: TextureSet): string | undefined {
  try {
    const model = describeModel(id, textures);
    return model && drawBlock(model, (texture) => textures.read(texture));
  } catch (error) {
    console.error(`Block ${id} cannot be drawn:`, error);
    return undefined;
  }
}

function sendFailure(response: Response, status: number) {
  response.set('Cache-Control', MINUTE_CACHE);
  response.sendStatus(status);
}
