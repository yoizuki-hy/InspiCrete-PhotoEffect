/* Quick runtime smoke test for the preview engine (node tests/engine_smoke.mjs). */
import assert from "node:assert/strict";
import * as E from "../static/js/engine.js";

const W = 96;
const H = 64;
const src = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    src[i] = Math.round((x / (W - 1)) * 255);
    src[i + 1] = Math.round((y / (H - 1)) * 255);
    src[i + 2] = Math.round((((x + y) / (W + H - 2)) * 255));
    src[i + 3] = 255;
  }
}

// Identity adjust should leave a smooth gradient nearly unchanged.
const identity = E.adjustPixels(src, W, H, E.DEFAULT_ADJUST);
let maxDiff = 0;
for (let i = 0; i < src.length; i += 4) {
  maxDiff = Math.max(maxDiff, Math.abs(identity[i] - src[i]), Math.abs(identity[i + 1] - src[i + 1]));
}
assert.ok(maxDiff <= 1, `identity diff ${maxDiff}`);

// Shadow / highlight compression: lifts the darkest pixels, rolls off the brightest,
// and leaves the default (zero) adjustment untouched.
const compressed = E.adjustPixels(src, W, H, {
  ...E.DEFAULT_ADJUST,
  shadowCompress: 80,
  highlightCompress: 80,
});
let lowBefore = 0;
let lowAfter = 0;
let highBefore = 0;
let highAfter = 0;
for (let i = 0; i < src.length; i += 4) {
  const luma = 0.2126 * src[i] + 0.7152 * src[i + 1] + 0.0722 * src[i + 2];
  if (luma < 24) {
    lowBefore += luma;
    lowAfter += 0.2126 * compressed[i] + 0.7152 * compressed[i + 1] + 0.0722 * compressed[i + 2];
  } else if (luma > 232) {
    highBefore += luma;
    highAfter += 0.2126 * compressed[i] + 0.7152 * compressed[i + 1] + 0.0722 * compressed[i + 2];
  }
}
assert.ok(lowAfter > lowBefore, "shadow compression should lift deep shadows");
assert.ok(highAfter < highBefore, "highlight compression should roll off bright highlights");
assert.equal(E.DEFAULT_ADJUST.shadowCompress, 0);
assert.equal(E.DEFAULT_ADJUST.highlightCompress, 0);

// Box blur keeps dimensions and alpha.
const blurred = E.boxBlurRGBA(src, W, H, 3, 2);
assert.equal(blurred.length, src.length);
assert.equal(blurred[3], 255);

const subject = new Uint8Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) subject[y * W + x] = x > W / 2 ? 255 : 0;
const masks = { subject, background: subject.map((v) => 255 - v) };

const state = {
  adjust: {
    ...E.DEFAULT_ADJUST,
    exposure: 0.22,
    contrast: 18,
    highlights: -25,
    shadows: 20,
    temperature: 14,
    vibrance: 16,
    clarity: 22,
    sharpen: 14,
    fade: 8,
    grain: 18,
    vignette: 22,
  },
  masks: {
    layers: {
      subject: { ...E.DEFAULT_LAYER, exposure: 0.1, clarity: 18 },
      background: { ...E.DEFAULT_LAYER, exposure: -0.2, saturation: -20, blur: 60 },
    },
  },
  effects: {
    bokeh: { enabled: true, amount: 32, mode: "background" },
    stretch: { enabled: false, amount: 30, length: 40, angle: 20, anchor: 40, mode: "oneway" },
  },
};

const graded = E.gradePixels(src, W, H, masks, state);
assert.equal(graded.length, src.length);
assert.equal(graded[3], 255);
const hist = E.computeHistogram(graded, W, H, 128);
assert.equal(hist.r.length, 128);
assert.ok(hist.l.reduce((a, b) => a + b, 0) === W * H);

