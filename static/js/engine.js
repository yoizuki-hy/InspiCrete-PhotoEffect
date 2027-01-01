/* InspiCrete PhotoEffect · preview rendering engine.
 *
 * Mirrors image_engine.py so the on-screen result matches exported files.
 * Every stage works on RGBA Uint8ClampedArray buffers:
 *   base tone/colour -> detail -> tone curve -> colour mixer -> colour grading
 *   -> HDR -> local mask layers -> bokeh -> stretch -> light sources
 *   -> vignette/grain.
 */

export const MASK_ORDER = [
  "subject",
  "background",
  "skin",
  "sky",
  "highlights",
  "shadows",
  "manual",
];

export const DEFAULT_ADJUST = {
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  temperature: 0,
  tint: 0,
  vibrance: 0,
  saturation: 0,
  clarity: 0,
  sharpen: 0,
  fade: 0,
  grain: 0,
  vignette: 0,
  shadowCompress: 0,
  highlightCompress: 0,
};

export const DEFAULT_LAYER = {
  enabled: true,
  opacity: 100,
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
  clarity: 0,
  blur: 0,
};

export const DEFAULT_EFFECTS = {
  bokeh: { enabled: false, amount: 0, mode: "background" },
  stretch: {
    enabled: false,
    amount: 0,
    length: 35,
    angle: 0,
    anchor: 50,
    mode: "oneway",
  },
  hdr: { enabled: false, amount: 50, radius: 50, saturation: 25 },
  lights: { sources: [] },
};

export const DEFAULT_HDR = { enabled: false, amount: 50, radius: 50, saturation: 25 };

/* Lightroom-style Color Mixer: eight hue bands × hue / saturation / luminance. */
export const MIXER_BAND_KEYS = [
  "red",
  "orange",
  "yellow",
  "green",
  "aqua",
  "blue",
  "purple",
  "magenta",
];

export const DEFAULT_MIXER = {
  hue: {
    red: 0,
    orange: 0,
    yellow: 0,
    green: 0,
    aqua: 0,
    blue: 0,
    purple: 0,
    magenta: 0,
  },
  saturation: {
    red: 0,
    orange: 0,
    yellow: 0,
    green: 0,
    aqua: 0,
    blue: 0,
    purple: 0,
    magenta: 0,
  },
  luminance: {
    red: 0,
    orange: 0,
    yellow: 0,
    green: 0,
    aqua: 0,
    blue: 0,
    purple: 0,
    magenta: 0,
  },
};

/* Lightroom-style Tone Curve: master RGB + per-channel red/green/blue. */
export const CURVE_CHANNELS = ["rgb", "red", "green", "blue"];

export const DEFAULT_CURVE = {
  rgb: [
    [0, 0],
    [255, 255],
  ],
  red: [
    [0, 0],
    [255, 255],
  ],
  green: [
    [0, 0],
    [255, 255],
  ],
  blue: [
    [0, 0],
    [255, 255],
  ],
};

/* Lightroom-style three-way Color Grading (shadows / midtones / highlights). */
export const GRADING_RANGE_KEYS = ["shadows", "midtones", "highlights"];

export const DEFAULT_COLOR_GRADING = {
  shadows: { hue: 220, saturation: 0, luminance: 0 },
  midtones: { hue: 35, saturation: 0, luminance: 0 },
  highlights: { hue: 45, saturation: 0, luminance: 0 },
  blending: 50,
  balance: 0,
};

// Hue centres in degrees, wrapping back to red at 360. The gaps between
// centres are the natural blending zones between adjacent colour ranges.
const MIXER_CENTERS = [0, 28, 55, 115, 180, 240, 285, 325, 360];
const MIXER_HUE_AMPLITUDE = [30, 26, 26, 36, 36, 36, 30, 30];
const MIXER_CHROMA_MIN = 0.01;

const LOCAL_TONE_KEYS = [
  "exposure",
  "contrast",
  "highlights",
  "shadows",
  "saturation",
  "temperature",
  "tint",
  "clarity",
];

export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const clamp01 = (v) => clamp(v, 0, 1);

