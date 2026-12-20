// Palette, building themes and shared materials.
import * as THREE from 'three';

export const PAL = {
  // Masonry / plaster
  cream: 0xf1dcb8, creamLight: 0xf8ecd4, sand: 0xe2c18f, sandDark: 0xc79f74, tan: 0xd5ae82,
  terracotta: 0xcf6f52, rust: 0xa9533f, coral: 0xe18b6a, rose: 0xd9938e, plum: 0x6f4a70,
  // Painted metal / roofs
  teal: 0x2b7b7b, tealDeep: 0x1d5662, verdigris: 0x3b9a8d, mint: 0x93d0bb, turquoise: 0x54b3a8,
  navy: 0x27314e, slate: 0x3d4b69, indigo: 0x30345e, charcoal: 0x2f3344, ink: 0x1d2238,
  // Metals
  gold: 0xf2b55a, brightGold: 0xffcf76, brass: 0xd1964a, copper: 0xb86d43, bronze: 0x9a6b3e,
  // Glass
  glassDeep: 0x1f4660, glass: 0x2b6c86, glassLight: 0x4d99ae, glassPale: 0x7cc0c8,
  // Whites
  white: 0xf7efe0, pearl: 0xece5dc, snow: 0xfbf7ef,
  // Rails / trains
  railDeck: 0x25525f, railSteel: 0x39435a, railTie: 0x3a3540, railBrass: 0xe0ae5a,
  trainRed: 0xb43b3d, trainRedDark: 0x7c2733, trainTeal: 0x1d6f7c, trainTealDark: 0x154a5b,
  trainCream: 0xf3e3c2, trainDark: 0x252b3d, wheel: 0x20242f,
};

export const THEMES = [
  { id: 'sand-teal', wall: 0xd6a469, wall2: 0xb9864f, trim: 0x195962, accent: PAL.gold, roof: 0x237c78, base: 0xa57d58, awning: 0x237c78 },
  { id: 'cream-terracotta', wall: 0xe2bd88, wall2: 0xc67a57, trim: 0x8f3b2c, accent: PAL.gold, roof: 0xa94734, base: 0x956c52, awning: 0xa94734 },
  { id: 'blush-plum', wall: 0xd69e8d, wall2: 0xb35e74, trim: 0x5d2f4c, accent: PAL.gold, roof: 0x5d2f4e, base: 0x8c6669, awning: 0x793c58 },
  { id: 'ivory-teal', wall: 0xe0d0ae, wall2: 0x31777c, trim: 0x184c59, accent: PAL.gold, roof: 0x236d73, base: 0x9c8a6f, awning: 0x184c59 },
  { id: 'slate-gold', wall: 0x93a2b2, wall2: 0x5b6c8b, trim: 0x1d2644, accent: PAL.gold, roof: 0x232d50, base: 0x64707f, awning: 0x232d50 },
  { id: 'sage-seafoam', wall: 0xd1d4b5, wall2: 0x7fae98, trim: 0x205d57, accent: PAL.gold, roof: 0x246a61, base: 0x8d9b85, awning: 0x246a61 },
  { id: 'coral-cream', wall: 0xe4bd98, wall2: 0xd27c5b, trim: 0x9c4030, accent: PAL.gold, roof: 0xa94333, base: 0xa47c65, awning: 0xa94333 },
  { id: 'rose-indigo', wall: 0xd6a493, wall2: 0xa6637a, trim: 0x283057, accent: PAL.gold, roof: 0x2c345d, base: 0x8b7177, awning: 0x2c345d },
  { id: 'ochre-teal', wall: 0xc48f49, wall2: 0xe0c08e, trim: 0x19505f, accent: PAL.brightGold, roof: 0x1b5867, base: 0x9c7952, awning: 0x1b5867 },
  { id: 'plum-gold', wall: 0x6e3f5d, wall2: 0xc9947d, trim: 0xe2a64c, accent: PAL.brightGold, roof: 0x502b4b, base: 0x5f3e50, awning: 0xe2a64c },
  { id: 'teal-ivory', wall: 0x326e77, wall2: 0xd9c6a6, trim: 0x164452, accent: PAL.gold, roof: 0x1d5a63, base: 0x857a6c, awning: 0xd9c6a6 },
  { id: 'terracotta-ochre', wall: 0xb65a40, wall2: 0xd9b27c, trim: 0x70342a, accent: PAL.brightGold, roof: 0x7f362d, base: 0x8a5945, awning: 0x7f362d },
  { id: 'teal-coral', wall: 0x28616b, wall2: 0xd8b58d, trim: 0x163f4b, accent: PAL.brightGold, roof: 0x1f505b, base: 0x857b70, awning: 0xc05f49 },
  { id: 'mustard-navy', wall: 0xc48e30, wall2: 0xe0c698, trim: 0x202b50, accent: PAL.brightGold, roof: 0x242e56, base: 0x94764d, awning: 0x242e56 },
  { id: 'crimson-cream', wall: 0xa53f3a, wall2: 0xdcbf97, trim: 0x6f292c, accent: PAL.gold, roof: 0x7f312f, base: 0x87675b, awning: 0x7f312f },
  { id: 'azure-sand', wall: 0x3a6f91, wall2: 0xd9bf92, trim: 0x21426a, accent: PAL.gold, roof: 0x28527c, base: 0x7c7b7b, awning: 0x28527c },
  { id: 'olive-cream', wall: 0x7f8d4c, wall2: 0xe0cc9f, trim: 0x374a32, accent: PAL.gold, roof: 0x435f39, base: 0x8f8369, awning: 0x435f39 },
  { id: 'lavender-deep', wall: 0x644c80, wall2: 0xd6bf99, trim: 0x352650, accent: PAL.gold, roof: 0x41305f, base: 0x7a6e80, awning: 0x41305f },
];

// Window light colors (sRGB hex, HDR multiplier). OutputPass tone-maps them, bloom catches > threshold.
export const WINDOW_LIGHTS = [
  [0xffd489, 1.26], [0xffc56e, 1.2], [0xffe0a6, 1.32], [0xffb65e, 1.14], [0xfff0cf, 1.4], [0xffcf7a, 1.22],
];
export const WINDOW_COOL = [[0x8fe8ff, 1.18], [0xa8dcff, 1.12]];

export function createMaterials() {
  const matte = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.86, metalness: 0.0, envMapIntensity: 0.38, dithering: true,
  });
  const stone = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.3, dithering: true,
  });
  const metal = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.3, metalness: 0.86, envMapIntensity: 1.15, dithering: true,
  });
  const glass = new THREE.MeshStandardMaterial({
    vertexColors: true, roughness: 0.16, metalness: 0.55, envMapIntensity: 1.45, dithering: true,
  });
  const emissive = new THREE.MeshBasicMaterial({
    vertexColors: true, toneMapped: false, fog: true,
  });
  return { matte, stone, metal, glass, emissive };
}
