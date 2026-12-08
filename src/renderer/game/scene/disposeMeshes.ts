import * as THREE from 'three';

export function disposeMeshes(scene: THREE.Scene) {
  const resources = new Set<THREE.BufferGeometry | THREE.Material | THREE.Texture>();

  scene.traverse(object => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
      resources.add(object.geometry);
      resources.add(object.material);

      if (object.material instanceof THREE.MeshBasicMaterial && object.material.map) {
        resources.add(object.material.map);
      }
    }

    if (object instanceof THREE.InstancedMesh) {
      object.dispose();
    }
  });

  for (const resource of resources) {
    resource.dispose();
  }
}
