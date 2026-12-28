import { type Material, Mesh, type Object3D } from 'three';

/** What the boxes under this one hold on the graphics card. Their textures belong to whoever made them. */
export function disposeMeshes(root: Object3D) {
  root.traverse((object) => {
    if (object instanceof Mesh) {
      object.geometry.dispose();
      (object.material as Material).dispose();
    }
  });
}