export function smoothstep(e0, e1, x) {
  if (e1 <= e0) return 0;
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function luma8(data, i) {
  return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
}

export function hasLayerTone(layer) {
  return LOCAL_TONE_KEYS.some((k) => Math.abs(Number(layer[k]) || 0) > 1e-9);
}

export function maskHasAdjustments(layer) {
  return (
    hasLayerTone(layer) || Math.abs(Number(layer.blur) || 0) > 1e-9
  );
}

/* -------------------------------------------------------------------------
 * Base tone + colour (identical coefficients to image_engine._tone)
 * ---------------------------------------------------------------------- */

export function adjustPixels(input, W, H, p) {
  const src = input.data || input;
  const out = new Uint8ClampedArray(W * H * 4);
  const expMul = 2 ** (Number(p.exposure) || 0);
  const temp = (Number(p.temperature) || 0) / 100;
  const tint = (Number(p.tint) || 0) / 100;
  const rMul = expMul * (1 + 0.3 * temp) * (1 + 0.16 * tint);
  const gMul = expMul * (1 + 0.04 * temp) * (1 - 0.24 * tint);
  const bMul = expMul * (1 - 0.3 * temp) * (1 + 0.16 * tint);
  const contrast = (Number(p.contrast) || 0) / 100;
  const cf = 1 + (contrast >= 0 ? 0.9 * contrast : 0.62 * contrast);
  const hi = (Number(p.highlights) || 0) / 100;
  const sh = (Number(p.shadows) || 0) / 100;
  const wh = (Number(p.whites) || 0) / 100;
  const bl = (Number(p.blacks) || 0) / 100;
  const hc = (Number(p.highlightCompress) || 0) / 100;
  const sc = (Number(p.shadowCompress) || 0) / 100;
  const fade = (Number(p.fade) || 0) / 100;
  const vib = (Number(p.vibrance) || 0) / 100;
  const sat = (Number(p.saturation) || 0) / 100;
  const n = W * H;

  for (let px = 0, i = 0; px < n; px++, i += 4) {
    let r = (src[i] / 255) * rMul;
    let g = (src[i + 1] / 255) * gMul;
    let b = (src[i + 2] / 255) * bMul;

    r = (r - 0.5) * cf + 0.5;
    g = (g - 0.5) * cf + 0.5;
    b = (b - 0.5) * cf + 0.5;

    let l = 0.2126 * clamp01(r) + 0.7152 * clamp01(g) + 0.0722 * clamp01(b);
    if (hi) {
      const a = hi * 0.32 * smoothstep(0.55, 1, l);
      r += a;
      g += a;
      b += a;
    }
    if (sh) {
      const a = sh * 0.3 * (1 - smoothstep(0.02, 0.45, l));
      r += a;
      g += a;
      b += a;
    }
    if (wh) {
      const a = wh * 0.22 * smoothstep(0.45, 1, l);
      r += a;
      g += a;
      b += a;
    }
    if (bl) {
      const a = bl * 0.2 * (1 - smoothstep(0, 0.35, l));
      r += a;
      g += a;
      b += a;
    }
    if (hc) {
      r -= smoothstep(0.55, 1, clamp01(r)) * (r - 0.55) * 0.42 * hc;
      g -= smoothstep(0.55, 1, clamp01(g)) * (g - 0.55) * 0.42 * hc;
      b -= smoothstep(0.55, 1, clamp01(b)) * (b - 0.55) * 0.42 * hc;
    }
    if (sc) {
      r += (1 - smoothstep(0, 0.45, clamp01(r))) * (0.45 - r) * 0.30 * sc;
      g += (1 - smoothstep(0, 0.45, clamp01(g))) * (0.45 - g) * 0.30 * sc;
      b += (1 - smoothstep(0, 0.45, clamp01(b))) * (0.45 - b) * 0.30 * sc;
    }
    if (fade) {
      const f = fade * 0.35;
      const lift = fade * 0.16;
      const keep = 1 - f;
      r = r * keep + lift;
      g = g * keep + lift;
      b = b * keep + lift;
    }
    if (vib) {
      l = 0.2126 * clamp01(r) + 0.7152 * clamp01(g) + 0.0722 * clamp01(b);
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      const sc =
        mx > 0.001
          ? clamp((mx - mn) / Math.max(mx, 1e-6), 0, 1)
          : 0;
      const fac =
        vib >= 0
          ? 1 + vib * 1.1 * (1 - Math.min(1, sc * 1.25))
          : 1 + vib;
      r = l + (r - l) * fac;
      g = l + (g - l) * fac;
      b = l + (b - l) * fac;
    }
    if (sat) {
      l = 0.2126 * clamp01(r) + 0.7152 * clamp01(g) + 0.0722 * clamp01(b);
      const fac = 1 + sat;
      r = l + (r - l) * fac;
      g = l + (g - l) * fac;
      b = l + (b - l) * fac;
    }
    out[i] = r * 255;
    out[i + 1] = g * 255;
    out[i + 2] = b * 255;
    out[i + 3] = 255;
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Fast separable box blur (edge-replicated, RGBA in/out)
 * ---------------------------------------------------------------------- */

export function boxBlurRGBA(data, W, H, radius, passes = 1) {
  radius = Math.round(radius);
  if (radius < 1 || passes < 1) return new Uint8ClampedArray(data);
  const win = radius * 2 + 1;
  const inv = 1 / win;
  const n = W * H;
  const buf = new Float32Array(n * 3);
  const tmp = new Float32Array(n * 3);
  for (let px = 0, i = 0, j = 0; px < n; px++, i += 4, j += 3) {
    buf[j] = data[i];
    buf[j + 1] = data[i + 1];
    buf[j + 2] = data[i + 2];
  }

  const sums = new Float32Array(W * 3);
  for (let pass = 0; pass < passes; pass++) {
    // Horizontal pass
    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let c = 0; c < 3; c++) {
        let sum = 0;
        for (let k = -radius; k <= radius; k++) {
          const xx = k < 0 ? 0 : k >= W ? W - 1 : k;
          sum += buf[(row + xx) * 3 + c];
        }
        for (let x = 0; x < W; x++) {
          tmp[(row + x) * 3 + c] = sum * inv;
          const outX = x - radius;
          const inX = x + radius + 1;
          const ox = outX < 0 ? 0 : outX >= W ? W - 1 : outX;
          const ix = inX < 0 ? 0 : inX >= W ? W - 1 : inX;
          sum += buf[(row + ix) * 3 + c] - buf[(row + ox) * 3 + c];
        }
      }
    }
    // Vertical pass
    sums.fill(0);
    for (let k = -radius; k <= radius; k++) {
      const yy = k < 0 ? 0 : k >= H ? H - 1 : k;
      for (let x = 0; x < W; x++) {
        const ti = (yy * W + x) * 3;
        const si = x * 3;
        sums[si] += tmp[ti];
        sums[si + 1] += tmp[ti + 1];
        sums[si + 2] += tmp[ti + 2];
      }
    }
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const ti = (y * W + x) * 3;
        const si = x * 3;
        buf[ti] = sums[si] * inv;
        buf[ti + 1] = sums[si + 1] * inv;
        buf[ti + 2] = sums[si + 2] * inv;
      }
      const outY = y - radius;
      const inY = y + radius + 1;
      const oy = outY < 0 ? 0 : outY >= H ? H - 1 : outY;
      const iy = inY < 0 ? 0 : inY >= H ? H - 1 : inY;
      for (let x = 0; x < W; x++) {
        const oi = (oy * W + x) * 3;
        const ii = (iy * W + x) * 3;
        const si = x * 3;
        sums[si] += tmp[ii] - tmp[oi];
        sums[si + 1] += tmp[ii + 1] - tmp[oi + 1];
        sums[si + 2] += tmp[ii + 2] - tmp[oi + 2];
      }
    }
  }

  const out = new Uint8ClampedArray(n * 4);
  for (let px = 0, j = 0, i = 0; px < n; px++, j += 3, i += 4) {
    out[i] = buf[j];
    out[i + 1] = buf[j + 1];
    out[i + 2] = buf[j + 2];
    out[i + 3] = 255;
  }
  return out;
}

