import * as THREE from 'three';

/**
 * CityProps: animated static-world details — clock hands, windmill blades,
 * chimney smoke, street vents, waterfall mist, welding sparks.
 */
export class CityProps {
  constructor(sim) {
    this.sim = sim;
    this.name = 'props';
    this.smokeAcc = new Map();
    this.sparkTimer = 2;
    this.sparkBurst = 0;
    this.sparkPos = new THREE.Vector3();

    const handMat = new THREE.MeshLambertMaterial({ color: 0x2a2620 });
    this.clockHands = [];
    for (const clk of sim.city.anchors.clocks) {
      for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        const g = new THREE.Group();
        const normal = new THREE.Vector3(nx, 0, nz);
        g.position.copy(clk.pos).addScaledVector(normal, 3.7);
        g.lookAt(g.position.clone().add(normal));
        const hourGeo = new THREE.BoxGeometry(0.22, clk.r * 0.55, 0.08);
        hourGeo.translate(0, clk.r * 0.27, 0);
        const minGeo = new THREE.BoxGeometry(0.14, clk.r * 0.85, 0.08);
        minGeo.translate(0, clk.r * 0.42, 0);
        const hour = new THREE.Mesh(hourGeo, handMat);
        const minute = new THREE.Mesh(minGeo, handMat);
        hour.position.z = 0.06; minute.position.z = 0.12;
        g.add(hour, minute);
        sim.engine.scene.add(g);
        this.clockHands.push({ hour, minute });
      }
    }

