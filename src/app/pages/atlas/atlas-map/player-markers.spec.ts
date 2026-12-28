import type { ResolvedLivePlayerState } from '@litopiacommunity/bluemap-core';
import { playerMarker, playerOfMarker } from './player-markers';

describe('le repère d’un joueur en ligne', () => {
  it('se tient au-dessus de lui, et écrit son nom comme un texte', () => {
    const marker = playerMarker(
      {
        uuid: 'a-b',
        name: '<b>x</b>',
        position: { x: 1, y: 64, z: 2 },
      } as ResolvedLivePlayerState,
      '/face.png?size=64&x="',
    );
    expect(marker).toMatchObject({ position: { x: 1, y: 66, z: 2 } });
    expect(playerOfMarker(marker.id)).toBe('a-b');
    expect(playerOfMarker('s4-spawn')).toBeNull();
    const host = document.createElement('div');
    host.innerHTML = 'html' in marker ? marker.html! : '';
    expect(host.querySelector('b')).toBeNull();
    expect(host.querySelector('span')!.textContent).toBe('<b>x</b>');
    expect(host.querySelector('img')!.getAttribute('src')).toBe(
      '/face.png?size=64&x="',
    );
  });
});