// Stretch modes.
const sortSrc = new Uint8ClampedArray(src);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    // Non-monotonic luminance so sorting is visible.
    sortSrc[i] = (x * 37 + y * 91 + ((x * y) % 53) * 5) % 256;
    sortSrc[i + 1] = (x * 13 + y * 57 + ((x + y) % 17) * 9) % 256;
    sortSrc[i + 2] = (x * 7 + y * 23) % 256;
  }
}
for (const mode of ["oneway", "twoway", "sort"]) {
  const input = mode === "sort" ? sortSrc : src;
  const out = E.stretchPixels(input, W, H, {
    enabled: true,
    amount: 80,
    length: 60,
    angle: mode === "sort" ? 0 : 35,
    anchor: 45,
    mode,
  });
  assert.equal(out.length, src.length);
  let changed = 0;
  for (let i = 0; i < input.length; i += 4) if (out[i] !== input[i] || out[i + 1] !== input[i + 1]) changed++;
  assert.ok(changed > 0, `stretch ${mode} did nothing`);
}

const overlay = E.applyMaskOverlay(src, W, H, subject, [135, 100, 230]);
assert.equal(overlay.length, src.length);

// Lightroom-style color mixer: greys stay neutral, pure red responds to each mode.
const primaries = new Uint8ClampedArray([
  255, 0, 0, 255, // pure red
  0, 255, 0, 255, // pure green
  0, 0, 255, 255, // pure blue
  128, 128, 128, 255, // neutral grey
]);
const noMixer = E.applyColorMixer(primaries, 4, 1, E.DEFAULT_MIXER);
assert.equal(noMixer, primaries, "zero mixer should be a no-op without copying");
assert.equal(E.mixerIsActive(E.DEFAULT_MIXER), false);
const desatRed = E.applyColorMixer(primaries, 4, 1, {
  ...E.DEFAULT_MIXER,
  saturation: { ...E.DEFAULT_MIXER.saturation, red: -100 },
});
assert.equal(E.mixerIsActive({ saturation: { red: -100 } }), true);
assert.equal(desatRed[0], desatRed[1], "saturation -100 on red should desaturate it");
assert.equal(desatRed[1], desatRed[2], "saturation -100 on red should desaturate it");
const lightRed = E.applyColorMixer(primaries, 4, 1, {
  ...E.DEFAULT_MIXER,
  luminance: { ...E.DEFAULT_MIXER.luminance, red: 100 },
});
assert.ok(lightRed[1] > 0 && lightRed[2] > 0, "luminance +100 should lift red toward pink");
assert.deepEqual(Array.from(lightRed.slice(12, 16)), [128, 128, 128, 255], "grey must stay grey");
const hueRed = E.applyColorMixer(primaries, 4, 1, {
  ...E.DEFAULT_MIXER,
  hue: { ...E.DEFAULT_MIXER.hue, red: 100 },
});
assert.ok(hueRed[1] > 0, "red hue +100 should rotate toward orange");
const mixedRed = E.gradePixels(primaries, 4, 1, null, {
  adjust: E.DEFAULT_ADJUST,
  effects: E.DEFAULT_EFFECTS,
  masks: { layers: {} },
  mixer: { ...E.DEFAULT_MIXER, hue: { ...E.DEFAULT_MIXER.hue, red: 80 } },
});
assert.ok(mixedRed[1] > 0, "gradePixels did not apply the color mixer");

// A manual mask layer participates in the local-adjustment pass.
const manualMask = new Uint8Array(W * H).fill(255);
const manualOut = E.gradePixels(src, W, H, { manual: manualMask }, {
  adjust: E.DEFAULT_ADJUST,
  effects: E.DEFAULT_EFFECTS,
  masks: { layers: { manual: { ...E.DEFAULT_LAYER, exposure: 0.6 } } },
  mixer: E.DEFAULT_MIXER,
});
const baseline = E.adjustPixels(src, W, H, E.DEFAULT_ADJUST);
assert.ok(manualOut[40] > baseline[40], "manual mask local exposure was not applied");

const preview = E.renderSmallPreview(src, W, H, { exposure: 0.3, saturation: -40 });
assert.equal(preview.length, src.length);

