import { PerspectiveCamera, Vector3 } from "three";
import type { Kijk } from "./kijk";

/** Camera waarvan het beeldvlak precies op de voorkant van de tafel begint, als een raam waar je doorheen kijkt. Ruimte: x naar rechts, y omhoog, z naar de speler. */
export function maakCamera({ x0, x1, voor, ratio, schuin, ver }: Kijk): PerspectiveCamera {
  const a = (schuin * Math.PI) / 180, breed = x1 - x0, hoog = breed * ratio;
  const rechts = new Vector3(1, 0, 0), op = new Vector3(0, Math.sin(a), -Math.cos(a)), uit = new Vector3().crossVectors(rechts, op);
  const oog = new Vector3(x0, 0, voor).addScaledVector(rechts, breed / 2).addScaledVector(op, hoog / 2).addScaledVector(uit, ver);
  const cam = new PerspectiveCamera(), near = ver * 0.4, far = ver * 2.2, k = near / ver;
  cam.matrixAutoUpdate = false;
  cam.matrix.makeBasis(rechts, op, uit).setPosition(oog);
  cam.matrixWorld.copy(cam.matrix);
  cam.matrixWorldInverse.copy(cam.matrix).invert();
  cam.matrix.decompose(cam.position, cam.quaternion, cam.scale);
  cam.near = near;
  cam.far = far;
  cam.projectionMatrix.makePerspective((-breed / 2) * k, (breed / 2) * k, (hoog / 2) * k, (-hoog / 2) * k, near, far);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  return cam;
}
