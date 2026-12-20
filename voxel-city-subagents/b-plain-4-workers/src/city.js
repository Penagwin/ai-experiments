// AURELIA — City module.
// Builds the four floating islands, the Aether Spire, inner/outer central
// towers, three low-rise satellite districts, water basins, and ground props.
// Placement is deterministic and validated against src/core/layout.js.

import * as THREE from 'three';
import { createCityPlan, validateCityPlan } from './city/plan.js';
import { buildCityGeometry } from './city/geometry.js';

export function createCity(scene, options = {}) {
  const group = new THREE.Group();
  group.name = 'city';

  const plan = createCityPlan();
  const placementViolations = validateCityPlan(plan);
  const built = buildCityGeometry(plan);
  const reservedViolations = [...placementViolations, ...built.violations];

  group.add(built.root);
  scene.add(group);

  const stats = {
    ...built.stats,
    reservedViolationCount: reservedViolations.length,
  };

  return {
    group,
    update(dt = 0, elapsed) {
      built.update(dt, elapsed);
    },
    stats,
    reservedViolations,
    getState() {
      return {
        buildings: built.stats.buildings,
        windows: built.stats.windows,
        spireTopY: built.stats.spireTopY,
        reservedViolations: reservedViolations.slice(),
        ...built.state,
      };
    },
  };
}
