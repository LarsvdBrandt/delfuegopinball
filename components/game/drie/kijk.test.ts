import { Matrix4, Vector3 } from "three";
import { expect, test } from "vitest";
import { maakCamera } from "./camera";
import { projectie } from "./kijk";
import { KIJK } from "./stand";

test.each(Object.entries(KIJK))("%s: de knoppen op het plaatje staan op dezelfde plek als in 3D", (_, kijk) => {
  const cam = maakCamera(kijk), m = new Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse), plek = projectie(kijk);
  for (const [x, y, z] of [[0, 0, 0], [200, 400, 30], [450, 1030, 0], [300, 700, 90]]) {
    const v = new Vector3(x, z, y).applyMatrix4(m), p = plek(x, y, z);
    expect(p.x).toBeCloseTo(v.x / 2 + 0.5, 5);
    expect(p.y).toBeCloseTo(0.5 - v.y / 2, 5);
  }
});
