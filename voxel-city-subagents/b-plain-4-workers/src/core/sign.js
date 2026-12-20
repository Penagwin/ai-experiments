// Canvas-texture text helpers shared by station signs, neon billboards, and labels.

import * as THREE from 'three';

const FONT_STACK = '"Space Grotesk", "Arial Narrow", Arial, Helvetica, sans-serif';

/**
 * Create a crisp CanvasTexture containing one or more lines of text.
 * @param {string|string[]} text
 * @param {object} [opts]
 * @returns {{texture: THREE.CanvasTexture, aspect: number, canvas: HTMLCanvasElement}}
 */
export function makeTextTexture(text, opts = {}) {
  const lines = Array.isArray(text) ? text : String(text).split('\n');
  const fontSize = opts.fontSize ?? 96;
  const weight = opts.weight ?? 700;
  const family = opts.fontFamily ?? FONT_STACK;
  const letterSpacing = opts.letterSpacing ?? 4;
  const lineHeight = opts.lineHeight ?? 1.08;
  const padX = opts.padX ?? Math.round(fontSize * 0.28);
  const padY = opts.padY ?? Math.round(fontSize * 0.2);
  const bg = opts.background ?? 'rgba(0,0,0,0)';
  const color = opts.color ?? '#ffffff';
  const accent = opts.accent ?? null;
  const border = opts.border ?? null;
  const glow = opts.glow ?? 0;
  const maxWidth = opts.maxWidth ?? 0;
  const fontWeight = opts.fontWeight ?? weight;
  const font = `${opts.italic ? 'italic ' : ''}${fontWeight} ${fontSize}px ${family}`;

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = font;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${letterSpacing}px`;

  let textWidth = 0;
  for (const line of lines) {
    textWidth = Math.max(textWidth, ctx.measureText(line).width);
  }
  if (maxWidth > 0) textWidth = maxWidth;
  const lineStep = Math.round(fontSize * lineHeight);
  const contentW = Math.ceil(textWidth + letterSpacing);
  const contentH = Math.ceil(lineStep * lines.length);
  const accentBar = accent ? Math.round(fontSize * 0.16) : 0;
  const W = Math.max(16, contentW + padX * 2 + (accent ? accentBar + padX * 0.5 : 0));
  const H = Math.max(16, contentH + padY * 2);

  canvas.width = W;
  canvas.height = H;
  ctx.font = font;
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${letterSpacing}px`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.imageSmoothingEnabled = true;

  if (bg !== 'transparent' && bg !== 'none') {
    ctx.fillStyle = bg;
    if (opts.radius && typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(0, 0, W, H, opts.radius);
      ctx.fill();
    } else {
      ctx.fillRect(0, 0, W, H);
    }
  }

  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = Math.max(2, fontSize * 0.035);
    const inset = ctx.lineWidth;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
  }

  let offsetX = 0;
  if (accent) {
    ctx.fillStyle = accent;
    const barW = Math.round(fontSize * 0.11);
    ctx.fillRect(padX * 0.55, padY + contentH * 0.08, barW, contentH * 0.84);
    offsetX = accentBar * 0.5;
  }

  ctx.textAlign = opts.align === 'left' ? 'left' : 'center';
  const textX = opts.align === 'left' ? padX + offsetX : W / 2 + offsetX;
  ctx.fillStyle = color;
  if (glow > 0) {
    ctx.shadowColor = opts.glowColor ?? color;
    ctx.shadowBlur = glow;
  }
  lines.forEach((line, i) => {
    const y = padY + lineStep * (i + 0.5) + (opts.lineOffsetY ?? 0);
    if (opts.align === 'left' && opts.subColor && i > 0) ctx.fillStyle = opts.subColor;
    ctx.fillText(line, textX, y);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;

  return { texture, aspect: W / H, canvas };
}

/**
 * Create a double-sided unlit text plane. `height` is world units; width follows aspect.
 * Use additive=false for dark sign boards; additive=true for holograms and neon tubes.
 */
export function makeTextPlane(text, opts = {}) {
  const { texture, aspect } = makeTextTexture(text, opts);
  const height = opts.height ?? 1.6;
  const width = opts.width ?? height * aspect;
  const geometry = new THREE.PlaneGeometry(width, height);
  const color = new THREE.Color(opts.brightness ?? 1.4, opts.brightness ?? 1.4, opts.brightness ?? 1.4);
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    fog: opts.fog ?? true,
    side: opts.doubleSided === false ? THREE.FrontSide : THREE.DoubleSide,
    blending: opts.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    color,
    opacity: opts.opacity ?? 1,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = opts.name ?? 'text-plane';
  mesh.renderOrder = opts.renderOrder ?? 3;
  return mesh;
}