// Tone curve: identity stays flat, an S-curve lifts highlights and deepens shadows.
assert.equal(E.curveIsActive(E.DEFAULT_CURVE), false);
const sCurve = {
  ...E.DEFAULT_CURVE,
  rgb: [
    [0, 0],
    [64, 34],
    [192, 224],
    [255, 255],
  ],
};
assert.equal(E.curveIsActive(sCurve), true);
const curveLut = E.curveLut(sCurve.rgb);
assert.ok(curveLut[64] < 64, "tone curve should deepen low tones");
assert.ok(curveLut[192] > 192, "tone curve should lift highlights");
const curveOut = E.applyToneCurve(src, W, H, sCurve);
assert.notDeepEqual(Array.from(curveOut), Array.from(src));
assert.equal(E.curveChannelIsActive(sCurve.red), false);

// Color grading: off at defaults, tints shadows and lifts highlights when active.
assert.equal(E.colorGradingIsActive(E.DEFAULT_COLOR_GRADING), false);
const grading = {
  ...E.DEFAULT_COLOR_GRADING,
  shadows: { ...E.DEFAULT_COLOR_GRADING.shadows, hue: 220, saturation: 60, luminance: 10 },
  highlights: { ...E.DEFAULT_COLOR_GRADING.highlights, hue: 40, saturation: 55, luminance: 12 },
};
assert.equal(E.colorGradingIsActive(grading), true);
const gradedLook = E.applyColorGrading(src, W, H, grading);
assert.notDeepEqual(Array.from(gradedLook), Array.from(src));
const combinedLook = E.gradePixels(src, W, H, null, {
  adjust: E.DEFAULT_ADJUST,
  effects: E.DEFAULT_EFFECTS,
  masks: { layers: {} },
  mixer: E.DEFAULT_MIXER,
  curve: sCurve,
  colorGrading: grading,
});
assert.notDeepEqual(Array.from(combinedLook), Array.from(src));

const previewCurved = E.renderSmallPreview(src, W, H, { exposure: 0.2 }, null, sCurve, grading);
assert.equal(previewCurved.length, src.length);

// HDR: off at defaults, active when enabled, and stronger at higher amounts.
assert.equal(E.hdrIsActive(E.DEFAULT_EFFECTS.hdr), false);
const hdrOut = E.hdrPixels(src, W, H, {
  enabled: true,
  amount: 65,
  radius: 50,
  saturation: 25,
});
assert.notDeepEqual(Array.from(hdrOut), Array.from(src));

// Add-light-source effect: screen-blends a warm luminous spot at its position.
const lightsOff = { sources: [] };
assert.equal(E.lightsIsActive(lightsOff), false);
const lightState = {
  sources: [
    {
      id: "light-1",
      x: 0.5,
      y: 0.5,
      radius: 45,
      intensity: 70,
      temperature: 20,
      feather: 70,
      enabled: true,
    },
  ],
};
assert.equal(E.lightsIsActive(lightState), true);
const litOut = E.applyLightSources(src, W, H, lightState);
assert.notDeepEqual(Array.from(litOut), Array.from(src));
const center = (Math.floor(H / 2) * W + Math.floor(W / 2)) * 4;
assert.ok(litOut[center] > src[center], "light source should brighten its center");
assert.ok(E.lightSourceColor(40)[0] >= E.lightSourceColor(-40)[0]);

const effectsLook = E.gradePixels(src, W, H, null, {
  adjust: E.DEFAULT_ADJUST,
  effects: {
    ...E.DEFAULT_EFFECTS,
    hdr: { enabled: true, amount: 60, radius: 50, saturation: 25 },
    lights: lightState,
  },
  masks: { layers: {} },
  mixer: E.DEFAULT_MIXER,
  curve: sCurve,
  colorGrading: grading,
});
assert.notDeepEqual(Array.from(effectsLook), Array.from(combinedLook));

console.log("engine smoke test: OK");