    // windmill blades: outer group orients the rotor plane, inner group spins
    this.windmills = [];
    const bladeMat = new THREE.MeshLambertMaterial({ color: 0x5a4632 });
    const sailMat = new THREE.MeshLambertMaterial({ color: 0xd8cdb4, side: THREE.DoubleSide });
    for (const wm of sim.city.anchors.windmills) {
      const orient = new THREE.Group();
      orient.position.copy(wm.pos);
      if (wm.axis === 'x') orient.rotation.y = Math.PI / 2;
      const g = new THREE.Group(); // spins around its local Z (blade plane XY)
      for (let i = 0; i < 4; i++) {
        const arm = new THREE.Group();
        arm.rotation.z = i * Math.PI / 2;
        const spar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.6, 0.22), bladeMat);
        spar.position.y = 2.8;
        spar.castShadow = true;
        const sail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.4, 1.0), sailMat);
        sail.position.set(0.35, 3.1, 0);
        arm.add(spar, sail);
        g.add(arm);
      }
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.8, 8), bladeMat);
      hub.rotation.x = Math.PI / 2;
      g.add(hub);
      orient.add(g);
      sim.engine.scene.add(orient);
      this.windmills.push(g);
    }

    // shared spark flash light
    this.sparkLight = new THREE.PointLight(0xffa040, 0, 26, 1.6);
    sim.engine.scene.add(this.sparkLight);

    // semaphore arms (marshalling yard): raised while freight occupies the throat
    this.signals = (sim.city.anchors.signals || []).map((s) => s.pivot);
    this.sigAng = 0;

    // ---- warm night lights: plaza, station, yard ----
    this.nightLights = [];
    for (const [x, y, z, dist] of [[0.5, 10, 0.5, 60], [0, 9, 36, 45], [24, 8, -24, 50], [-84, 10, 26, 45]]) {
      const l = new THREE.PointLight(0xffc27a, 0, dist, 1.6);
      l.position.set(x, y, z);
      sim.engine.scene.add(l);
      this.nightLights.push(l);
    }

    // ---- clock-tower searchlights (night) ----
    this.searchlights = [];
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xa8c8e8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
      depthWrite: false, side: THREE.DoubleSide, fog: false,
    });
    for (let i = 0; i < 2; i++) {
      const pivot = new THREE.Group();
      pivot.position.set(0.5, 36.5, 0.5);
      const tilt = new THREE.Group();
      tilt.rotation.x = 0.32;
      const spot = new THREE.SpotLight(0xbfd8ff, 0, 320, 0.09, 0.6, 1.1);
      spot.position.set(0, 0, 0);
      const tgt = new THREE.Object3D();
      tgt.position.set(0, 0, 100);
      tilt.add(spot, tgt);
      spot.target = tgt;
      const coneGeo = new THREE.ConeGeometry(9, 110, 14, 1, true);
      coneGeo.rotateX(Math.PI / 2);
      coneGeo.translate(0, 0, 55);
      const cone = new THREE.Mesh(coneGeo, coneMat.clone());
      tilt.add(cone);
      pivot.add(tilt);
      pivot.rotation.y = i * Math.PI;
      sim.engine.scene.add(pivot);
      this.searchlights.push({ pivot, spot, cone, phase: i * Math.PI });
    }

    // ---- free-floating rock islets (bob gently) ----
    this.floatRocks = [];
    const rockMat = new THREE.MeshLambertMaterial({ color: 0x5a5148 });
    const grassMat = new THREE.MeshLambertMaterial({ color: 0x556540 });
    const spots = [
      [70, 34, -60, 3.2], [-90, 44, -40, 2.6], [40, 52, 110, 2.2],
      [-120, 30, 90, 3.6], [110, 40, 30, 2.0], [-30, 58, -120, 2.8],
    ];
    for (let i = 0; i < spots.length; i++) {
      const [x, y, z, r] = spots[i];
      const g = new THREE.Group();
      g.position.set(x, y, z);
      const top = new THREE.Mesh(new THREE.BoxGeometry(r * 2, 0.8, r * 2), grassMat);
      const mid = new THREE.Mesh(new THREE.BoxGeometry(r * 1.6, 1.2, r * 1.6), rockMat);
      mid.position.y = -1.0;
      const bot = new THREE.Mesh(new THREE.BoxGeometry(r * 0.9, 1.6, r * 0.9), rockMat);
      bot.position.y = -2.2;
      const tip = new THREE.Mesh(new THREE.BoxGeometry(r * 0.4, 1.2, r * 0.4), rockMat);
      tip.position.y = -3.4;
      top.castShadow = mid.castShadow = true;
      g.add(top, mid, bot, tip);
      if (i % 2 === 0) {
        const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 0.5), new THREE.MeshLambertMaterial({ color: 0x5f4229 }));
        trunk.position.set(r * 0.3, 1.2, r * 0.2);
        const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.4, 1.8), new THREE.MeshLambertMaterial({ color: 0x50703c }));
        leaf.position.set(r * 0.3, 2.4, r * 0.2);
        g.add(trunk, leaf);
      }
      sim.engine.scene.add(g);
      this.floatRocks.push({ g, base: y, phase: i * 1.3 });
    }

    // ---- lighthouse beam ----
    this.lighthouse = null;
    if (sim.city.anchors.lighthouse) {
      const pivot = new THREE.Group();
      pivot.position.copy(sim.city.anchors.lighthouse);
      const mat = new THREE.MeshBasicMaterial({
        color: 0xfff2c0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending,
        depthWrite: false, side: THREE.DoubleSide, fog: false,
      });
      for (const dir of [1, -1]) {
        const g = new THREE.ConeGeometry(5, 70, 12, 1, true);
        g.rotateX(Math.PI / 2);
        g.translate(0, 0, 35 * dir);
        if (dir < 0) g.rotateY(Math.PI);
        const m = new THREE.Mesh(g, mat.clone());
        pivot.add(m);
      }
      const lamp = new THREE.PointLight(0xfff2c0, 0, 40, 1.5);
      pivot.add(lamp);
      sim.engine.scene.add(pivot);
      this.lighthouse = { pivot, lamp };
    }

    // ---- pulsing aviation beacons on dock masts ----
    this.beacons = [];
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: 0.8, fog: false });
    for (let i = 0; i < sim.city.docks.length; i++) {
      const d = sim.city.docks[i];
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), beaconMat.clone());
      b.position.copy(d.hover).add(new THREE.Vector3(0, 3.5, 0));
      sim.engine.scene.add(b);
      this.beacons.push({ mesh: b, phase: i * 1.7 });
    }

    this._tmp = new THREE.Vector3();
    this.smokeColor = new THREE.Color(0.45, 0.44, 0.46);
    this.steamColor = new THREE.Color(0.88, 0.89, 0.92);
  }

  update(dt, t) {
    const sim = this.sim;

    // clock hands follow simulated time
    const hours = (sim.state.timeOfDay * 24) % 12;
    const minutes = (sim.state.timeOfDay * 24 * 60) % 60;
    const ha = (hours / 12) * Math.PI * 2;
    const ma = (minutes / 60) * Math.PI * 2;
    for (const h of this.clockHands) {
      h.hour.rotation.z = -ha;
      h.minute.rotation.z = -ma;
    }

    // windmills spin with the wind
    const windSpeed = sim.state.windSpeed ?? 2;
    for (const w of this.windmills) w.rotation.z += dt * (0.4 + windSpeed * 0.22);

    // glow voxels (windows, lamps, festoons, clock faces) dim in daylight so
    // they read as lights at night instead of always-on emissives
    const gm = sim.world?.matGlow;
    if (gm) {
      let k = 0.26 + 0.74 * (sim.state.nightFactor ?? 0);
      const wx = sim.state.weather;
      if (wx === 'storm') k *= 0.75;
      else if (wx === 'rain' || wx === 'cloudy') k *= 0.9;
      gm.color.setScalar(k);
    }

    // semaphore arms: danger (raised) when a train is in the yard throat
    if (this.signals.length) {
      const yc = 95 * 95 + 20 * 20; // yard centre (-95, 6, 20), squared radius 18
      let inYard = false;
      for (const tr of sim.trains || []) {
        if (tr.pos) {
          const dx = tr.pos.x + 95, dy = tr.pos.y - 6, dz = tr.pos.z - 20;
          if (dx * dx + dy * dy + dz * dz < yc) { inYard = true; break; }
        }
      }
      const target = inYard ? 0.78 : 0.0;
      this.sigAng += (target - this.sigAng) * Math.min(1, 3 * dt);
      for (const p of this.signals) p.rotation.z = this.sigAng;
    }

    // chimney smoke
    const ps = sim.particles;
    for (let i = 0; i < sim.city.anchors.chimneys.length; i++) {
      const c = sim.city.anchors.chimneys[i];
      let acc = this.smokeAcc.get(i) ?? Math.random() * 0.4;
      acc += dt;
      const interval = 0.34;
      while (acc > interval) {
        acc -= interval;
        ps.emit({
          pos: this._tmp.copy(c),
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.5, 1.1 + Math.random() * 0.8, (Math.random() - 0.5) * 0.5),
          life: 2.6 + Math.random() * 1.4,
          size: 0.8 + Math.random() * 0.5,
          sizeEnd: 3.6 + Math.random() * 1.6,
          color: this.smokeColor,
          alpha: 0.32,
          gravity: 0.35,
          drag: 0.35,
        });
      }
      this.smokeAcc.set(i, acc);
    }

    // street vents: periodic steam bursts
    if (Math.random() < dt * 0.5) {
      const v = sim.city.anchors.vents[(Math.random() * sim.city.anchors.vents.length) | 0];
      if (v) {
        for (let i = 0; i < 7; i++) {
          ps.emit({
            pos: this._tmp.copy(v),
            vel: new THREE.Vector3((Math.random() - 0.5) * 1.4, 1.6 + Math.random() * 1.6, (Math.random() - 0.5) * 1.4),
            life: 1.3 + Math.random() * 0.8,
            size: 0.6, sizeEnd: 2.6,
            color: this.steamColor, alpha: 0.4, gravity: 0.5, drag: 0.9,
          });
        }
      }
    }

    // waterfall mist
    for (const m of sim.city.anchors.mist) {
      if (Math.random() < dt * 6) {
        ps.emit({
          pos: this._tmp.set(m.x + (Math.random() - 0.5) * 5, m.y + Math.random() * 3, m.z + (Math.random() - 0.5) * 5),
          vel: new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.5 + Math.random() * 0.5, (Math.random() - 0.5) * 0.7),
          life: 3.5 + Math.random() * 2,
          size: 2.5, sizeEnd: 7,
          color: new THREE.Color(0.75, 0.82, 0.9), alpha: 0.10, gravity: 0.12, drag: 0.2,
        });
      }
    }

    // welding sparks at the shipyard
    this.sparkTimer -= dt;
    if (this.sparkTimer <= 0 && this.sparkBurst <= 0) {
      this.sparkBurst = 0.5 + Math.random() * 0.5;
      this.sparkPos.copy(sim.city.anchors.sparks[(Math.random() * sim.city.anchors.sparks.length) | 0]);
      this.sparkTimer = 2.5 + Math.random() * 4;
    }
    if (this.sparkBurst > 0) {
      this.sparkBurst -= dt;
      for (let i = 0; i < 3; i++) {
        ps.emit({
          pos: this._tmp.copy(this.sparkPos),
          vel: new THREE.Vector3((Math.random() - 0.5) * 7, Math.random() * 5, (Math.random() - 0.5) * 7),
          life: 0.35 + Math.random() * 0.4,
          size: 0.22, sizeEnd: 0.05,
          color: new THREE.Color(1.0, 0.62 + Math.random() * 0.3, 0.15), alpha: 1.0,
          gravity: -9, drag: 0.4,
        });
      }
      this.sparkLight.position.copy(this.sparkPos);
      this.sparkLight.intensity = 14 + Math.random() * 10;
    } else {
      this.sparkLight.intensity = Math.max(0, this.sparkLight.intensity - dt * 60);
    }

    // searchlights sweep at night
    const nf = sim.state.nightFactor ?? 0;
    for (const l of this.nightLights) l.intensity = nf * 150;
    for (const sl of this.searchlights) {
      sl.pivot.rotation.y = t * 0.22 + sl.phase;
      sl.spot.intensity = nf * 2600;
      sl.cone.material.opacity = nf * 0.045;
      sl.cone.visible = nf > 0.04;
    }

    // floating rocks bob
    for (const fr of this.floatRocks) {
      fr.g.position.y = fr.base + Math.sin(t * 0.35 + fr.phase) * 0.7;
      fr.g.rotation.y = Math.sin(t * 0.11 + fr.phase) * 0.15;
    }

    // lighthouse sweeps at night
    if (this.lighthouse) {
      this.lighthouse.pivot.rotation.y = t * 0.9;
      const lo = nf > 0.15 ? 0.05 + nf * 0.05 : 0;
      for (const m of this.lighthouse.pivot.children) {
        if (m.material && m.material.opacity !== undefined && m.isMesh) m.material.opacity = lo;
      }
      this.lighthouse.lamp.intensity = nf * 30;
    }

    // beacons blink
    for (const bc of this.beacons) {
      const pulse = Math.max(0, Math.sin(t * 2.4 + bc.phase));
      bc.mesh.material.opacity = 0.15 + pulse * 0.85;
      const s = 0.8 + pulse * 0.5;
      bc.mesh.scale.set(s, s, s);
    }
  }
}