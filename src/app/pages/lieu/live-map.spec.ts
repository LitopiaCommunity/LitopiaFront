import { Place } from '../../apis/archive-api';
import { liveMapUrl } from './live-map';

const BLUEMAP = 'https://bluemap.example/';

const urlOf = (season: Place['season'], coord: Place['coord']) =>
  liveMapUrl({ season, coord }, BLUEMAP);

describe('le lien vers la carte 3D', () => {
  it('vise un lieu du monde ouvert aujourd’hui, dans sa dimension', () => {
    expect(
      urlOf('ultime', { x: 12, y: 80, z: -340, dimension: 'overworld' }),
    ).toBe(
      'https://bluemap.example/#litopias9:12:80:-340:200:0:0.9:0:0:perspective',
    );
    expect(
      urlOf('ultime', { x: 1, y: 2, z: 3, dimension: 'nether' }),
    ).toContain('#litopias9_the_nether:1:2:3:');
  });

  it('garde une hauteur plausible quand elle est inconnue', () => {
    expect(
      urlOf('ultime', { x: 1, y: null, z: 3, dimension: 'overworld' }),
    ).toContain(':1:70:3:');
  });

  it('n’existe ni sans coordonnées, ni pour un ancien monde, ni pour une dimension sans carte', () => {
    expect(urlOf('ultime', null)).toBeNull();
    expect(
      urlOf('s4', { x: 1, y: 2, z: 3, dimension: 'overworld' }),
    ).toBeNull();
    expect(
      urlOf('ultime', { x: 1, y: 2, z: 3, dimension: 'aether' }),
    ).toBeNull();
  });
});
