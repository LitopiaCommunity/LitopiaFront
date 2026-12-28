import { playerBodyFile, playerFaceFile, playerHeadFile } from './archive-file';

describe('les images d’un joueur', () => {
  const DASHED = '0d3c0aa5-cdef-42fc-8f1a-64cdd692ac7c';
  const FOLDER = 'skins/0d3c0aa5cdef42fc8f1a64cdd692ac7c';

  it('viennent de l’archive, à l’adresse de son compte', () => {
    expect(playerFaceFile(DASHED)).toBe(`${FOLDER}/face.png?size=64`);
    expect(playerFaceFile(DASHED, 128)).toBe(`${FOLDER}/face.png?size=128`);
    expect(playerHeadFile(DASHED)).toBe(`${FOLDER}/head.png?size=128`);
    expect(playerBodyFile(DASHED)).toBe(`${FOLDER}/body-3d.png?size=512`);
  });
});
