import * as THREE from 'three';

/**
 * Converts geographic latitude/longitude into a 3D position on a sphere of
 * the given radius, in the Earth mesh's local (unrotated) space.
 *
 * This is the SINGLE authoritative lat/lon -> 3D conversion used everywhere
 * in the app (country pins AND camera-facing rotation), so the point a pin
 * is drawn at and the point the camera centers on can never disagree.
 */
export function latLongToVector3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180); // colatitude: 0 at north pole
  const theta = (lon + 180) * (Math.PI / 180); // azimuth: 0..2π

  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);

  return new THREE.Vector3(x, y, z);
}

/**
 * Computes the quaternion that rotates the Earth GROUP so that the given
 * lat/lon point ends up facing world +Z (i.e. directly toward the camera,
 * which sits on the positive Z axis looking back at the origin), while
 * keeping the polar axis as close to world "up" as geometrically possible.
 *
 * This replaces the old, incorrect approach of assigning raw lat/lon
 * degrees directly to group.rotation.x/y (which is not a valid coordinate
 * transform and does not actually center the target point).
 *
 * Method: build an orthonormal (right, up, forward) basis in the sphere's
 * LOCAL space -- "forward" being the direction to the target point -- then
 * find the rotation that maps that local basis onto the world basis
 * (X, Y, Z). This is the same construction used by camera look-at matrices.
 */
export function computeFacingQuaternion(lat: number, lon: number): THREE.Quaternion {
  const forward = latLongToVector3(lat, lon, 1).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);

  let right: THREE.Vector3;
  if (Math.abs(forward.dot(worldUp)) > 0.999) {
    // Target point is at/near a pole -- fall back to a stable arbitrary right axis.
    right = new THREE.Vector3(1, 0, 0);
  } else {
    right = new THREE.Vector3().crossVectors(worldUp, forward).normalize();
  }
  const up = new THREE.Vector3().crossVectors(forward, right).normalize();

  // Matrix mapping local (right, up, forward) -> world (X, Y, Z).
  const basis = new THREE.Matrix4().makeBasis(right, up, forward);
  const inverseBasis = basis.clone().transpose(); // orthonormal: transpose === inverse
  return new THREE.Quaternion().setFromRotationMatrix(inverseBasis);
}
