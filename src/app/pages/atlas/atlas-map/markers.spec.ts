import { ATLASES } from '../../../../testing/archive/views';
import { pinMarker, routeMarkers, routeOfMarker } from './markers';

const [place] = ATLASES.rich.places;
const [route] = ATLASES.rich.routes;

describe('les repères de la carte', () => {
  it('écrivent un nom qui contient du HTML comme un texte', () => {
    const name = '<img src=x> & l\'autre "a"';
    const marker = pinMarker({
      place: { ...place, name },
      position: { x: 0, y: 64, z: 0 },
      importance: 1,
    });
    const host = document.createElement('div');
    host.innerHTML = 'html' in marker ? marker.html! : '';
    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('.atlas-name')!.textContent).toBe(
      '<img src=x>\n& l\'autre "a"',
    );
  });

  it('tracent un chemin et disent son nom, sans le confondre avec un lieu', () => {
    const markers = routeMarkers({ route, color: '#7fe3ff' }, true);
    const [line] = markers;
    expect(line).toMatchObject({
      color: { r: 127, g: 227, b: 255, a: 1 },
      width: 9,
    });
    expect(routeOfMarker(markers.at(-1)!.id)).toBe(route.id);
    expect(routeOfMarker(place.id)).toBeNull();
  });
});
