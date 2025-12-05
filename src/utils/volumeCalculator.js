export function calculateVolume(geometry) {
  try {
    if (!geometry) {
      return '0';
    }

    const positionAttribute = geometry.getAttribute('position');

    if (!positionAttribute || positionAttribute.count === 0) {
      return '0';
    }

    const positions = positionAttribute.array;

    if (!positions || positions.length === 0) {
      return '0';
    }

    let volume = 0;

    // Process triangles (3 vertices per triangle = 9 floats)
    for (let i = 0; i < positions.length; i += 9) {
      const v1 = {
        x: positions[i],
        y: positions[i + 1],
        z: positions[i + 2],
      };
      const v2 = {
        x: positions[i + 3],
        y: positions[i + 4],
        z: positions[i + 5],
      };
      const v3 = {
        x: positions[i + 6],
        y: positions[i + 7],
        z: positions[i + 8],
      };

      // Signed volume of tetrahedron
      const scalar = v1.x * (v2.y * v3.z - v2.z * v3.y) -
                     v1.y * (v2.x * v3.z - v2.z * v3.x) +
                     v1.z * (v2.x * v3.y - v2.y * v3.x);

      volume += scalar;
    }

    const volumeMM3 = Math.abs(volume / 6);
    const volumeCM3 = volumeMM3 / 1000;

    return isFinite(volumeCM3) ? volumeCM3.toFixed(2) : '0';
  } catch (err) {
    return '0';
  }
}
