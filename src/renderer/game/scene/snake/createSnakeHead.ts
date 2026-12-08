import * as THREE from 'three';

export function createSnakeHead() {
  const outline = new THREE.Shape()
    .moveTo(0, 0.53).lineTo(-0.455, 0.015).lineTo(-0.275, -0.31)
    .lineTo(0, -0.17).lineTo(0.275, -0.31).lineTo(0.455, 0.015).closePath();
  const head = new THREE.Group();

  function layer(bottom: number, top: number, bottomScale: number, topScale: number, color: THREE.Color) {
    const geometry = new THREE.ExtrudeGeometry(outline, { depth: top - bottom, bevelEnabled: false });
    const positions = geometry.getAttribute('position');
    const normals = geometry.getAttribute('normal');
    const colors = new Float32Array(positions.count * 3);
    const shade = new THREE.Color();

    for (let i = 0; i < positions.count; i++) {
      const cap = normals.getZ(i);
      const scale = positions.getZ(i) === 0 ? topScale : bottomScale;
      positions.setX(i, positions.getX(i) * scale);
      positions.setY(i, positions.getY(i) * scale);
      const light = cap < -0.5 ? 0.74 : 1.03 + 0.19 * normals.getX(i);
      shade.copy(color).multiplyScalar(light).toArray(colors, i * 3);
    }

    geometry.rotateX(Math.PI / 2);
    geometry.translate(0, top, 0);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    head.add(new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true })));
  }

  layer(-0.072, -0.018, 0.99, 1, new THREE.Color(0xfff4ef));
  const rim = outline.getPoints().slice(0, -1);
  const rings = [
    { scale: 0.96, height: -0.018, color: 0xa6100b },
    { scale: 0.94, height: 0.081, color: 0xc01810 },
    { scale: 0.78, height: 0.170, color: 0xe41e13 },
    { scale: 0.49, height: 0.223, color: 0xf02a1c },
  ];
  const points: THREE.Vector3[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  for (const [ringIndex, { scale, height, color }] of rings.entries()) {
    const shade = new THREE.Color(color);
    for (const [i, point] of rim.entries()) {
      points.push(new THREE.Vector3(point.x * scale, height, point.y * scale));
      colors.push(shade.r, shade.g, shade.b);

      if (ringIndex > 0) {
        const a = (ringIndex - 1) * rim.length + i;
        const b = (ringIndex - 1) * rim.length + (i + 1) % rim.length;
        const c = a + rim.length;
        const d = b + rim.length;
        indices.push(a, c, b, b, c, d);
      }
    }
  }

  const crown = points.length;
  points.push(new THREE.Vector3(0, 0.248, 0));
  const crownColor = new THREE.Color(0xf83223);
  colors.push(crownColor.r, crownColor.g, crownColor.b);
  for (let i = 0; i < rim.length; i++) {
    const lastRing = crown - rim.length;
    indices.push(lastRing + i, crown, lastRing + (i + 1) % rim.length);
  }

  const dome = new THREE.BufferGeometry().setFromPoints(points);
  dome.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  dome.setIndex(indices);
  head.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true })));

  const capOutline = rim.map(point => new THREE.Vector3(point.x * 0.943, 0.081, point.y * 0.943));
  const trim = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(capOutline),
    new THREE.LineBasicMaterial({ color: 0xffe6dc }),
  );
  head.add(trim);

  return head;
}