export function detailPixels(rgb, W, H, clarity, sharpen) {
  const maxDim = Math.max(W, H);
  let out = rgb;
  if (clarity) {
    const radius = Math.max(2, Math.round(maxDim * 0.01));
    const blur = boxBlurRGBA(out, W, H, radius, 2);
    const gain = (clarity / 100) * 1.15;
    for (let i = 0; i < out.length; i += 4) {
      const hp = luma8(out, i) - luma8(blur, i);
      out[i] = out[i] + gain * hp;
      out[i + 1] = out[i + 1] + gain * hp;
      out[i + 2] = out[i + 2] + gain * hp;
    }
  }
  if (sharpen) {
    const radius = Math.max(1, Math.round(maxDim * 0.0008));
    const blur = boxBlurRGBA(out, W, H, radius, 1);
    const gain = (sharpen / 100) * 1.7;
    for (let i = 0; i < out.length; i += 4) {
      const hp = luma8(out, i) - luma8(blur, i);
      out[i] = out[i] + gain * hp;
      out[i + 1] = out[i + 1] + gain * hp;
      out[i + 2] = out[i + 2] + gain * hp;
    }
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Lightroom-style Color Mixer (HSL by colour range)
 * ---------------------------------------------------------------------- */

export function mixerIsActive(mixer) {
  if (!mixer || typeof mixer !== "object") return false;
  for (const mode of ["hue", "saturation", "luminance"]) {
    const values = mixer[mode];
    if (!values || typeof values !== "object") continue;
    for (const key of MIXER_BAND_KEYS) {
      if (Math.abs(Number(values[key]) || 0) > 1e-9) return true;
    }
  }
  return false;
}

export function applyColorMixer(rgb, W, H, mixer) {
  if (!mixerIsActive(mixer)) return rgb;
  const hueAdj = new Float32Array(MIXER_BAND_KEYS.length);
  const satAdj = new Float32Array(MIXER_BAND_KEYS.length);
  const lumAdj = new Float32Array(MIXER_BAND_KEYS.length);
  for (let b = 0; b < MIXER_BAND_KEYS.length; b++) {
    const key = MIXER_BAND_KEYS[b];
    const hv = clamp(Number(mixer.hue && mixer.hue[key]) || 0, -100, 100);
    const sv = clamp(Number(mixer.saturation && mixer.saturation[key]) || 0, -100, 100);
    const lv = clamp(Number(mixer.luminance && mixer.luminance[key]) || 0, -100, 100);
    hueAdj[b] = (hv / 100) * MIXER_HUE_AMPLITUDE[b];
    satAdj[b] = sv / 100;
    lumAdj[b] = lv / 100;
  }
  const src = rgb;
  const out = new Uint8ClampedArray(rgb);
  const centers = MIXER_CENTERS;
  for (let px = 0, i = 0; px < W * H; px++, i += 4) {
    const r = src[i] / 255;
    const g = src[i + 1] / 255;
    const b = src[i + 2] / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    if (d < MIXER_CHROMA_MIN) continue;

    const l = (max + min) / 2;
    let h;
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;

    let interval;
    if (h < centers[1]) interval = 0;
    else if (h < centers[2]) interval = 1;
    else if (h < centers[3]) interval = 2;
    else if (h < centers[4]) interval = 3;
    else if (h < centers[5]) interval = 4;
    else if (h < centers[6]) interval = 5;
    else if (h < centers[7]) interval = 6;
    else interval = 7;
    const lo = centers[interval];
    const hi = centers[interval + 1];
    const t = (h - lo) / (hi - lo);
    const st = t * t * (3 - 2 * t);
    const wl = 1 - st;
    const wr = st;
    const right = interval === 7 ? 0 : interval + 1;
    const hueShift = wl * hueAdj[interval] + wr * hueAdj[right];
    const satDelta = wl * satAdj[interval] + wr * satAdj[right];
    const lumDelta = wl * lumAdj[interval] + wr * lumAdj[right];
    if (hueShift === 0 && satDelta === 0 && lumDelta === 0) continue;

    const denom = 1 - Math.abs(2 * l - 1);
    const s = denom > 1e-6 ? clamp01(d / denom) : 0;
    let h2 = h + hueShift;
    if (h2 >= 360) h2 -= 360;
    else if (h2 < 0) h2 += 360;
    const s2 = clamp01(s * (1 + satDelta));
    const l2 =
      lumDelta >= 0
        ? l + (1 - l) * lumDelta * 0.62
        : l * (1 + lumDelta * 0.82);

    const c = (1 - Math.abs(2 * l2 - 1)) * s2;
    const hp = h2 / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let rr = 0;
    let gg = 0;
    let bb = 0;
    if (hp < 1) {
      rr = c;
      gg = x;
    } else if (hp < 2) {
      rr = x;
      gg = c;
    } else if (hp < 3) {
      gg = c;
      bb = x;
    } else if (hp < 4) {
      gg = x;
      bb = c;
    } else if (hp < 5) {
      rr = x;
      bb = c;
    } else {
      rr = c;
      bb = x;
    }
    const m = l2 - c / 2;
    out[i] = (rr + m) * 255;
    out[i + 1] = (gg + m) * 255;
    out[i + 2] = (bb + m) * 255;
    out[i + 3] = 255;
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Tone Curve (monotone cubic interpolation, four channels)
 * ---------------------------------------------------------------------- */

export function normalizeCurvePoints(raw) {
  const pts = [];
  if (Array.isArray(raw)) {
    for (const point of raw) {
      if (!Array.isArray(point) || point.length < 2) continue;
      const x = Math.round(clamp(Number(point[0]) || 0, 0, 255));
      const y = Math.round(clamp(Number(point[1]) || 0, 0, 255));
      if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
      pts.push([x, y]);
    }
  }
  if (!pts.length) {
    return [
      [0, 0],
      [255, 255],
    ];
  }
  pts.sort((a, b) => a[0] - b[0]);
  const unique = [];
  for (const point of pts) {
    if (unique.length && point[0] === unique[unique.length - 1][0]) {
      unique[unique.length - 1] = point;
    } else {
      unique.push(point);
    }
  }
  if (unique[0][0] > 0) unique.unshift([0, 0]);
  else unique[0][0] = 0;
  if (unique[unique.length - 1][0] < 255) unique.push([255, 255]);
  return unique;
}

export function curvePointsIdentity(points) {
  const pts = Array.isArray(points) ? points : normalizeCurvePoints(points);
  return pts.every(([x, y]) => Math.abs(x - y) <= 0.5);
}

export function curveChannelIsActive(raw) {
  return !curvePointsIdentity(normalizeCurvePoints(raw));
}

function pchipEdgeSlope(h0, h1, d0, d1) {
  let m = ((2 * h0 + h1) * d0 - h0 * d1) / (h0 + h1);
  if (m * d0 <= 0) m = 0;
  else if (d0 * d1 < 0 && Math.abs(m) > 3 * Math.abs(d0)) m = 3 * d0;
  return m;
}

export function curveLut(rawPoints) {
  const pts = normalizeCurvePoints(rawPoints);
  const n = pts.length;
  const out = new Uint8Array(256);
  if (curvePointsIdentity(pts)) {
    for (let i = 0; i < 256; i++) out[i] = i;
    return out;
  }
  const h = new Array(n - 1);
  const delta = new Array(n - 1);
  for (let i = 0; i < n - 1; i++) {
    h[i] = Math.max(1, pts[i + 1][0] - pts[i][0]);
    delta[i] = (pts[i + 1][1] - pts[i][1]) / h[i];
  }
  const m = new Array(n).fill(0);
  if (n === 2) {
    m[0] = m[1] = delta[0];
  } else {
    for (let i = 1; i < n - 1; i++) {
      if (delta[i - 1] * delta[i] <= 0) {
        m[i] = 0;
      } else {
        const w1 = 2 * h[i] + h[i - 1];
        const w2 = h[i] + 2 * h[i - 1];
        m[i] = (w1 + w2) / (w1 / delta[i - 1] + w2 / delta[i]);
      }
    }
    m[0] = pchipEdgeSlope(h[0], h[1], delta[0], delta[1]);
    m[n - 1] = pchipEdgeSlope(h[n - 2], h[n - 3], delta[n - 2], delta[n - 3]);
  }
  let seg = 0;
  for (let x = 0; x < 256; x++) {
    if (x <= pts[0][0]) {
      out[x] = pts[0][1];
      continue;
    }
    if (x >= pts[n - 1][0]) {
      out[x] = pts[n - 1][1];
      continue;
    }
    while (seg < n - 2 && x > pts[seg + 1][0]) seg++;
    const xi = pts[seg][0];
    const yi = pts[seg][1];
    const xj = pts[seg + 1][0];
    const yj = pts[seg + 1][1];
    const hh = h[seg] || 1;
    const t = clamp01((x - xi) / hh);
    const t2 = t * t;
    const t3 = t2 * t;
    const y =
      (2 * t3 - 3 * t2 + 1) * yi +
      (t3 - 2 * t2 + t) * hh * m[seg] +
      (-2 * t3 + 3 * t2) * yj +
      (t3 - t2) * hh * m[seg + 1];
    out[x] = Math.round(clamp(y, 0, 255));
  }
  return out;
}

export function buildToneCurveLuts(curve) {
  const src = curve && typeof curve === "object" ? curve : {};
  const master = curveLut(src.rgb);
  const lr = curveLut(src.red);
  const lg = curveLut(src.green);
  const lb = curveLut(src.blue);
  const luts = { red: new Uint8Array(256), green: new Uint8Array(256), blue: new Uint8Array(256) };
  for (let i = 0; i < 256; i++) {
    luts.red[i] = lr[master[i]];
    luts.green[i] = lg[master[i]];
    luts.blue[i] = lb[master[i]];
  }
  return luts;
}

export function curveIsActive(curve) {
  if (!curve || typeof curve !== "object") return false;
  return CURVE_CHANNELS.some((channel) => curveChannelIsActive(curve[channel]));
}

export function applyToneCurve(rgb, W, H, curve) {
  if (!curveIsActive(curve)) return rgb;
  const luts = buildToneCurveLuts(curve);
  const out = new Uint8ClampedArray(rgb.length);
  for (let i = 0; i < rgb.length; i += 4) {
    out[i] = luts.red[rgb[i]];
    out[i + 1] = luts.green[rgb[i + 1]];
    out[i + 2] = luts.blue[rgb[i + 2]];
    out[i + 3] = 255;
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Color Grading (three-way shadow / midtone / highlight tint)
 * ---------------------------------------------------------------------- */

function hueToRgb(hue) {
  const h = ((Number(hue) % 360) + 360) % 360;
  const hp = h / 60;
  const x = 1 - Math.abs((hp % 2) - 1);
  if (hp < 1) return [1, x, 0];
  if (hp < 2) return [x, 1, 0];
  if (hp < 3) return [0, 1, x];
  if (hp < 4) return [0, x, 1];
  if (hp < 5) return [x, 0, 1];
  return [1, 0, x];
}

export function colorGradingIsActive(grading) {
  if (!grading || typeof grading !== "object") return false;
  for (const key of GRADING_RANGE_KEYS) {
    const range = grading[key];
    if (!range || typeof range !== "object") continue;
    if (Math.abs(Number(range.saturation) || 0) > 1e-9) return true;
    if (Math.abs(Number(range.luminance) || 0) > 1e-9) return true;
  }
  return false;
}

export function applyColorGrading(rgb, W, H, grading) {
  if (!colorGradingIsActive(grading)) return rgb;
  const ranges = GRADING_RANGE_KEYS.map((key) => {
    const raw = grading[key] || {};
    const hue = ((Number(raw.hue) || 0) % 360 + 360) % 360;
    return {
      color: hueToRgb(hue),
      sat: clamp(Number(raw.saturation) || 0, 0, 100) / 100,
      lum: clamp(Number(raw.luminance) || 0, -100, 100) / 100,
    };
  });
  const blending = clamp((Number(grading.blending ?? 50) || 0) / 100, 0, 1);
  const balance = clamp(Number(grading.balance) || 0, -100, 100) / 100;
  const sharp = 2.4 - 1.4 * blending;
  const chromaGain = 0.4;
  const lumGain = 0.3;
  const out = new Uint8ClampedArray(rgb.length);
  for (let i = 0; i < rgb.length; i += 4) {
    const r = rgb[i] / 255;
    const g = rgb[i + 1] / 255;
    const b = rgb[i + 2] / 255;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const t = clamp01(lum + balance * 0.35);
    const sPow = Math.pow(1 - t, sharp);
    const hPow = Math.pow(t, sharp);
    const mPow = 4 * t * (1 - t);
    const total = sPow + hPow + mPow || 1;
    const weights = [sPow / total, mPow / total, hPow / total];
    let rr = r;
    let gg = g;
    let bb = b;
    for (let k = 0; k < 3; k++) {
      const range = ranges[k];
      const w = weights[k];
      if (range.sat) {
        const amount = range.sat * w * chromaGain;
        rr += (range.color[0] - 0.5) * amount;
        gg += (range.color[1] - 0.5) * amount;
        bb += (range.color[2] - 0.5) * amount;
      }
      if (range.lum) {
        const add = range.lum * w * lumGain;
        rr += add;
        gg += add;
        bb += add;
      }
    }
    out[i] = rr * 255;
    out[i + 1] = gg * 255;
    out[i + 2] = bb * 255;
    out[i + 3] = 255;
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Pixel stretch + pixel sorting
 * ---------------------------------------------------------------------- */

function pixelSort(rgb, W, H, st) {
  const amount = clamp01((Number(st.amount) || 0) / 100);
  const angle = (((Number(st.angle) || 0) % 180) + 180) % 180;
  const vertical = angle >= 45 && angle < 135;
  const threshold = 0.25 + clamp01((Number(st.anchor) || 0) / 100) * 0.55;
  const seg = Math.max(
    4,
    Math.round(
      clamp01((Number(st.length) || 0) / 100) *
        (vertical ? H : W) *
        0.6
    )
  );
  const out = new Uint8ClampedArray(rgb);
  const n = W * H;
  const luma = new Float32Array(n);
  for (let px = 0, i = 0; px < n; px++, i += 4) luma[px] = luma8(rgb, i);
  const thr = threshold * 255;

  const processLine = (len, indexAt) => {
    let pos = 0;
    while (pos < len) {
      if (luma[indexAt(pos)] <= thr) {
        pos++;
        continue;
      }
      const start = pos;
      while (pos < len && luma[indexAt(pos)] > thr) pos++;
      const end = pos;
      for (let chunk = start; chunk < end; chunk += seg) {
        const cend = Math.min(end, chunk + seg);
        if (cend - chunk < 2) continue;
        const order = [];
        for (let k = chunk; k < cend; k++) order.push(indexAt(k));
        order.sort((a, b) => luma[a] - luma[b]);
        for (let k = 0; k < order.length; k++) {
          const dest = indexAt(chunk + k) * 4;
          const srcIdx = order[k] * 4;
          out[dest] = rgb[dest] * (1 - amount) + rgb[srcIdx] * amount;
          out[dest + 1] =
            rgb[dest + 1] * (1 - amount) + rgb[srcIdx + 1] * amount;
          out[dest + 2] =
            rgb[dest + 2] * (1 - amount) + rgb[srcIdx + 2] * amount;
          out[dest + 3] = 255;
        }
      }
    }
  };

  if (vertical) {
    for (let x = 0; x < W; x++) processLine(H, (y) => y * W + x);
  } else {
    for (let y = 0; y < H; y++) processLine(W, (x) => y * W + x);
  }
  return out;
}

export function stretchPixels(rgb, W, H, st) {
  if (!st || !st.enabled || !(Number(st.amount) > 0)) return rgb;
  if (st.mode === "sort") return pixelSort(rgb, W, H, st);
  const amount = clamp01((Number(st.amount) || 0) / 100);
  const angle = ((Number(st.angle) || 0) * Math.PI) / 180;
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  const cx = (W - 1) / 2;
  const cy = (H - 1) / 2;
  const diag = Math.hypot(W, H);
  const u0 = ((Number(st.anchor) || 0) / 100 - 0.5) * diag;
  const span = clamp01((Number(st.length) || 0) / 100) * diag * 0.8;
  if (span < 1) return rgb;
  const twoway = st.mode === "twoway";
  const fade = Math.max(1, Math.min(18, span * 0.06));
  const out = new Uint8ClampedArray(rgb);
  const spanFade = span * 0.82;

  for (let y = 0; y < H; y++) {
    const py = y - cy;
    for (let x = 0; x < W; x++) {
      const px = x - cx;
      const u = px * dx + py * dy;
      const raw = u - u0;
      let dist;
      let sign;
      if (raw >= 0) {
        sign = 1;
        dist = raw;
      } else if (twoway) {
        sign = -1;
        dist = -raw;
      } else {
        continue;
      }
      if (dist <= 0 || dist >= span) continue;
      const k =
        amount *
        Math.min(1, dist / fade) *
        (1 - smoothstep(spanFade, span, dist));
      if (k <= 0.0005) continue;
      let sx = x - sign * dist * dx;
      let sy = y - sign * dist * dy;
      sx = sx < 0 ? 0 : sx > W - 1 ? W - 1 : sx;
      sy = sy < 0 ? 0 : sy > H - 1 ? H - 1 : sy;
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(W - 1, x0 + 1);
      const y1 = Math.min(H - 1, y0 + 1);
      const fx = sx - x0;
      const fy = sy - y0;
      const i00 = (y0 * W + x0) * 4;
      const i10 = (y0 * W + x1) * 4;
      const i01 = (y1 * W + x0) * 4;
      const i11 = (y1 * W + x1) * 4;
      const w00 = (1 - fx) * (1 - fy);
      const w10 = fx * (1 - fy);
      const w01 = (1 - fx) * fy;
      const w11 = fx * fy;
      const dest = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        const sample =
          rgb[i00 + c] * w00 +
          rgb[i10 + c] * w10 +
          rgb[i01 + c] * w01 +
          rgb[i11 + c] * w11;
        out[dest + c] = rgb[dest + c] * (1 - k) + sample * k;
      }
      out[dest + 3] = 255;
    }
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Finishing: vignette + film grain
 * ---------------------------------------------------------------------- */

function grainNoise(x, y) {
  let h = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return ((h >>> 0) / 4294967295) * 2 - 1;
}

export function finishPixels(rgb, W, H, adjust) {
  const vig = (Number(adjust.vignette) || 0) / 100;
  const grain = (Number(adjust.grain) || 0) / 100;
  if (!vig && !grain) return rgb;
  const out = new Uint8ClampedArray(rgb);
  const norm = 1 / Math.sqrt(0.5);
  const amp = grain * 0.085 * 255;
  for (let y = 0; y < H; y++) {
    const ny = (y + 0.5) / H - 0.5;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      let r = out[i];
      let g = out[i + 1];
      let b = out[i + 2];
      if (vig) {
        const nx = (x + 0.5) / W - 0.5;
        const rn = Math.sqrt(nx * nx + ny * ny) * norm;
        const vm = smoothstep(0.35, 1, rn);
        const k = vig > 0 ? 1 - vig * 0.55 * vm : 1 + -vig * 0.45 * vm;
        r *= k;
        g *= k;
        b *= k;
      }
      if (grain) {
        const n = grainNoise(x, y);
        const lum = clamp01((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255);
        const weight = 0.55 + 0.45 * (1 - Math.abs(lum * 2 - 1));
        const add = n * amp * weight;
        r += add;
        g += add;
        b += add;
      }
      out[i] = r;
      out[i + 1] = g;
      out[i + 2] = b;
      out[i + 3] = 255;
    }
  }
  return out;
}

/* -------------------------------------------------------------------------
 * HDR effect (local tone mapping: lifted shadows + large-radius detail + color)
 * ---------------------------------------------------------------------- */

export function hdrIsActive(hdr) {
  return Boolean(hdr && hdr.enabled && Number(hdr.amount) > 0);
}

export function hdrPixels(rgb, W, H, hdr) {
  if (!hdrIsActive(hdr)) return rgb;
  const strength = clamp((Number(hdr.amount) || 0) / 100, 0, 1);
  const radiusValue = clamp(Number(hdr.radius ?? 50) || 0, 0, 100);
  const saturation = clamp(Number(hdr.saturation ?? 25) || 0, 0, 100) / 100;
  const maxDim = Math.max(W, H);
  const radius = Math.max(2, Math.round(maxDim * (0.008 + (radiusValue / 100) * 0.045)));
  const blur = boxBlurRGBA(rgb, W, H, radius, 2);
  const out = new Uint8ClampedArray(rgb.length);
  const gamma = 1 / (1 + 0.55 * strength);
  const detailGain = 1.15 * strength;
  const satGain = 1 + saturation * strength * 0.85;
  for (let i = 0; i < rgb.length; i += 4) {
    const r = rgb[i] / 255;
    const g = rgb[i + 1] / 255;
    const b = rgb[i + 2] / 255;
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const local = luma8(blur, i) / 255;
    const liftedBase = Math.pow(clamp01(l), gamma);
    // Gently roll off the top end after the gamma lift so bright areas keep detail.
    const lifted = liftedBase - strength * 0.085 * smoothstep(0.78, 1, liftedBase);
    const newL = clamp01(lifted + (l - local) * detailGain);
    const delta = newL - l;
    let rr = clamp01(r + delta);
    let gg = clamp01(g + delta);
    let bb = clamp01(b + delta);
    const l2 = 0.2126 * rr + 0.7152 * gg + 0.0722 * bb;
    rr = l2 + (rr - l2) * satGain;
    gg = l2 + (gg - l2) * satGain;
    bb = l2 + (bb - l2) * satGain;
    out[i] = rr * 255;
    out[i + 1] = gg * 255;
    out[i + 2] = bb * 255;
    out[i + 3] = 255;
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Additive light sources (screen blend)
 * ---------------------------------------------------------------------- */

export function lightSourceColor(temperature) {
  const t = clamp(Number(temperature) || 0, -100, 100) / 100;
  if (t >= 0) {
    return [1, 1 + (0.72 - 1) * t, 1 + (0.38 - 1) * t];
  }
  const cool = -t;
  return [1 + (0.56 - 1) * cool, 1 + (0.78 - 1) * cool, 1];
}

export function lightsIsActive(lights) {
  if (!lights || !Array.isArray(lights.sources)) return false;
  return lights.sources.some(
    (source) =>
      source &&
      source.enabled !== false &&
      Number(source.intensity) > 0 &&
      Number(source.radius) > 0
  );
}

export function applyLightSources(rgb, W, H, lights) {
  if (!lightsIsActive(lights)) return rgb;
  const maxDim = Math.max(W, H);
  const aspectX = W / maxDim;
  const aspectY = H / maxDim;
  const out = new Uint8ClampedArray(rgb);
  for (const source of lights.sources) {
    if (!source || source.enabled === false) continue;
    const intensity = clamp(Number(source.intensity) || 0, 0, 100) / 100;
    const radiusNorm = clamp(Number(source.radius) || 0, 5, 100) / 100;
    if (intensity <= 0 || radiusNorm <= 0) continue;
    const feather = clamp(Number(source.feather ?? 70) || 0, 0, 100) / 100;
    const sx = clamp(Number(source.x) || 0, 0, 1);
    const sy = clamp(Number(source.y) || 0, 0, 1);
    const color = lightSourceColor(source.temperature);
    const radiusPx = radiusNorm * maxDim;
    const x0 = Math.max(0, Math.floor(sx * W - radiusPx));
    const x1 = Math.min(W - 1, Math.ceil(sx * W + radiusPx));
    const y0 = Math.max(0, Math.floor(sy * H - radiusPx));
    const y1 = Math.min(H - 1, Math.ceil(sy * H + radiusPx));
    const inner = radiusNorm * (1 - feather);
    for (let y = y0; y <= y1; y++) {
      const ny = (y + 0.5) / H;
      const dy = (ny - sy) * aspectY;
      for (let x = x0; x <= x1; x++) {
        const nx = (x + 0.5) / W;
        const dx = (nx - sx) * aspectX;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist >= radiusNorm) continue;
        let fall;
        if (feather <= 1e-6) fall = 1;
        else if (dist <= inner) fall = 1;
        else {
          const t = (dist - inner) / Math.max(1e-6, radiusNorm - inner);
          fall = 1 - t * t * (3 - 2 * t);
        }
        if (fall <= 0) continue;
        const add = intensity * 0.85 * fall;
        const i = (y * W + x) * 4;
        const r = out[i] / 255;
        const g = out[i + 1] / 255;
        const b = out[i + 2] / 255;
        const lr = color[0] * add;
        const lg = color[1] * add;
        const lb = color[2] * add;
        out[i] = (r + lr * (1 - r)) * 255;
        out[i + 1] = (g + lg * (1 - g)) * 255;
        out[i + 2] = (b + lb * (1 - b)) * 255;
        out[i + 3] = 255;
      }
    }
  }
  return out;
}

/* -------------------------------------------------------------------------
 * Full pipeline
 * ---------------------------------------------------------------------- */

export function gradePixels(sourceData, W, H, masks, state) {
  const adjust = { ...DEFAULT_ADJUST, ...(state.adjust || {}) };
  const maxDim = Math.max(W, H);
  let rgb = adjustPixels(sourceData, W, H, adjust);
  rgb = detailPixels(rgb, W, H, adjust.clarity, adjust.sharpen);
  rgb = applyToneCurve(rgb, W, H, state.curve);
  rgb = applyColorMixer(rgb, W, H, state.mixer);
  rgb = applyColorGrading(rgb, W, H, state.colorGrading);
  rgb = hdrPixels(rgb, W, H, state.effects && state.effects.hdr);

  const layers = (state.masks && state.masks.layers) || {};
  for (const role of MASK_ORDER) {
    const layer = layers[role];
    const mask = masks && masks[role];
    if (!layer || !mask || layer.enabled === false) continue;
    const opacity = clamp01((Number(layer.opacity ?? 100) || 0) / 100);
    if (opacity <= 0) continue;

    if (hasLayerTone(layer)) {
      const variant = adjustPixels(rgb, W, H, layer);
      const clarity = Number(layer.clarity) || 0;
      if (clarity) {
        const radius = Math.max(2, Math.round(maxDim * 0.005));
        const blur = boxBlurRGBA(rgb, W, H, radius, 2);
        const gain = (clarity / 100) * 1.15;
        for (let px = 0, i = 0; px < W * H; px++, i += 4) {
          const hp = luma8(rgb, i) - luma8(blur, i);
          variant[i] = clamp(variant[i] + gain * hp, 0, 255);
          variant[i + 1] = clamp(variant[i + 1] + gain * hp, 0, 255);
          variant[i + 2] = clamp(variant[i + 2] + gain * hp, 0, 255);
        }
      }
      for (let px = 0, i = 0; px < W * H; px++, i += 4) {
        const a = (mask[px] / 255) * opacity;
        if (a <= 0.0005) continue;
        rgb[i] = rgb[i] * (1 - a) + variant[i] * a;
        rgb[i + 1] = rgb[i + 1] * (1 - a) + variant[i + 1] * a;
        rgb[i + 2] = rgb[i + 2] * (1 - a) + variant[i + 2] * a;
      }
    }

    const blurStrength = Number(layer.blur) || 0;
    if (blurStrength > 0) {
      const radius = Math.max(
        1,
        Math.round((blurStrength / 100) * maxDim * 0.018)
      );
      const blurred = boxBlurRGBA(rgb, W, H, radius, 3);
      const bAlpha = opacity * Math.min(1, blurStrength / 35);
      for (let px = 0, i = 0; px < W * H; px++, i += 4) {
        const a = (mask[px] / 255) * bAlpha;
        if (a <= 0.0005) continue;
        rgb[i] = rgb[i] * (1 - a) + blurred[i] * a;
        rgb[i + 1] = rgb[i + 1] * (1 - a) + blurred[i + 1] * a;
        rgb[i + 2] = rgb[i + 2] * (1 - a) + blurred[i + 2] * a;
      }
    }
  }

  // Lens bokeh (subject-aware background blur or soft-focus whole image)
  const bokeh = state.effects && state.effects.bokeh;
  if (bokeh && bokeh.enabled && Number(bokeh.amount) > 0) {
    const amount = clamp01(Number(bokeh.amount) / 100);
    if (bokeh.mode === "background" && masks && masks.subject) {
      const radius = Math.max(1, Math.round(maxDim * 0.022 * amount));
      const blurred = boxBlurRGBA(rgb, W, H, radius, 3);
      const subject = masks.subject;
      for (let px = 0, i = 0; px < W * H; px++, i += 4) {
        const a = 1 - subject[px] / 255;
        if (a <= 0.0005) continue;
        rgb[i] = rgb[i] * (1 - a) + blurred[i] * a;
        rgb[i + 1] = rgb[i + 1] * (1 - a) + blurred[i + 1] * a;
        rgb[i + 2] = rgb[i + 2] * (1 - a) + blurred[i + 2] * a;
      }
    } else if (bokeh.mode === "whole") {
      const radius = Math.max(1, Math.round(maxDim * 0.016 * amount));
      rgb = boxBlurRGBA(rgb, W, H, radius, 3);
    }
  }

  const stretch = state.effects && state.effects.stretch;
  if (stretch && stretch.enabled) {
    rgb = stretchPixels(rgb, W, H, stretch);
  }

  rgb = applyLightSources(rgb, W, H, state.effects && state.effects.lights);
  rgb = finishPixels(rgb, W, H, adjust);
  return rgb;
}

/* Tinted mask overlay used only in the interactive preview. */
export function applyMaskOverlay(rgb, W, H, mask, color) {
  const out = new Uint8ClampedArray(rgb);
  if (!mask) return out;
  const [tr, tg, tb] = color;
  const n = W * H;
  for (let px = 0, i = 0; px < n; px++, i += 4) {
    const m = mask[px] / 255;
    const a = m * 0.46;
    const dim = 0.82 + 0.18 * m;
    out[i] = out[i] * dim * (1 - a) + tr * a;
    out[i + 1] = out[i + 1] * dim * (1 - a) + tg * a;
    out[i + 2] = out[i + 2] * dim * (1 - a) + tb * a;
    out[i + 3] = 255;
  }
  return out;
}

export function computeHistogram(rgb, W, H, bins = 128) {
  const hist = {
    r: new Float32Array(bins),
    g: new Float32Array(bins),
    b: new Float32Array(bins),
    l: new Float32Array(bins),
  };
  const n = W * H;
  const scale = (bins - 1) / 255;
  for (let px = 0, i = 0; px < n; px++, i += 4) {
    const r = rgb[i];
    const g = rgb[i + 1];
    const b = rgb[i + 2];
    hist.r[Math.round(r * scale)]++;
    hist.g[Math.round(g * scale)]++;
    hist.b[Math.round(b * scale)]++;
    hist.l[Math.round((0.2126 * r + 0.7152 * g + 0.0722 * b) * scale)]++;
  }
  return hist;
}

/* Rendering helper for small preset thumbnails. */
export function renderSmallPreview(sourceData, W, H, adjust, mixer, curve, colorGrading) {
  const merged = { ...DEFAULT_ADJUST, ...adjust };
  let out = adjustPixels(sourceData, W, H, merged);
  out = applyToneCurve(out, W, H, curve);
  out = applyColorMixer(out, W, H, mixer);
  out = applyColorGrading(out, W, H, colorGrading);
  return finishPixels(out, W, H, merged);
}

export { luma8 };
