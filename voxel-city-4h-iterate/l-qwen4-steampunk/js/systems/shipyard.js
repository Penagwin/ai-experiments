import * as THREE from 'three';

/**
 * Shipyard build progress: canvas envelope sections plate themselves over the
 * static half-built airship frame on the Irongull slipway, one section every
 * ~20 s of sim time, so the yard visibly advances while the session runs.
 * Purely additive runtime geometry (Groups of boxes); never touches voxels.
 */
export function createShipyard(sim) {
  const root = new THREE.Group();
  sim.engine.scene.add(root);

  const isl = sim.city.islands.find((i) => i.name === 'Irongull Yard');
  const keelY = (isl ? isl.topY : 8) + 3;
  const Z = -63;

  const matCanvas = new THREE.MeshLambertMaterial({ color: 0xcfc0a0 });
  const matStripe = new THREE.MeshLambertMaterial({ color: 0x8a3d2f });

  const segs = [];
  let i = 0;
  for (let x = 98; x <= 106; x += 2, i++) {
    const rr = 3.4 - Math.abs(i - 2) * 0.7;
    const g = new THREE.Group();
    for (let a = 0; a <= 8; a++) {
      const ang = (a / 8) * Math.PI;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.85, 0.85),
        (i === 2 ? matStripe : matCanvas));
      m.position.set(x, keelY + 1 + Math.sin(ang) * rr, Z + Math.cos(ang) * rr);
      m.castShadow = true;
      g.add(m);
    }
    g.visible = false;
    root.add(g);
    segs.push(g);
  }

  let next = 20;
  let done = 0;
  function update(dt) {
    if (done < segs.length) {
      next -= dt;
      if (next <= 0) {
        segs[done].visible = true;
        segs[done].scale.setScalar(0.55);
        done++;
        next = 20;
        sim.emit(`Shipyard plated envelope section ${done}/${segs.length} at Irongull`);
        if (done === segs.length) {
          sim.emit('Irongull slipway: envelope plating complete, hull ready for launch frame');
        }
      }
    }
    for (const g of segs) {
      if (g.scale.x < 1) g.scale.setScalar(Math.min(1, g.scale.x + dt * 0.9));
    }
  }

  return { name: 'shipyard', update, segs };
}