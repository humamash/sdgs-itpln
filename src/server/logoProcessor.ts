import sharp from "sharp";

/**
 * Automatically removes solid white / light neutral backgrounds from uploaded logos
 * into crisp transparent PNGs (including outer corners, narrow gaps between emblem
 * segments such as the 17 SDG wheel petals, large interior white backgrounds behind
 * center emblems, and enclosed white letter counters), while preserving small white
 * pictograms and text inside colored petals and rings.
 */
export async function processLogoToTransparentPng(
  inputBuffer: Buffer
): Promise<Buffer> {
  const { data, info } = await sharp(inputBuffer)
    .rotate()
    .resize(768, 768, { fit: "inside", withoutEnlargement: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const total = w * h;
  const rgba = new Uint8Array(data);

  // Classify pixels that are neutral white / near-white (low saturation, high luminance)
  const isNeutralWhite = (r: number, g: number, b: number, a: number): boolean => {
    if (a < 20) return true;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    return minC >= 205 && sat <= 34;
  };

  // Detect uniform opaque outer background color from 4 corners (if opaque)
  let bgR = 255;
  let bgG = 255;
  let bgB = 255;
  let hasUniformOpaqueBg = false;

  const patch = Math.max(2, Math.min(8, Math.floor(Math.min(w, h) * 0.02)));
  const cornerStarts: Array<[number, number]> = [
    [0, 0],
    [Math.max(0, w - patch), 0],
    [0, Math.max(0, h - patch)],
    [Math.max(0, w - patch), Math.max(0, h - patch)],
  ];

  const opaqueCorners: Array<[number, number, number]> = [];
  for (const [sx, sy] of cornerStarts) {
    let rSum = 0;
    let gSum = 0;
    let bSum = 0;
    let cnt = 0;
    for (let dy = 0; dy < patch; dy++) {
      for (let dx = 0; dx < patch; dx++) {
        const idx = ((sy + dy) * w + (sx + dx)) * 4;
        if (rgba[idx + 3] >= 200) {
          rSum += rgba[idx];
          gSum += rgba[idx + 1];
          bSum += rgba[idx + 2];
          cnt++;
        }
      }
    }
    if (cnt > 0) {
      opaqueCorners.push([rSum / cnt, gSum / cnt, bSum / cnt]);
    }
  }

  if (opaqueCorners.length === 4) {
    const avgR = opaqueCorners.reduce((s, c) => s + c[0], 0) / 4;
    const avgG = opaqueCorners.reduce((s, c) => s + c[1], 0) / 4;
    const avgB = opaqueCorners.reduce((s, c) => s + c[2], 0) / 4;
    const uniform = opaqueCorners.every(
      (c) => Math.hypot(c[0] - avgR, c[1] - avgG, c[2] - avgB) < 42
    );
    if (uniform) {
      bgR = avgR;
      bgG = avgG;
      bgB = avgB;
      hasUniformOpaqueBg = true;
    }
  }

  // Distance to background color (or pure white when image already had transparent border)
  const dist = new Float32Array(total);
  const bgCandidate = new Uint8Array(total);
  const HARD_BG_DIST = 46;

  for (let i = 0; i < total; i++) {
    const off = i * 4;
    const r = rgba[off];
    const g = rgba[off + 1];
    const b = rgba[off + 2];
    const a = rgba[off + 3];

    if (a < 25) {
      dist[i] = 0;
      bgCandidate[i] = 1;
      continue;
    }

    const d = Math.hypot(r - bgR, g - bgG, b - bgB);
    dist[i] = d;
    if (
      (hasUniformOpaqueBg && d <= HARD_BG_DIST) ||
      isNeutralWhite(r, g, b, a)
    ) {
      bgCandidate[i] = 1;
    }
  }

  // Step 1: Direct edge-connected flood-fill (NO gap-bridging!) so ALL outer white
  // AND all radial gaps ("sela-sela") connected to the outside become transparent.
  const toErase = new Uint8Array(total);
  const queue = new Int32Array(total);
  let qHead = 0;
  let qTail = 0;

  const seedErase = (idx: number) => {
    if (!toErase[idx] && bgCandidate[idx]) {
      toErase[idx] = 1;
      queue[qTail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    seedErase(x);
    seedErase((h - 1) * w + x);
  }
  for (let y = 1; y < h - 1; y++) {
    seedErase(y * w);
    seedErase(y * w + (w - 1));
  }
  // Also seed from any already-transparent pixel in the image
  for (let i = 0; i < total; i++) {
    if (rgba[i * 4 + 3] < 25) {
      seedErase(i);
    }
  }

  while (qHead < qTail) {
    const cur = queue[qHead++];
    const cx = cur % w;
    const cy = (cur - cx) / w;
    if (cx > 0) seedErase(cur - 1);
    if (cx < w - 1) seedErase(cur + 1);
    if (cy > 0) seedErase(cur - w);
    if (cy < h - 1) seedErase(cur + w);
  }

  // Step 2: Find remaining enclosed white components (e.g., center white circle inside
  // a closed ring, or enclosed white gaps inside an outer circle, or counters in text).
  // Large components (>= 0.85% of total image area) are background areas (like the center
  // circle or petal-gap web inside an outer border ring) -> erase them!
  // Small components (< 0.85% area) inside colored petals/rings (like SDG white icons and
  // white ring lettering) are preserved!
  const visited = new Uint8Array(total);
  const compPixels = new Int32Array(total);
  const LARGE_BG_AREA = Math.max(120, Math.round(total * 0.0085));

  const isColoredPetalPixel = (off: number): boolean => {
    const r = rgba[off];
    const g = rgba[off + 1];
    const b = rgba[off + 2];
    const a = rgba[off + 3];
    if (a < 180) return false;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC - minC;
    // Vivid colored SDG petals OR dark navy ring
    return sat >= 40 || maxC < 120;
  };

  // Track which components are enclosed inside dark navy/teal text in the center/bottom
  // (letter counters like D, e, g, o, P, R) vs pictograms inside petals:
  // A white counter inside thin dark text has a thin border (within 8px of already-erased
  // transparent background!), whereas SDG icons sit deep inside thick colored petals.
  for (let i = 0; i < total; i++) {
    if (toErase[i] || visited[i] || !bgCandidate[i]) continue;

    let cHead = 0;
    let cTail = 0;
    visited[i] = 1;
    compPixels[cTail++] = i;

    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    let borderPixels = 0;
    let borderColored = 0;

    while (cHead < cTail) {
      const cur = compPixels[cHead++];
      const cx = cur % w;
      const cy = (cur - cx) / w;
      if (cx < minX) minX = cx;
      if (cx > maxX) maxX = cx;
      if (cy < minY) minY = cy;
      if (cy > maxY) maxY = cy;

      const nbs = [
        cx > 0 ? cur - 1 : -1,
        cx < w - 1 ? cur + 1 : -1,
        cy > 0 ? cur - w : -1,
        cy < h - 1 ? cur + w : -1,
      ];
      for (const n of nbs) {
        if (n < 0) continue;
        if (!visited[n] && !toErase[n] && bgCandidate[n]) {
          visited[n] = 1;
          compPixels[cTail++] = n;
        } else if (!bgCandidate[n]) {
          borderPixels++;
          if (isColoredPetalPixel(n * 4)) borderColored++;
        }
      }
    }

    const compArea = cTail;
    const compSpan = Math.max(maxX - minX + 1, maxY - minY + 1);

    // Large enclosed white background (e.g., center disc, inner gap network, white ring
    // spanning > 24% of logo width) -> erase!
    if (compArea >= LARGE_BG_AREA || compSpan >= Math.min(w, h) * 0.24) {
      for (let k = 0; k < cTail; k++) {
        toErase[compPixels[k]] = 1;
      }
      continue;
    }

    // Small counter hole inside thin dark text/stroke (e.g., inside 'D', 'o', 'e', 'a', 'P', 'R'
    // or small chevron gap inside the wing): only erase if bordered by dark navy/teal text
    // (never bright red/yellow/green/orange/brown/pink SDG petals!) AND thin stroke <= 6px
    // on all 4 sides from the component's outer bounding box to already-erased background.
    if (compArea < 360 && borderPixels > 0) {
      let darkTextBorder = 0;
      for (let k = 0; k < cTail; k++) {
        const cur = compPixels[k];
        const cx = cur % w;
        const cy = (cur - cx) / w;
        for (const n of [
          cx > 0 ? cur - 1 : -1,
          cx < w - 1 ? cur + 1 : -1,
          cy > 0 ? cur - w : -1,
          cy < h - 1 ? cur + w : -1,
        ]) {
          if (n >= 0 && !bgCandidate[n]) {
            const off = n * 4;
            const r = rgba[off];
            const g = rgba[off + 1];
            const b = rgba[off + 2];
            // Dark navy, teal, or neutral gray anti-aliased thin stroke border
            // (excludes red/orange/yellow/brown/pink/green SDG petals!)
            if (b >= r - 4 && b >= g - 16 && r < 205) {
              darkTextBorder++;
            }
          }
        }
      }

      if (darkTextBorder / borderPixels >= 0.75) {
        const midX = Math.round((minX + maxX) / 2);
        const midY = Math.round((minY + maxY) / 2);
        const maxStroke = Math.max(8, Math.round(Math.min(w, h) * 0.022));
        const checks: Array<[number, number, number, number]> = [
          [minX, midY, -1, 0],
          [maxX, midY, 1, 0],
          [midX, minY, 0, -1],
          [midX, maxY, 0, 1],
        ];
        let thinSides = 0;
        for (const [sx, sy, dx, dy] of checks) {
          let x = sx;
          let y = sy;
          for (let step = 1; step <= maxStroke; step++) {
            x += dx;
            y += dy;
            if (x < 0 || x >= w || y < 0 || y >= h || toErase[y * w + x]) {
              thinSides++;
              break;
            }
          }
        }
        if (thinSides >= 4) {
          for (let k = 0; k < cTail; k++) {
            toErase[compPixels[k]] = 1;
          }
        }
      }
    }
  }

  // Apply erasure to alpha channel
  for (let i = 0; i < total; i++) {
    if (toErase[i]) {
      rgba[i * 4 + 3] = 0;
    }
  }

  // Step 3: Clean 2-pass anti-aliased edge feathering + white-fringe decontamination
  // ONLY along pixels adjacent to erased background (so edges on dark backgrounds have ZERO halo!)
  const SOFT_LOW = 32;
  const SOFT_HIGH = 110;

  for (let pass = 0; pass < 2; pass++) {
    const nextAlpha = new Uint8Array(total);
    nextAlpha.fill(255);

    for (let y = 1; y < h - 1; y++) {
      const row = y * w;
      for (let x = 1; x < w - 1; x++) {
        const idx = row + x;
        const curA = rgba[idx * 4 + 3];
        if (curA === 0) continue;

        const touchesErased =
          rgba[(idx - 1) * 4 + 3] < 45 ||
          rgba[(idx + 1) * 4 + 3] < 45 ||
          rgba[(idx - w) * 4 + 3] < 45 ||
          rgba[(idx + w) * 4 + 3] < 45;
        if (!touchesErased) continue;

        const off = idx * 4;
        const r = rgba[off];
        const g = rgba[off + 1];
        const b = rgba[off + 2];
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const d = Math.hypot(r - bgR, g - bgG, b - bgB);

        // Only feather light/washed-out fringe pixels (high luminance, low-to-mid saturation)
        if (d < SOFT_HIGH && minC > 135 && maxC - minC < 90) {
          const t = Math.max(0, Math.min(1, (d - SOFT_LOW) / (SOFT_HIGH - SOFT_LOW)));
          nextAlpha[idx] = Math.round(t * curA);
        }
      }
    }

    for (let i = 0; i < total; i++) {
      if (nextAlpha[i] < 255) {
        const off = i * 4;
        const a = nextAlpha[i];
        rgba[off + 3] = a;
        if (a > 0 && a < 245) {
          const frac = Math.max(0.18, a / 255);
          rgba[off] = Math.max(
            0,
            Math.min(255, Math.round((rgba[off] - bgR * (1 - frac)) / frac))
          );
          rgba[off + 1] = Math.max(
            0,
            Math.min(255, Math.round((rgba[off + 1] - bgG * (1 - frac)) / frac))
          );
          rgba[off + 2] = Math.max(
            0,
            Math.min(255, Math.round((rgba[off + 2] - bgB * (1 - frac)) / frac))
          );
        }
      }
    }
  }

  // Tightly crop non-transparent pixels & center onto crisp 512x512 square transparent PNG
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    for (let x = 0; x < w; x++) {
      if (rgba[(row + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  const baseImg = sharp(Buffer.from(rgba), {
    raw: { width: w, height: h, channels: 4 },
  });

  if (maxX <= minX || maxY <= minY) {
    return baseImg.png({ compressionLevel: 9 }).toBuffer();
  }

  const trimmed = await baseImg
    .extract({
      left: minX,
      top: minY,
      width: maxX - minX + 1,
      height: maxY - minY + 1,
    })
    .png()
    .toBuffer();

  const targetSize = 512;
  const innerSize = 496;
  const resized = await sharp(trimmed)
    .resize(innerSize, innerSize, {
      fit: "inside",
      withoutEnlargement: false,
    })
    .png()
    .toBuffer();

  return sharp({
    create: {
      width: targetSize,
      height: targetSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: resized, gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}
