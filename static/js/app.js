/* ==========================================================================
 * InspiCrete PhotoEffect · v27.0101 -Alvin
 * Material You 3 photo studio — front-end application
 * ========================================================================== */

import {
  PRESETS,
  PRESET_CATEGORIES,
  AI_LOOKS,
  MASK_RECIPES,
  STACK_MODES,
} from "./presets.js";
import * as Engine from "./engine.js";
import {
  LANGUAGES,
  getLanguage,
  initI18n,
  isSupportedLanguage,
  setLanguage,
  t,
} from "./i18n.js";

initI18n();

const VERSION = "v27.0101 -Alvin";
const RENDER_MAX = 1400;
const MAX_STACK = 12;
const LS_THEME = "inspicrete.theme.v1";
const LS_ACTIVE = "inspicrete.active.v1";
const LS_CUSTOM = "inspicrete.customPresets.v1";
const LS_IMPORT_SKIP = "inspicrete.importSkipMasks.v1";

const $ = (id) => document.getElementById(id);

const els = {
  undoBtn: $("undoBtn"),
  redoBtn: $("redoBtn"),
  copySettingsBtn: $("copySettingsBtn"),
  pasteSettingsBtn: $("pasteSettingsBtn"),
  importBtn: $("importBtn"),
  exportBtn: $("exportBtn"),
  themeBtn: $("themeBtn"),
  languageBtn: $("languageBtn"),
  fileInput: $("fileInput"),
  app: $("app"),
  railItems: Array.from(document.querySelectorAll(".rail-item[data-tab]")),
  panels: Array.from(document.querySelectorAll(".tab-panel")),
  stageTitle: $("stageTitle"),
  stageSub: $("stageSub"),
  stageChip: $("stageChip"),
  stageChipText: $("stageChipText"),
  stageIcon: $("stageIcon"),
  stageViewport: $("stageViewport"),
  canvasShell: $("canvasShell"),
  photoCanvas: $("photoCanvas"),
  compareLine: $("compareLine"),
  maskFloat: $("maskFloat"),
  maskFloatIcon: $("maskFloatIcon"),
  maskFloatText: $("maskFloatText"),
  paintLayer: $("paintLayer"),
  brushCursor: $("brushCursor"),
  lightLayer: $("lightLayer"),
  originalBtn: $("originalBtn"),
  splitBtn: $("splitBtn"),
  zoomOutBtn: $("zoomOutBtn"),
  zoomInBtn: $("zoomInBtn"),
  zoomLabel: $("zoomLabel"),
  emptyState: $("emptyState"),
  emptyImportBtn: $("emptyImportBtn"),
  stageLoader: $("stageLoader"),
  stageLoaderTitle: $("stageLoaderTitle"),
  stageLoaderSub: $("stageLoaderSub"),
  filmTrack: $("filmTrack"),
  photoCount: $("photoCount"),
  inspector: $("inspector"),
  inspectorEmpty: $("inspectorEmpty"),
  inspectorScroll: $("inspectorScroll"),
  panelTitle: $("panelTitle"),
  panelSubtitle: $("panelSubtitle"),
  resetTabBtn: $("resetTabBtn"),
  histogramCanvas: $("histogramCanvas"),
  histogramStage: $("histogramStage"),
  histogramShadowHandle: $("histogramShadowHandle"),
  histogramHighlightHandle: $("histogramHighlightHandle"),
  histogramDragBubble: $("histogramDragBubble"),
  histShadowValue: $("histShadowValue"),
  histHighlightValue: $("histHighlightValue"),
  currentPresetName: $("currentPresetName"),
  browsePresetsBtn: $("browsePresetsBtn"),
  developGroups: $("developGroups"),
  overlaySwitch: $("overlaySwitch"),
  maskModeSeg: $("maskModeSeg"),
  aiCta: $("aiCta"),
  aiCtaIcon: $("aiCtaIcon"),
  aiCtaTitle: $("aiCtaTitle"),
  aiCtaDesc: $("aiCtaDesc"),
  aiCtaBtn: $("aiCtaBtn"),
  manualTools: $("manualTools"),
  maskList: $("maskList"),
  maskPanelNote: $("maskPanelNote"),
  presetCats: $("presetCats"),
  presetGrid: $("presetGrid"),
  savePresetBtn: $("savePresetBtn"),
  bokehSwitch: $("bokehSwitch"),
  bokehMode: $("bokehMode"),
  bokehSliders: $("bokehSliders"),
  bokehCard: $("bokehCard"),
  hdrSwitch: $("hdrSwitch"),
  hdrSliders: $("hdrSliders"),
  hdrCard: $("hdrCard"),
  addLightBtn: $("addLightBtn"),
  lightList: $("lightList"),
  stretchSwitch: $("stretchSwitch"),
  stretchMode: $("stretchMode"),
  stretchSliders: $("stretchSliders"),
  stretchCard: $("stretchCard"),
  stretchArrow: $("stretchArrow"),
  stretchAngleText: $("stretchAngleText"),
  stackPicker: $("stackPicker"),
  stackCount: $("stackCount"),
  stackAllBtn: $("stackAllBtn"),
  stackAllLabel: $("stackAllLabel"),
  stackModes: $("stackModes"),
  alignSwitch: $("alignSwitch"),
  stackRunBtn: $("stackRunBtn"),
  stackHint: $("stackHint"),
  shortcutsBtn: $("shortcutsBtn"),
  aboutBtn: $("aboutBtn"),
  importDialog: $("importDialog"),
  skipMasksSwitch: $("skipMasksSwitch"),
  importSkipNote: $("importSkipNote"),
  importCancel: $("importCancel"),
  importChooseBtn: $("importChooseBtn"),
  exportDialog: $("exportDialog"),
  exportThumb: $("exportThumb"),
  exportName: $("exportName"),
  exportDims: $("exportDims"),
  exportFormat: $("exportFormat"),
  exportQuality: $("exportQuality"),
  qualityField: $("qualityField"),
  exportQualityValue: $("exportQualityValue"),
  exportSize: $("exportSize"),
  exportSizeNote: $("exportSizeNote"),
  exportCancel: $("exportCancel"),
  exportConfirm: $("exportConfirm"),
  exportConfirmLabel: $("exportConfirmLabel"),
  themeDialog: $("themeDialog"),
  languageDialog: $("languageDialog"),
  languageList: $("languageList"),
  languageClose: $("languageClose"),
  themeMode: $("themeMode"),
  seedGrid: $("seedGrid"),
  openShortcutsFromTheme: $("openShortcutsFromTheme"),
  openAboutFromTheme: $("openAboutFromTheme"),
  themeDone: $("themeDone"),
  presetDialog: $("presetDialog"),
  presetNameInput: $("presetNameInput"),
  presetSaveHint: $("presetSaveHint"),
  presetCancel: $("presetCancel"),
  presetSaveBtn: $("presetSaveBtn"),
  aboutDialog: $("aboutDialog"),
  aboutClose: $("aboutClose"),
  shortcutsDialog: $("shortcutsDialog"),
  shortcutsClose: $("shortcutsClose"),
  confirmDialog: $("confirmDialog"),
  confirmTitle: $("confirmTitle"),
  confirmCopy: $("confirmCopy"),
  confirmCancel: $("confirmCancel"),
  confirmOk: $("confirmOk"),
  busyOverlay: $("busyOverlay"),
  busyTitle: $("busyTitle"),
  busySub: $("busySub"),
  dropOverlay: $("dropOverlay"),
  snackbar: $("snackbar"),
  snackbarIcon: $("snackbarIcon"),
  snackbarText: $("snackbarText"),
  snackbarAction: $("snackbarAction"),
};

const app = {
  photos: [],
  activeId: null,
  activeTab: "develop",
  cache: null,
  cacheToken: 0,
  selectToken: 0,
  selectingId: null,
  history: { stack: [], index: -1 },
  historyTimer: null,
  renderQueued: false,
  renderTimer: null,
  graded: null,
  importing: false,
  importSkipMasks: false,
  generatingMasks: false,
  maskMode: "ai",
  manualTool: "brush",
  brushSize: 60,
  brushHardness: 50,
  painting: null,
  paintRaf: null,
  manualSaveQueue: { pending: null, running: false },
  stacking: false,
  exporting: false,
  stackPick: new Set(),
  stackMode: "average",
  stackAlign: true,
  presetCategory: "all",
  mixerMode: "hue",
  mixerRefs: new Map(),
  curveChannel: "rgb",
  curveDrag: null,
  colorGradingRange: "shadows",
  gradingRefs: {},
  gradingWheelDrag: null,
  histogramDrag: null,
  histogramHandleDrag: null,
  histogramBubbleTimer: null,
  lightSelectedId: null,
  lightRefs: {},
  lightDrag: null,
  settingsClipboard: null,
  customPresets: [],
  presetThumbs: new Map(),
  sliders: { develop: new Map(), bokeh: new Map(), stretch: new Map(), hdr: new Map() },
  stretchRefs: {},
  zoom: 1,
  panX: 0,
  panY: 0,
  showOriginal: false,
  split: { enabled: false, x: 0.5 },
  theme: { mode: "light", seed: "violet" },
  resolvedTheme: "light",
  overlayColor: [103, 80, 164],
  lastExport: { format: "jpeg", quality: 92, size: "original" },
  confirmHandler: null,
  saveTimer: null,
  dirtySaves: new Set(),
  layoutRaf: null,
  splitDragging: false,
  panning: null,
  snackbarTimer: null,
};

/* ==========================================================================
 * Small utilities
 * ========================================================================== */

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function clamp(value, min, max) {
  return value < min ? min : value > max ? max : value;
}

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function formatSignedInt(value) {
  const v = Math.round(Number(value) || 0);
  return v > 0 ? `+${v}` : `${v}`;
}

function formatEv(value) {
  const v = Number(value) || 0;
  const text = v.toFixed(2);
  return v > 0.0001 ? `+${text}` : text;
}

function formatPercent(value) {
  return `${Math.round(Number(value) || 0)}%`;
}

function formatAngle(value) {
  return `${Math.round(Number(value) || 0)}°`;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`无法载入资源：${src}`));
    img.src = src;
  });
}

function getActive() {
  return app.photos.find((p) => p.id === app.activeId) || null;
}

function getState() {
  const photo = getActive();
  return photo ? photo.state : null;
}

function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function fireChange() {
  if (app.activeId) scheduleSaveState();
}

/* ==========================================================================
 * Theme engine (Material You 3 tonal roles)
 * ========================================================================== */

const THEME_SEEDS = [
  { id: "violet", name: "紫罗兰", hue: 268 },
  { id: "indigo", name: "靛蓝", hue: 231 },
  { id: "teal", name: "青碧", hue: 172 },
  { id: "amber", name: "琥珀", hue: 32 },
  { id: "rose", name: "蔷薇", hue: 338 },
  { id: "forest", name: "松绿", hue: 134 },
];

function hsl(h, s, l, a = 1) {
  const hue = ((Number(h) % 360) + 360) % 360;
  return a >= 1 ? `hsl(${hue} ${s}% ${l}%)` : `hsl(${hue} ${s}% ${l}% / ${a})`;
}

function hslToRgb(h, s, l) {
  const hue = (((h % 360) + 360) % 360) / 360;
  const sat = clamp(s, 0, 100) / 100;
  const light = clamp(l, 0, 100) / 100;
  if (sat === 0) {
    const v = Math.round(light * 255);
    return [v, v, v];
  }
  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;
  const hue2rgb = (t) => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return [
    Math.round(hue2rgb(hue + 1 / 3) * 255),
    Math.round(hue2rgb(hue) * 255),
    Math.round(hue2rgb(hue - 1 / 3) * 255),
  ];
}

function buildPalette(seed, mode) {
  const h = seed.hue;
  const h2 = (h + 58) % 360;
  const h3 = (h + 56) % 360;
  const dark = mode === "dark";
  if (!dark) {
    return {
      "--md-primary": hsl(h, 50, 42),
      "--md-on-primary": "#ffffff",
      "--md-primary-container": hsl(h, 78, 90),
      "--md-on-primary-container": hsl(h, 65, 15),
      "--md-secondary": hsl(h, 22, 42),
      "--md-on-secondary": "#ffffff",
      "--md-secondary-container": hsl(h, 31, 89),
      "--md-on-secondary-container": hsl(h, 28, 17),
      "--md-tertiary": hsl(h2, 42, 42),
      "--md-on-tertiary": "#ffffff",
      "--md-tertiary-container": hsl(h2, 64, 91),
      "--md-on-tertiary-container": hsl(h2, 55, 16),
      "--md-surface": hsl(h, 44, 98.2),
      "--md-on-surface": hsl(h, 24, 11),
      "--md-surface-variant": hsl(h, 22, 90),
      "--md-on-surface-variant": hsl(h, 12, 36),
      "--md-outline": hsl(h, 10, 50),
      "--md-outline-variant": hsl(h, 18, 82),
      "--md-surface-container-lowest": "#ffffff",
      "--md-surface-container-low": hsl(h, 42, 96.4),
      "--md-surface-container": hsl(h, 36, 93.9),
      "--md-surface-container-high": hsl(h, 32, 90.8),
      "--md-surface-container-highest": hsl(h, 28, 87.8),
      "--md-surface-dim": hsl(h, 22, 86.8),
      "--md-surface-bright": hsl(h, 42, 99),
      "--md-inverse-surface": hsl(h, 14, 20),
      "--md-inverse-on-surface": hsl(h, 30, 95),
      "--md-inverse-primary": hsl(h, 65, 80),
      "--brand-a": hsl(h, 52, 43),
      "--brand-b": hsl(h, 58, 66),
      "--brand-c": hsl(h3, 60, 79),
      "--hist-bg": hsl(h, 26, 10.5),
      "--overlay-rgb": (() => {
        const c = hslToRgb(h, 72, 62);
        return `${c[0]}, ${c[1]}, ${c[2]}`;
      })(),
      overlay: (() => {
        const c = hslToRgb(h, 72, 62);
        return c;
      })(),
      surface: hsl(h, 44, 98.2),
    };
  }
  return {
    "--md-primary": hsl(h, 68, 80),
    "--md-on-primary": hsl(h, 60, 18),
    "--md-primary-container": hsl(h, 48, 30),
    "--md-on-primary-container": hsl(h, 82, 90),
    "--md-secondary": hsl(h, 30, 78),
    "--md-on-secondary": hsl(h, 30, 20),
    "--md-secondary-container": hsl(h, 26, 28),
    "--md-on-secondary-container": hsl(h, 40, 90),
    "--md-tertiary": hsl(h2, 58, 80),
    "--md-on-tertiary": hsl(h2, 50, 19),
    "--md-tertiary-container": hsl(h2, 38, 28),
    "--md-on-tertiary-container": hsl(h2, 75, 90),
    "--md-surface": hsl(h, 20, 7),
    "--md-on-surface": hsl(h, 22, 92),
    "--md-surface-variant": hsl(h, 12, 26),
    "--md-on-surface-variant": hsl(h, 14, 78),
    "--md-outline": hsl(h, 10, 60),
    "--md-outline-variant": hsl(h, 14, 28),
    "--md-surface-container-lowest": hsl(h, 24, 5),
    "--md-surface-container-low": hsl(h, 20, 9.6),
    "--md-surface-container": hsl(h, 20, 12),
    "--md-surface-container-high": hsl(h, 18, 16),
    "--md-surface-container-highest": hsl(h, 16, 20),
    "--md-surface-dim": hsl(h, 18, 6),
    "--md-surface-bright": hsl(h, 20, 19),
    "--md-inverse-surface": hsl(h, 20, 92),
    "--md-inverse-on-surface": hsl(h, 20, 12),
    "--md-inverse-primary": hsl(h, 55, 40),
    "--brand-a": hsl(h, 52, 54),
    "--brand-b": hsl(h, 58, 68),
    "--brand-c": hsl(h3, 56, 72),
    "--hist-bg": hsl(h, 20, 12.5),
    "--overlay-rgb": (() => {
      const c = hslToRgb(h, 76, 68);
      return `${c[0]}, ${c[1]}, ${c[2]}`;
    })(),
    overlay: (() => {
      const c = hslToRgb(h, 76, 68);
      return c;
    })(),
    surface: hsl(h, 20, 7),
  };
}

function readStoredTheme() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_THEME) || "null");
    if (raw && typeof raw === "object") {
      const seed = THEME_SEEDS.find((s) => s.id === raw.seed) || THEME_SEEDS[0];
      const mode = ["light", "dark", "system"].includes(raw.mode) ? raw.mode : "light";
      return { mode, seed: seed.id };
    }
  } catch (err) {
    /* ignore */
  }
  return { mode: "light", seed: "violet" };
}

function applyTheme() {
  const seed = THEME_SEEDS.find((s) => s.id === app.theme.seed) || THEME_SEEDS[0];
  const systemDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = app.theme.mode === "system" ? (systemDark ? "dark" : "light") : app.theme.mode;
  const palette = buildPalette(seed, resolved);
  const root = document.documentElement;
  for (const [key, value] of Object.entries(palette)) {
    if (!key.startsWith("--")) continue;
    root.style.setProperty(key, value);
  }
  app.resolvedTheme = resolved;
  app.overlayColor = palette.overlay;
  root.style.colorScheme = resolved;
  root.dataset.theme = resolved;
  root.dataset.seed = seed.id;
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", palette.surface);
  try {
    localStorage.setItem(LS_THEME, JSON.stringify(app.theme));
  } catch (err) {
    /* ignore */
  }
  renderThemeDialogState();
  if (app.cache && app.cache.graded) {
    paintDisplay();
    updateHistogram();
  }
}

function seedGradient(seed) {
  const h = seed.hue;
  return `radial-gradient(circle at 30% 25%, ${hsl(h, 82, 80)}, ${hsl(h, 58, 53)} 58%, ${hsl(
    h + 46,
    52,
    38
  )})`;
}

function buildSeedGrid() {
  clearNode(els.seedGrid);
  for (const seed of THEME_SEEDS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seed";
    btn.dataset.seed = seed.id;
    btn.setAttribute("aria-label", `主题色：${seed.name}`);
    btn.innerHTML = `<span class="seed-dot" style="--seed-grad:${seedGradient(seed)}"><span class="seed-check"><span class="ms">check</span></span></span><span>${escapeHtml(
      seed.name
    )}</span>`;
    btn.addEventListener("click", () => {
      app.theme.seed = seed.id;
      applyTheme();
    });
    els.seedGrid.appendChild(btn);
  }
}

function renderThemeDialogState() {
  if (!els.themeMode) return;
  for (const btn of els.themeMode.querySelectorAll(".seg-btn")) {
    const selected = btn.dataset.value === app.theme.mode;
    btn.classList.toggle("is-selected", selected);
    btn.setAttribute("aria-checked", selected ? "true" : "false");
  }
  if (els.seedGrid) {
    for (const btn of els.seedGrid.querySelectorAll(".seed")) {
      btn.classList.toggle("is-selected", btn.dataset.seed === app.theme.seed);
    }
  }
}

/* ==========================================================================
 * Snackbar, busy overlay, ripple, API
 * ========================================================================== */

function toast(message, options = {}) {
  const {
    icon = "check_circle",
    action = null,
    onAction = null,
    duration = 3600,
  } = options;
  clearTimeout(app.snackbarTimer);
  els.snackbarIcon.textContent = icon;
  els.snackbarText.textContent = message;
  if (action) {
    els.snackbarAction.hidden = false;
    els.snackbarAction.textContent = action;
    els.snackbarAction.onclick = () => {
      hideSnackbar();
      if (typeof onAction === "function") onAction();
    };
  } else {
    els.snackbarAction.hidden = true;
    els.snackbarAction.onclick = null;
  }
  els.snackbar.classList.add("is-visible");
  app.snackbarTimer = setTimeout(hideSnackbar, duration + (action ? 2400 : 0));
}

function hideSnackbar() {
  els.snackbar.classList.remove("is-visible");
}

function showBusy(title, subtitle) {
  els.busyTitle.textContent = title;
  els.busySub.textContent = subtitle || "";
  els.busyOverlay.hidden = false;
}

function updateBusy(title, subtitle) {
  els.busyTitle.textContent = title;
  if (subtitle !== undefined) els.busySub.textContent = subtitle;
}

function hideBusy() {
  els.busyOverlay.hidden = true;
}

function showStageLoader(title, subtitle) {
  els.stageLoaderTitle.textContent = title;
  els.stageLoaderSub.textContent = subtitle || "";
  els.stageLoader.hidden = false;
}

function hideStageLoader() {
  els.stageLoader.hidden = true;
}

async function api(url, options = {}) {
  const response = await fetch(url, options);
  const type = response.headers.get("content-type") || "";
  if (type.includes("application/json")) {
    let data = null;
    try {
      data = await response.json();
    } catch (err) {
      throw new Error(`服务器返回了无法解析的数据（${response.status}）`);
    }
    if (!response.ok || data.ok === false) {
      throw new Error(data.error || `请求失败（${response.status}）`);
    }
    return data;
  }
  if (!response.ok) throw new Error(`请求失败（${response.status}）`);
  return response;
}

function installRipples() {
  const selector =
    ".btn, .icon-btn, .rail-item, .chip, .seg-btn, .recipe-chip, .film-tile, .film-add, .preset-card, .stack-photo, .stack-mode, .seed, .zoom-label, .zoom-control .icon-btn";
  document.addEventListener("pointerdown", (event) => {
    const target = event.target.closest(selector);
    if (!target || target.disabled) return;
    const rect = target.getBoundingClientRect();
    const diameter = Math.max(rect.width, rect.height) * 2.1;
    const ripple = document.createElement("span");
    ripple.className = "ripple";
    ripple.style.width = `${diameter}px`;
    ripple.style.height = `${diameter}px`;
    ripple.style.left = `${event.clientX - rect.left}px`;
    ripple.style.top = `${event.clientY - rect.top}px`;
    if (getComputedStyle(target).position === "static") target.style.position = "relative";
    target.appendChild(ripple);
    setTimeout(() => ripple.remove(), 620);
  });
}

/* ==========================================================================
 * Edit state, history and persistence
 * ========================================================================== */

const MAX_LIGHTS = 4;

function mergeHdr(raw) {
  const defaults = Engine.DEFAULT_EFFECTS.hdr;
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    enabled: src.enabled === true,
    amount: clamp(finiteOr(src.amount, defaults.amount), 0, 100),
    radius: clamp(finiteOr(src.radius, defaults.radius), 0, 100),
    saturation: clamp(finiteOr(src.saturation, defaults.saturation), 0, 100),
  };
}

function mergeLights(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const list = Array.isArray(src.sources) ? src.sources : Array.isArray(raw) ? raw : [];
  const seen = new Set();
  const sources = [];
  list.slice(0, MAX_LIGHTS).forEach((item, index) => {
    const value = item && typeof item === "object" ? item : {};
    let id = typeof value.id === "string" && value.id.trim() ? value.id.trim() : `light-${index}`;
    if (seen.has(id)) id = `${id}-${index}`;
    seen.add(id);
    sources.push({
      id,
      x: clamp(finiteOr(value.x, 0.5), 0, 1),
      y: clamp(finiteOr(value.y, 0.35), 0, 1),
      radius: clamp(finiteOr(value.radius, 45), 5, 100),
      intensity: clamp(finiteOr(value.intensity, 60), 0, 100),
      temperature: clamp(finiteOr(value.temperature, 15), -100, 100),
      feather: clamp(finiteOr(value.feather, 70), 0, 100),
      enabled: value.enabled !== false,
    });
  });
  return { sources };
}

function mergeEffects(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const defaults = Engine.DEFAULT_EFFECTS;
  return {
    bokeh: { ...defaults.bokeh, ...(src.bokeh || {}) },
    stretch: { ...defaults.stretch, ...(src.stretch || {}) },
    hdr: mergeHdr(src.hdr),
    lights: mergeLights(src.lights),
  };
}

function defaultEffects() {
  return mergeEffects(null);
}

function mergeMixer(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  return {
    hue: { ...Engine.DEFAULT_MIXER.hue, ...(src.hue || {}) },
    saturation: { ...Engine.DEFAULT_MIXER.saturation, ...(src.saturation || {}) },
    luminance: { ...Engine.DEFAULT_MIXER.luminance, ...(src.luminance || {}) },
  };
}

function defaultMixer() {
  return mergeMixer(null);
}

function finiteOr(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function mergeCurve(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const out = {};
  for (const channel of Engine.CURVE_CHANNELS) {
    out[channel] = Engine.normalizeCurvePoints(src[channel]).map((p) => [p[0], p[1]]);
  }
  return out;
}

function defaultCurve() {
  return mergeCurve(null);
}

function mergeColorGrading(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const defaults = Engine.DEFAULT_COLOR_GRADING;
  const out = {};
  for (const key of Engine.GRADING_RANGE_KEYS) {
    const base = defaults[key];
    const r = src[key] && typeof src[key] === "object" ? src[key] : {};
    out[key] = {
      hue: clamp(finiteOr(r.hue, base.hue), 0, 360),
      saturation: clamp(finiteOr(r.saturation, base.saturation), 0, 100),
      luminance: clamp(finiteOr(r.luminance, base.luminance), -100, 100),
    };
  }
  out.blending = clamp(finiteOr(src.blending, defaults.blending), 0, 100);
  out.balance = clamp(finiteOr(src.balance, defaults.balance), -100, 100);
  return out;
}

function defaultColorGrading() {
  return mergeColorGrading(null);
}

function ensurePhotoState(photo) {
  const raw = photo.state && typeof photo.state === "object" ? photo.state : {};
  const rawMasks = raw.masks && typeof raw.masks === "object" ? raw.masks : {};
  const rawLayers = rawMasks.layers && typeof rawMasks.layers === "object" ? rawMasks.layers : {};
  const state = {
    adjust: { ...Engine.DEFAULT_ADJUST, ...(raw.adjust || {}) },
    effects: mergeEffects(raw.effects),
    mixer: mergeMixer(raw.mixer),
    curve: mergeCurve(raw.curve),
    colorGrading: mergeColorGrading(raw.colorGrading),
    masks: {
      layers: {},
      selected: rawMasks.selected || null,
      overlayShow: rawMasks.overlayShow !== false,
    },
    presetId: typeof raw.presetId === "string" ? raw.presetId : "original",
    presetName: typeof raw.presetName === "string" ? raw.presetName : "原片",
  };
  for (const mask of photo.masks || []) {
    const role = mask.role;
    state.masks.layers[role] = {
      ...Engine.DEFAULT_LAYER,
      ...(rawLayers[role] || {}),
    };
  }
  if (!state.masks.selected || !state.masks.layers[state.masks.selected]) {
    state.masks.selected = (photo.masks && photo.masks[0] && photo.masks[0].role) || null;
  }
  photo.state = state;
  return state;
}

function normalizeAllPhotos(photos) {
  app.photos = (photos || []).map((photo) => {
    const p = { ...photo, masks: (photo.masks || []).map((m) => ({ ...m })) };
    ensurePhotoState(p);
    return p;
  });
}

function editSnapshot() {
  const st = getState();
  if (!st) return "null";
  return JSON.stringify({
    adjust: st.adjust,
    mixer: st.mixer,
    curve: st.curve,
    colorGrading: st.colorGrading,
    effects: st.effects,
    layers: st.masks.layers,
    presetId: st.presetId,
    presetName: st.presetName,
  });
}

function resetHistory() {
  clearTimeout(app.historyTimer);
  app.history = { stack: [editSnapshot()], index: 0 };
  updateHistoryButtons();
}

function commitHistory() {
  const st = getState();
  if (!st) return;
  clearTimeout(app.historyTimer);
  app.historyTimer = null;
  const snap = editSnapshot();
  if (app.history.index >= 0 && app.history.stack[app.history.index] === snap) {
    updateHistoryButtons();
    return;
  }
  app.history.stack = app.history.stack.slice(0, app.history.index + 1);
  app.history.stack.push(snap);
  if (app.history.stack.length > 70) app.history.stack.shift();
  app.history.index = app.history.stack.length - 1;
  updateHistoryButtons();
}

function scheduleHistoryCommit() {
  clearTimeout(app.historyTimer);
  app.historyTimer = setTimeout(() => {
    app.historyTimer = null;
    commitHistory();
  }, 700);
}

function updateHistoryButtons() {
  const canUndo = app.history.index > 0;
  const canRedo = app.history.index >= 0 && app.history.index < app.history.stack.length - 1;
  els.undoBtn.disabled = !canUndo;
  els.redoBtn.disabled = !canRedo;
}

function applyHistorySnapshot(snapshotText) {
  const st = getState();
  if (!st || !snapshotText || snapshotText === "null") return;
  const snap = JSON.parse(snapshotText);
  st.adjust = { ...Engine.DEFAULT_ADJUST, ...(snap.adjust || {}) };
  st.mixer = mergeMixer(snap.mixer);
  st.curve = mergeCurve(snap.curve);
  st.colorGrading = mergeColorGrading(snap.colorGrading);
  st.effects = mergeEffects(snap.effects);
  const layers = snap.layers || {};
  for (const mask of getActive().masks || []) {
    st.masks.layers[mask.role] = { ...Engine.DEFAULT_LAYER, ...(layers[mask.role] || {}) };
  }
  st.presetId = snap.presetId || "original";
  st.presetName = snap.presetName || "原片";
  syncAllUIFromState();
  renderMasksPanel();
  scheduleRender();
  scheduleSaveState();
}

function undo() {
  if (app.history.index <= 0) return;
  clearTimeout(app.historyTimer);
  app.history.index -= 1;
  applyHistorySnapshot(app.history.stack[app.history.index]);
  updateHistoryButtons();
}

function redo() {
  if (app.history.index < 0 || app.history.index >= app.history.stack.length - 1) return;
  clearTimeout(app.historyTimer);
  app.history.index += 1;
  applyHistorySnapshot(app.history.stack[app.history.index]);
  updateHistoryButtons();
}

function scheduleSaveState() {
  if (!app.activeId) return;
  app.dirtySaves.add(app.activeId);
  clearTimeout(app.saveTimer);
  app.saveTimer = setTimeout(() => {
    app.saveTimer = null;
    flushStateSaves();
  }, 750);
}

async function flushStateSaves(keepalive = false) {
  clearTimeout(app.saveTimer);
  app.saveTimer = null;
  if (!app.dirtySaves.size) return;
  const ids = Array.from(app.dirtySaves);
  app.dirtySaves.clear();
  for (const id of ids) {
    const photo = app.photos.find((p) => p.id === id);
    if (!photo) continue;
    try {
      await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ photoId: id, state: photo.state }),
        keepalive,
      });
    } catch (err) {
      /* Persistence is best-effort; editing continues to work. */
    }
  }
}

function markCustom() {
  const st = getState();
  if (!st) return;
  if (st.presetId !== "custom" || st.presetName !== "自定义调色") {
    st.presetId = "custom";
    st.presetName = "自定义调色";
    els.currentPresetName.textContent = "自定义调色";
  }
}

/* Copy / paste develop settings between photos (bitmaps stay in place) ----- */

function copyDevelopSettings() {
  const st = getState();
  const photo = getActive();
  if (!st || !photo) return;
  app.settingsClipboard = {
    sourceName: displayPhotoTitle(photo, t("未命名照片")),
    settings: deepClone({
      adjust: st.adjust,
      mixer: st.mixer,
      curve: st.curve,
      colorGrading: st.colorGrading,
      effects: st.effects,
      masks: { layers: st.masks.layers },
    }),
  };
  updateTopbar();
  toast(`已复制「${app.settingsClipboard.sourceName}」的调色设置`, {
    icon: "content_copy",
    duration: 2500,
  });
}

function pasteDevelopSettings() {
  const st = getState();
  const photo = getActive();
  if (!st || !photo) return;
  if (!app.settingsClipboard) {
    toast("还没有可粘贴的调色设置，请先在另一张照片上复制", { icon: "info", duration: 3000 });
    return;
  }
  const source = app.settingsClipboard;
  const settings = deepClone(source.settings);
  st.adjust = { ...Engine.DEFAULT_ADJUST, ...(settings.adjust || {}) };
  st.mixer = mergeMixer(settings.mixer);
  st.curve = mergeCurve(settings.curve);
  st.colorGrading = mergeColorGrading(settings.colorGrading);
  st.effects = mergeEffects(settings.effects);
  const layers = (settings.masks && settings.masks.layers) || {};
  for (const mask of photo.masks || []) {
    st.masks.layers[mask.role] = {
      ...Engine.DEFAULT_LAYER,
      ...(layers[mask.role] || {}),
    };
  }
  markCustom();
  syncAllUIFromState();
  renderMasksPanel();
  if (app.activeTab === "presets") renderPresetsPanel();
  scheduleRender();
  commitHistory();
  fireChange();
  toast(`已粘贴「${source.sourceName}」的调色设置`, {
    icon: "content_paste",
    duration: 2600,
  });
}

/* ==========================================================================
 * Slider factory
 * ========================================================================== */

function createSlider(opts) {
  const field = document.createElement("div");
  field.className = "slider-field";
  if (opts.id) field.dataset.key = opts.id;
  const head = document.createElement("div");
  head.className = "slider-head";
  const label = document.createElement("span");
  label.className = "slider-label";
  if (opts.dot) {
    const dot = document.createElement("span");
    dot.className = "color-dot";
    dot.style.setProperty("--dot-color", opts.dot);
    label.appendChild(dot);
  } else if (opts.icon) {
    const icon = document.createElement("span");
    icon.className = "ms";
    icon.textContent = opts.icon;
    label.appendChild(icon);
  }
  const textEl = document.createElement("span");
  textEl.className = "slider-text";
  textEl.textContent = opts.label;
  label.appendChild(textEl);
  const valueEl = document.createElement("span");
  valueEl.className = "value-pill";
  valueEl.title = "双击滑块复位";
  head.append(label, valueEl);

  const input = document.createElement("input");
  input.type = "range";
  input.className = "range";
  input.min = String(opts.min);
  input.max = String(opts.max);
  input.step = String(opts.step);
  input.value = String(opts.value ?? opts.defaultValue ?? 0);
  input.setAttribute("aria-label", opts.label);
  if (opts.bipolar) input.classList.add("is-bipolar");
  if (opts.trackGradient) {
    input.classList.add("has-color-track");
    input.style.setProperty("--track-gradient", opts.trackGradient);
  }
  field.append(head, input);

  const ref = { field, input, valueEl, textEl, opts };
  const applyVisual = (value, writeInput) => {
    const v = Number(value);
    if (writeInput) input.value = String(v);
    const span = opts.max - opts.min || 1;
    const pct = clamp(((v - opts.min) / span) * 100, 0, 100);
    input.style.setProperty("--pct", `${pct.toFixed(2)}%`);
    if (opts.bipolar) {
      const zero = clamp(((0 - opts.min) / span) * 100, 0, 100);
      input.style.setProperty("--zero", `${zero.toFixed(2)}%`);
      input.classList.toggle("is-neg", v < -1e-9);
      input.classList.toggle("is-pos", v > 1e-9);
    }
    if (opts.format) valueEl.textContent = opts.format(v);
    else valueEl.textContent = String(v);
    if (opts.getLabel) {
      textEl.textContent = typeof opts.getLabel === "function" ? opts.getLabel() : opts.getLabel;
    }
    const fallback = Number(opts.defaultValue ?? 0);
    field.classList.toggle("is-dirty", Math.abs(v - fallback) > (opts.epsilon ?? 1e-4));
  };
  ref.setValue = (value) => applyVisual(value, true);
  ref.refresh = () => applyVisual(Number(input.value), false);
  input.addEventListener("input", () => {
    const v = Number(input.value);
    applyVisual(v, false);
    if (opts.onInput) opts.onInput(v);
  });
  input.addEventListener("change", () => {
    if (opts.onChange) opts.onChange(Number(input.value));
  });
  field.addEventListener("dblclick", () => {
    const fallback = Number(opts.defaultValue ?? 0);
    applyVisual(fallback, true);
    if (opts.onInput) opts.onInput(fallback);
    if (opts.onChange) opts.onChange(fallback);
  });
  applyVisual(Number(input.value), true);
  return ref;
}

/* ==========================================================================
 * Develop panel
 * ========================================================================== */

const DEVELOP_GROUPS = [
  {
    id: "light",
    title: "光线",
    icon: "light_mode",
    hint: "明暗与层次",
    items: [
      { key: "exposure", label: "曝光", icon: "exposure", min: -2, max: 2, step: 0.05, bipolar: true, format: formatEv },
      { key: "contrast", label: "对比度", icon: "contrast", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "highlights", label: "高光", icon: "brightness_high", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "shadows", label: "阴影", icon: "brightness_low", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "whites", label: "白色色阶", icon: "wb_sunny", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "blacks", label: "黑色色阶", icon: "dark_mode", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "shadowCompress", label: "暗部压缩", icon: "compress", min: 0, max: 100, step: 1, format: formatPercent },
      { key: "highlightCompress", label: "高光压缩", icon: "compress", min: 0, max: 100, step: 1, format: formatPercent },
    ],
  },
  {
    id: "color",
    title: "色彩",
    icon: "palette",
    hint: "色温与饱和度",
    items: [
      { key: "temperature", label: "色温", icon: "thermostat", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "tint", label: "色调", icon: "colorize", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "vibrance", label: "自然饱和度", icon: "auto_awesome", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "saturation", label: "饱和度", icon: "water_drop", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
    ],
  },
  {
    id: "texture",
    title: "质感与氛围",
    icon: "grain",
    hint: "细节与胶片感",
    items: [
      { key: "clarity", label: "清晰度", icon: "blur_on", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
      { key: "sharpen", label: "锐化", icon: "details", min: 0, max: 100, step: 1, format: (v) => String(Math.round(v)) },
      { key: "fade", label: "褪色", icon: "tonality", min: 0, max: 100, step: 1, format: (v) => String(Math.round(v)) },
      { key: "grain", label: "颗粒", icon: "grain", min: 0, max: 100, step: 1, format: (v) => String(Math.round(v)) },
      { key: "vignette", label: "暗角", icon: "vignette", min: -100, max: 100, step: 1, bipolar: true, format: formatSignedInt },
    ],
  },
];

const MIXER_MODES = [
  { id: "hue", label: "色相" },
  { id: "saturation", label: "饱和度" },
  { id: "luminance", label: "明亮度" },
];

const MIXER_BANDS = [
  { key: "red", label: "红色", color: "#ef4b4b", hue: 0, amplitude: 30 },
  { key: "orange", label: "橙色", color: "#f08a35", hue: 28, amplitude: 26 },
  { key: "yellow", label: "黄色", color: "#e6c23a", hue: 55, amplitude: 26 },
  { key: "green", label: "绿色", color: "#4caf6a", hue: 115, amplitude: 36 },
  { key: "aqua", label: "青色", color: "#2fb7c7", hue: 180, amplitude: 36 },
  { key: "blue", label: "蓝色", color: "#4a7ce0", hue: 240, amplitude: 36 },
  { key: "purple", label: "紫色", color: "#8a5cd8", hue: 285, amplitude: 30 },
  { key: "magenta", label: "洋红", color: "#d651a8", hue: 325, amplitude: 30 },
];

function mixerTrackColor(hue, saturation, lightness) {
  const h = ((hue % 360) + 360) % 360;
  return `hsl(${h.toFixed(1)} ${saturation}% ${lightness}%)`;
}

function mixerTrackGradient(band, mode) {
  const h = band.hue;
  if (mode === "hue") {
    return (
      "linear-gradient(90deg, " +
      `${mixerTrackColor(h - band.amplitude, 72, 56)}, ${band.color} 50%, ` +
      `${mixerTrackColor(h + band.amplitude, 72, 56)})`
    );
  }
  if (mode === "saturation") {
    return (
      "linear-gradient(90deg, " +
      `${mixerTrackColor(h, 8, 58)}, ${band.color} 50%, ` +
      `${mixerTrackColor(h, 100, 50)})`
    );
  }
  return (
    "linear-gradient(90deg, " +
    `${mixerTrackColor(h, 78, 16)}, ${band.color} 50%, ` +
    `${mixerTrackColor(h, 82, 90)})`
  );
}

function buildGroupHeader(title, icon, hint) {
  const head = document.createElement("div");
  head.className = "group-head";
  head.innerHTML = `<span class="ms">${icon}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(hint)}</p>`;
  return head;
}

function buildDevelopUI() {
  clearNode(els.developGroups);
  for (const group of DEVELOP_GROUPS) {
    const wrap = document.createElement("div");
    wrap.className = "group";
    wrap.appendChild(buildGroupHeader(group.title, group.icon, group.hint));
    for (const item of group.items) {
      const ref = createSlider({
        ...item,
        id: item.key,
        defaultValue: 0,
        value: 0,
        onInput: (v) => onDevelopInput(item.key, v),
        onChange: (v) => onDevelopChange(item.key, v),
      });
      app.sliders.develop.set(item.key, ref);
      wrap.appendChild(ref.field);
    }
    els.developGroups.appendChild(wrap);
  }
  const curveWrap = document.createElement("div");
  curveWrap.className = "group curve-group";
  curveWrap.id = "toneCurveGroup";
  els.developGroups.appendChild(curveWrap);
  renderToneCurveUI();

  const mixerWrap = document.createElement("div");
  mixerWrap.className = "group mixer-group";
  mixerWrap.id = "mixerGroup";
  els.developGroups.appendChild(mixerWrap);
  renderMixerUI();

  const gradingWrap = document.createElement("div");
  gradingWrap.className = "group color-grading-group";
  gradingWrap.id = "colorGradingGroup";
  els.developGroups.appendChild(gradingWrap);
  renderColorGradingUI();
}

function onDevelopInput(key, value) {
  const st = getState();
  if (!st) return;
  st.adjust[key] = value;
  markCustom();
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
  if (app.activeTab === "presets") renderPresetsPanel();
}

function onDevelopChange(key, value) {
  const st = getState();
  if (!st) return;
  st.adjust[key] = value;
  markCustom();
  commitHistory();
  fireChange();
  scheduleRender();
}

/* Color Mixer (Lightroom-style HSL by colour range) ----------------------- */

function getMixerState() {
  const st = getState();
  return st ? st.mixer : defaultMixer();
}

function mixerCountForMode(mixer, mode) {
  return MIXER_BANDS.reduce(
    (count, band) => count + (Math.abs(Number(mixer[mode] && mixer[mode][band.key]) || 0) > 1e-9 ? 1 : 0),
    0
  );
}

function renderMixerUI() {
  const wrap = document.getElementById("mixerGroup");
  if (!wrap) return;
  const mixer = getMixerState();
  clearNode(wrap);

  const head = document.createElement("div");
  head.className = "group-head mixer-head";
  head.innerHTML =
    '<span class="ms">color_lens</span><h3>混色器</h3><p>按颜色范围微调</p>' +
    '<button type="button" class="icon-btn sm mixer-reset" aria-label="重置混色器" data-tooltip="重置混色器"><span class="ms">restart_alt</span></button>';
  const resetBtn = head.querySelector(".mixer-reset");
  resetBtn.addEventListener("click", resetMixer);
  wrap.appendChild(head);

  const modes = document.createElement("div");
  modes.className = "segmented mixer-mode";
  modes.setAttribute("role", "group");
  modes.setAttribute("aria-label", "混色器调整模式");
  for (const mode of MIXER_MODES) {
    const any = mixerCountForMode(mixer, mode.id) > 0;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seg-btn" + (app.mixerMode === mode.id ? " is-selected" : "");
    btn.dataset.value = mode.id;
    btn.setAttribute("aria-checked", app.mixerMode === mode.id ? "true" : "false");
    btn.innerHTML = `<span>${escapeHtml(mode.label)}</span><span class="mixer-mode-mark${any ? " has-mix" : ""}"></span>`;
    btn.addEventListener("click", () => {
      if (app.mixerMode === mode.id) return;
      app.mixerMode = mode.id;
      renderMixerUI();
    });
    modes.appendChild(btn);
  }
  wrap.appendChild(modes);

  const sliders = document.createElement("div");
  sliders.className = "mixer-sliders";
  app.mixerRefs = new Map();
  for (const band of MIXER_BANDS) {
    const value = Number((mixer[app.mixerMode] && mixer[app.mixerMode][band.key]) || 0);
    const ref = createSlider({
      id: `mixer.${app.mixerMode}.${band.key}`,
      label: band.label,
      dot: band.color,
      min: -100,
      max: 100,
      step: 1,
      defaultValue: 0,
      value,
      bipolar: true,
      format: formatSignedInt,
      trackGradient: mixerTrackGradient(band, app.mixerMode),
      onInput: (v) => onMixerInput(app.mixerMode, band.key, v),
      onChange: (v) => onMixerChange(app.mixerMode, band.key, v),
    });
    app.mixerRefs.set(band.key, ref);
    sliders.appendChild(ref.field);
  }
  wrap.appendChild(sliders);
}

function syncMixerUI() {
  if (!app.mixerRefs || !app.mixerRefs.size) return;
  const mixer = getMixerState();
  for (const band of MIXER_BANDS) {
    const ref = app.mixerRefs.get(band.key);
    if (ref) ref.setValue(Number((mixer[app.mixerMode] && mixer[app.mixerMode][band.key]) || 0));
  }
  updateMixerModeMarks();
}

function updateMixerModeMarks() {
  const wrap = document.getElementById("mixerGroup");
  if (!wrap) return;
  const mixer = getMixerState();
  for (const btn of wrap.querySelectorAll(".mixer-mode .seg-btn")) {
    const mark = btn.querySelector(".mixer-mode-mark");
    if (mark) mark.classList.toggle("has-mix", mixerCountForMode(mixer, btn.dataset.value) > 0);
  }
}

function onMixerInput(mode, key, value) {
  const st = getState();
  if (!st) return;
  st.mixer[mode][key] = value;
  markCustom();
  updateMixerModeMarks();
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function onMixerChange(mode, key, value) {
  const st = getState();
  if (!st) return;
  st.mixer[mode][key] = value;
  markCustom();
  updateMixerModeMarks();
  commitHistory();
  fireChange();
  scheduleRender();
}

function resetMixer() {
  const st = getState();
  if (!st) return;
  st.mixer = defaultMixer();
  markCustom();
  renderMixerUI();
  scheduleRender();
  commitHistory();
  fireChange();
  toast("已重置混色器", { icon: "restart_alt", duration: 2200 });
}

/* Tone Curve (Lightroom-style RGB + per-channel curves) ------------------- */

const CURVE_CHANNEL_META = [
  { id: "rgb", label: "RGB" },
  { id: "red", label: "红" },
  { id: "green", label: "绿" },
  { id: "blue", label: "蓝" },
];

const CURVE_PAD = 16;

function getCurveState() {
  const st = getState();
  return st ? st.curve : defaultCurve();
}

function curveChannelLabel(channel) {
  const meta = CURVE_CHANNEL_META.find((c) => c.id === channel);
  return meta ? meta.label : channel;
}

function curvePointToCanvas(canvas, point) {
  const plotW = canvas.width - CURVE_PAD * 2;
  const plotH = canvas.height - CURVE_PAD * 2;
  return {
    x: CURVE_PAD + (point[0] / 255) * plotW,
    y: canvas.height - CURVE_PAD - (point[1] / 255) * plotH,
  };
}

function curveEventToGraph(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const bx = (event.clientX - rect.left) * (canvas.width / rect.width);
  const by = (event.clientY - rect.top) * (canvas.height / rect.height);
  const plotW = canvas.width - CURVE_PAD * 2;
  const plotH = canvas.height - CURVE_PAD * 2;
  return {
    x: clamp(((bx - CURVE_PAD) / plotW) * 255, 0, 255),
    y: clamp((1 - (by - CURVE_PAD) / plotH) * 255, 0, 255),
    bitmapX: bx,
    bitmapY: by,
    rect,
  };
}

function curvePointHit(canvas, event, points) {
  const rect = canvas.getBoundingClientRect();
  const bx = (event.clientX - rect.left) * (canvas.width / rect.width);
  const by = (event.clientY - rect.top) * (canvas.height / rect.height);
  const scale = canvas.width / Math.max(1, rect.width);
  const limit = 14 * scale;
  let best = -1;
  let bestD = limit * limit;
  points.forEach((point, index) => {
    const p = curvePointToCanvas(canvas, point);
    const dx = p.x - bx;
    const dy = p.y - by;
    const d = dx * dx + dy * dy;
    if (d <= bestD) {
      bestD = d;
      best = index;
    }
  });
  return best;
}

function drawCurveEditor() {
  const canvas = app.curveCanvas;
  const st = getState();
  if (!canvas || !st) return;
  const channel = app.curveChannel;
  const points = Engine.normalizeCurvePoints(st.curve[channel]);
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  const pad = CURVE_PAD;
  ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = readThemeColor("--md-surface-container-high", "#f3edf7");
  ctx.fillRect(0, 0, W, H);
  const grid = readThemeColor("--md-outline-variant", "#cac4d0");
  ctx.strokeStyle = grid;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const gx = pad + ((W - pad * 2) * i) / 4;
    const gy = pad + ((H - pad * 2) * i) / 4;
    ctx.beginPath();
    ctx.moveTo(gx, pad);
    ctx.lineTo(gx, H - pad);
    ctx.moveTo(pad, gy);
    ctx.lineTo(W - pad, gy);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.45;
  ctx.strokeStyle = readThemeColor("--md-outline", "#79747e");
  ctx.setLineDash([7, 8]);
  ctx.beginPath();
  ctx.moveTo(pad, H - pad);
  ctx.lineTo(W - pad, pad);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  const lineColor =
    channel === "red"
      ? "#e25353"
      : channel === "green"
      ? "#4caf6a"
      : channel === "blue"
      ? "#587de0"
      : readThemeColor("--md-primary", "#6750a4");
  const lut = Engine.curveLut(points);
  ctx.beginPath();
  for (let x = 0; x <= 255; x++) {
    const px = pad + (x / 255) * (W - pad * 2);
    const py = H - pad - (lut[x] / 255) * (H - pad * 2);
    if (x === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = lineColor;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.stroke();
  // Soft fill under the curve.
  ctx.lineTo(W - pad, H - pad);
  ctx.lineTo(pad, H - pad);
  ctx.closePath();
  ctx.globalAlpha = 0.1;
  ctx.fillStyle = lineColor;
  ctx.fill();
  ctx.globalAlpha = 1;

  points.forEach((point, index) => {
    const p = curvePointToCanvas(canvas, point);
    if (index === 0 || index === points.length - 1) {
      const s = 11;
      ctx.fillStyle = readThemeColor("--md-surface", "#fdf8ff");
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.rect(p.x - s / 2, p.y - s / 2, s, s);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 8, 0, Math.PI * 2);
      ctx.fillStyle = readThemeColor("--md-surface", "#fdf8ff");
      ctx.fill();
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 4;
      ctx.stroke();
    }
  });
}

function updateCurveMeta(curve) {
  const wrap = document.getElementById("toneCurveGroup");
  if (!wrap) return;
  for (const btn of wrap.querySelectorAll(".curve-channels .seg-btn")) {
    const mark = btn.querySelector(".curve-channel-mark");
    if (mark) {
      mark.classList.toggle("has-curve", Engine.curveChannelIsActive(curve[btn.dataset.channel]));
    }
  }
  const reset = wrap.querySelector(".curve-reset");
  if (reset) reset.disabled = !Engine.curveChannelIsActive(curve[app.curveChannel]);
}

function renderToneCurveUI() {
  const wrap = document.getElementById("toneCurveGroup");
  if (!wrap) return;
  const st = getState();
  const curve = getCurveState();
  clearNode(wrap);

  const head = document.createElement("div");
  head.className = "group-head curve-head";
  head.innerHTML =
    '<span class="ms">show_chart</span><h3>色调曲线</h3><p>精确控制明暗映射</p>' +
    '<button type="button" class="icon-btn sm curve-reset" aria-label="重置当前通道曲线" data-tooltip="重置当前通道曲线"><span class="ms">restart_alt</span></button>';
  wrap.appendChild(head);

  const channels = document.createElement("div");
  channels.className = "segmented curve-channels";
  channels.setAttribute("role", "group");
  channels.setAttribute("aria-label", "色调曲线通道");
  for (const meta of CURVE_CHANNEL_META) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "seg-btn" + (app.curveChannel === meta.id ? " is-selected" : "");
    btn.dataset.channel = meta.id;
    btn.setAttribute("aria-checked", app.curveChannel === meta.id ? "true" : "false");
    btn.innerHTML = `<span>${escapeHtml(meta.label)}</span><span class="curve-channel-mark${Engine.curveChannelIsActive(curve[meta.id]) ? " has-curve" : ""}"></span>`;
    btn.addEventListener("click", () => {
      if (app.curveChannel === meta.id) return;
      app.curveChannel = meta.id;
      renderToneCurveUI();
    });
    channels.appendChild(btn);
  }
  wrap.appendChild(channels);

  const editor = document.createElement("div");
  editor.className = "curve-editor";
  const canvas = document.createElement("canvas");
  canvas.id = "curveCanvas";
  canvas.className = "curve-canvas";
  canvas.width = 600;
  canvas.height = 340;
  canvas.setAttribute("aria-label", `色调曲线编辑器（${curveChannelLabel(app.curveChannel)}）`);
  editor.appendChild(canvas);
  wrap.appendChild(editor);
  app.curveCanvas = canvas;

  const hint = document.createElement("div");
  hint.className = "curve-hint";
  hint.innerHTML =
    '<span class="ms">info</span><span>点击添加控制点 · 拖动调整 · 双击删除控制点。RGB 为总曲线，红 / 绿 / 蓝分别调整单个通道。</span>';
  wrap.appendChild(hint);

  const resetBtn = head.querySelector(".curve-reset");
  resetBtn.addEventListener("click", () => {
    const stateNow = getState();
    if (!stateNow) return;
    stateNow.curve[app.curveChannel] = [
      [0, 0],
      [255, 255],
    ];
    markCustom();
    renderToneCurveUI();
    scheduleRender();
    commitHistory();
    fireChange();
    scheduleSaveState();
  });
  resetBtn.disabled = !Engine.curveChannelIsActive(curve[app.curveChannel]);

  drawCurveEditor();
  updateCurveMeta(curve);

  const channelOf = () => app.curveChannel;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== undefined && event.button !== 0) return;
    const stateNow = getState();
    if (!stateNow) return;
    const channel = channelOf();
    let points = Engine.normalizeCurvePoints(stateNow.curve[channel]);
    stateNow.curve[channel] = points;
    let hit = curvePointHit(canvas, event, points);
    if (hit < 0) {
      const g = curveEventToGraph(canvas, event);
      const x = clamp(Math.round(g.x), 1, 254);
      const existing = points.findIndex((point) => point[0] === x);
      if (existing >= 0) {
        hit = existing;
      } else {
        const y = Math.round(g.y);
        points.push([x, y]);
        points.sort((a, b) => a[0] - b[0]);
        hit = points.findIndex((point) => point[0] === x);
        markCustom();
      }
    }
    stateNow.curve[channel] = points;
    app.curveDrag = { channel, index: hit, pointerId: event.pointerId };
    try {
      canvas.setPointerCapture(event.pointerId);
    } catch (err) {
      /* ignore */
    }
    event.preventDefault();
    drawCurveEditor();
    updateCurveMeta(stateNow.curve);
    scheduleRender();
  });
  canvas.addEventListener("pointermove", (event) => {
    const drag = app.curveDrag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const stateNow = getState();
    if (!stateNow) return;
    const points = stateNow.curve[drag.channel];
    if (!points || drag.index < 0 || drag.index >= points.length) return;
    const g = curveEventToGraph(canvas, event);
    const point = points[drag.index];
    const isFirst = drag.index === 0;
    const isLast = drag.index === points.length - 1;
    const oldX = point[0];
    const oldY = point[1];
    if (isFirst) point[0] = 0;
    else if (isLast) point[0] = 255;
    else {
      const lo = points[drag.index - 1][0] + 1;
      const hi = points[drag.index + 1][0] - 1;
      point[0] = lo <= hi ? clamp(Math.round(g.x), lo, hi) : point[0];
    }
    point[1] = clamp(Math.round(g.y), 0, 255);
    if (point[0] !== oldX || point[1] !== oldY) markCustom();
    drawCurveEditor();
    updateCurveMeta(stateNow.curve);
    scheduleRender();
    event.preventDefault();
  });
  const endDrag = (event) => {
    const drag = app.curveDrag;
    if (!drag || (event.pointerId !== undefined && drag.pointerId !== event.pointerId)) return;
    app.curveDrag = null;
    try {
      canvas.releasePointerCapture(drag.pointerId);
    } catch (err) {
      /* ignore */
    }
    scheduleRender();
    commitHistory();
    scheduleSaveState();
    fireChange();
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("lostpointercapture", (event) => {
    const drag = app.curveDrag;
    if (drag && drag.pointerId === event.pointerId) {
      app.curveDrag = null;
      commitHistory();
      scheduleSaveState();
      fireChange();
    }
  });
  canvas.addEventListener("dblclick", (event) => {
    const stateNow = getState();
    if (!stateNow) return;
    const channel = channelOf();
    const points = Engine.normalizeCurvePoints(stateNow.curve[channel]);
    const hit = curvePointHit(canvas, event, points);
    if (hit <= 0 || hit >= points.length - 1) return;
    points.splice(hit, 1);
    stateNow.curve[channel] = points;
    markCustom();
    renderToneCurveUI();
    scheduleRender();
    commitHistory();
    scheduleSaveState();
    fireChange();
  });
}

function syncToneCurveUI() {
  const canvas = app.curveCanvas;
  const st = getState();
  if (!canvas || !st) return;
  const wrap = document.getElementById("toneCurveGroup");
  if (wrap) {
    for (const btn of wrap.querySelectorAll(".curve-channels .seg-btn")) {
      const meta = CURVE_CHANNEL_META.find((c) => c.id === btn.dataset.channel);
      if (meta) {
        const active = app.curveChannel === meta.id;
        btn.classList.toggle("is-selected", active);
        btn.setAttribute("aria-checked", active ? "true" : "false");
      }
    }
  }
  drawCurveEditor();
  updateCurveMeta(st.curve);
}

/* Color Grading (three-way shadow / midtone / highlight wheels) ----------- */

const GRADING_RANGE_META = [
  { id: "shadows", label: "阴影" },
  { id: "midtones", label: "中间调" },
  { id: "highlights", label: "高光" },
];

function getGradingState() {
  const st = getState();
  return st ? st.colorGrading : defaultColorGrading();
}

function gradingWheelPosition(hue, saturation) {
  const angle = ((Number(hue) - 90) * Math.PI) / 180;
  const radius = (clamp(Number(saturation) || 0, 0, 100) / 100) * 46;
  return {
    left: 50 + Math.cos(angle) * radius,
    top: 50 + Math.sin(angle) * radius,
  };
}

function updateGradingWheelUI() {
  const wrap = document.getElementById("colorGradingGroup");
  if (!wrap) return;
  const grading = getGradingState();
  for (const card of wrap.querySelectorAll(".grading-wheel-card")) {
    const range = card.dataset.range;
    const data = grading[range];
    const meta = GRADING_RANGE_META.find((m) => m.id === range);
    const dot = card.querySelector(".grading-wheel-dot");
    if (dot) {
      const pos = gradingWheelPosition(data.hue, data.saturation);
      dot.style.left = `${pos.left}%`;
      dot.style.top = `${pos.top}%`;
    }
    const active = app.colorGradingRange === range;
    card.classList.toggle("is-selected", active);
    card.classList.toggle(
      "has-grade",
      Number(data.saturation) > 0.01 || Math.abs(Number(data.luminance)) > 0.01
    );
    card.setAttribute(
      "aria-label",
      `${meta ? meta.label : range}色彩轮，色相 ${Math.round(data.hue)} 度，饱和度 ${Math.round(data.saturation)}%`
    );
  }
  const reset = wrap.querySelector(".grading-reset");
  if (reset) reset.disabled = !Engine.colorGradingIsActive(grading);
}

function syncGradingSliderRefs() {
  const st = getState();
  if (!st) return;
  const refs = app.gradingRefs || {};
  const range = app.colorGradingRange;
  const data = st.colorGrading[range];
  if (!data) return;
  if (refs.hue) refs.hue.setValue(Number(data.hue ?? 0));
  if (refs.saturation) refs.saturation.setValue(Number(data.saturation ?? 0));
  if (refs.luminance) refs.luminance.setValue(Number(data.luminance ?? 0));
  if (refs.blending) refs.blending.setValue(Number(st.colorGrading.blending ?? 50));
  if (refs.balance) refs.balance.setValue(Number(st.colorGrading.balance ?? 0));
}

function renderGradingControls() {
  const wrap = document.getElementById("colorGradingGroup");
  if (!wrap) return;
  const st = getState();
  if (!st) return;
  const range = app.colorGradingRange;
  const rangeMeta = GRADING_RANGE_META.find((m) => m.id === range) || GRADING_RANGE_META[0];
  const data = st.colorGrading[range];
  if (!data) return;
  const defaults = Engine.DEFAULT_COLOR_GRADING[range];
  const container = wrap.querySelector(".grading-controls");
  if (!container) return;
  clearNode(container);
  app.gradingRefs = {};

  const title = document.createElement("div");
  title.className = "grading-range-title";
  title.innerHTML = `<span class="grading-range-dot" style="background: hsl(${Math.round(data.hue)} 75% 55%)"></span><span>当前调整：${rangeMeta.label}</span>`;
  container.appendChild(title);

  const hueRef = createSlider({
    id: `colorGrading.${range}.hue`,
    label: "色相",
    icon: "colorize",
    min: 0,
    max: 360,
    step: 1,
    defaultValue: Number(defaults.hue),
    value: Number(data.hue),
    format: formatAngle,
    onInput: (v) => onGradingInput(range, "hue", v),
    onChange: (v) => onGradingChange(range, "hue", v),
  });
  const satRef = createSlider({
    id: `colorGrading.${range}.saturation`,
    label: "饱和度",
    icon: "water_drop",
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 0,
    value: Number(data.saturation),
    format: formatPercent,
    onInput: (v) => onGradingInput(range, "saturation", v),
    onChange: (v) => onGradingChange(range, "saturation", v),
  });
  const lumRef = createSlider({
    id: `colorGrading.${range}.luminance`,
    label: "明亮度",
    icon: "wb_sunny",
    min: -100,
    max: 100,
    step: 1,
    defaultValue: 0,
    value: Number(data.luminance),
    bipolar: true,
    format: formatSignedInt,
    onInput: (v) => onGradingInput(range, "luminance", v),
    onChange: (v) => onGradingChange(range, "luminance", v),
  });
  container.append(hueRef.field, satRef.field, lumRef.field);
  app.gradingRefs.hue = hueRef;
  app.gradingRefs.saturation = satRef;
  app.gradingRefs.luminance = lumRef;

  const divider = document.createElement("div");
  divider.className = "grading-divider";
  container.appendChild(divider);

  const blendingRef = createSlider({
    id: "colorGrading.blending",
    label: "混合",
    icon: "blur_on",
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 50,
    value: Number(st.colorGrading.blending),
    format: formatPercent,
    onInput: (v) => onGradingInput("", "blending", v),
    onChange: (v) => onGradingChange("", "blending", v),
  });
  const balanceRef = createSlider({
    id: "colorGrading.balance",
    label: "平衡",
    icon: "swap_horiz",
    min: -100,
    max: 100,
    step: 1,
    defaultValue: 0,
    value: Number(st.colorGrading.balance),
    bipolar: true,
    format: formatSignedInt,
    onInput: (v) => onGradingInput("", "balance", v),
    onChange: (v) => onGradingChange("", "balance", v),
  });
  container.append(blendingRef.field, balanceRef.field);
  app.gradingRefs.blending = blendingRef;
  app.gradingRefs.balance = balanceRef;

  const tip = document.createElement("div");
  tip.className = "effect-tip grading-tip";
  tip.innerHTML =
    '<span class="ms">info</span><span>色彩轮拖动设置该明暗区域的色相与饱和度；「混合」越高，三个区域的过渡越柔和。</span>';
  container.appendChild(tip);
}

function selectGradingRange(range) {
  if (!GRADING_RANGE_META.some((m) => m.id === range)) return;
  if (app.colorGradingRange === range) {
    updateGradingWheelUI();
    return;
  }
  app.colorGradingRange = range;
  updateGradingWheelUI();
  renderGradingControls();
}

function onGradingInput(range, key, value) {
  const st = getState();
  if (!st) return;
  if (key === "blending" || key === "balance") st.colorGrading[key] = value;
  else st.colorGrading[range][key] = value;
  markCustom();
  updateGradingWheelUI();
  const titleDot = document.querySelector("#colorGradingGroup .grading-range-dot");
  if (titleDot && (key === "hue" || key === "saturation")) {
    titleDot.style.background = `hsl(${Math.round(st.colorGrading[range].hue)} 75% 55%)`;
  }
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function onGradingChange(range, key, value) {
  const st = getState();
  if (!st) return;
  if (key === "blending" || key === "balance") st.colorGrading[key] = value;
  else st.colorGrading[range][key] = value;
  markCustom();
  updateGradingWheelUI();
  commitHistory();
  fireChange();
  scheduleRender();
}

function renderColorGradingUI() {
  const wrap = document.getElementById("colorGradingGroup");
  if (!wrap) return;
  clearNode(wrap);

  const head = document.createElement("div");
  head.className = "group-head grading-head";
  head.innerHTML =
    '<span class="ms">palette</span><h3>色彩分级</h3><p>阴影 · 中间调 · 高光</p>' +
    '<button type="button" class="icon-btn sm grading-reset" aria-label="重置色彩分级" data-tooltip="重置色彩分级"><span class="ms">restart_alt</span></button>';
  wrap.appendChild(head);

  const wheels = document.createElement("div");
  wheels.className = "grading-wheels";
  for (const meta of GRADING_RANGE_META) {
    const card = document.createElement("div");
    card.className = "grading-wheel-card";
    card.dataset.range = meta.id;
    card.tabIndex = 0;
    card.setAttribute("role", "slider");
    card.setAttribute("aria-label", `${meta.label}色彩轮`);
    card.innerHTML = `
      <div class="grading-wheel-disc"><span class="grading-wheel-dot"></span></div>
      <span class="grading-wheel-label">${meta.label}</span>`;
    const disc = card.querySelector(".grading-wheel-disc");
    const label = card.querySelector(".grading-wheel-label");
    card.addEventListener("click", () => selectGradingRange(meta.id));
    label.addEventListener("click", (event) => {
      event.stopPropagation();
      selectGradingRange(meta.id);
    });
    card.addEventListener("keydown", (event) => {
      const stateNow = getState();
      if (!stateNow) return;
      const data = stateNow.colorGrading[meta.id];
      let handled = true;
      if (event.key === "ArrowLeft") data.hue = clamp(data.hue - 6, 0, 360);
      else if (event.key === "ArrowRight") data.hue = clamp(data.hue + 6, 0, 360);
      else if (event.key === "ArrowUp") data.saturation = clamp(data.saturation + 5, 0, 100);
      else if (event.key === "ArrowDown") data.saturation = clamp(data.saturation - 5, 0, 100);
      else if (event.key === "Home") data.saturation = 0;
      else handled = false;
      if (!handled) return;
      event.preventDefault();
      selectGradingRange(meta.id);
      markCustom();
      updateGradingWheelUI();
      syncGradingSliderRefs();
      scheduleRender();
      scheduleHistoryCommit();
      fireChange();
    });
    const pick = (event) => {
      const rect = disc.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      const dist = Math.hypot(dx, dy);
      const stateNow = getState();
      if (!stateNow) return;
      const data = stateNow.colorGrading[meta.id];
      if (dist > 1) data.hue = ((Math.atan2(dy, dx) * 180) / Math.PI + 90 + 360) % 360;
      data.saturation = clamp((dist / Math.max(1, rect.width * 0.5)) * 100, 0, 100);
    };
    disc.addEventListener("pointerdown", (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      event.preventDefault();
      app.colorGradingRange = meta.id;
      updateGradingWheelUI();
      renderGradingControls();
      pick(event);
      app.gradingWheelDrag = { range: meta.id, pointerId: event.pointerId };
      try {
        disc.setPointerCapture(event.pointerId);
      } catch (err) {
        /* ignore */
      }
      markCustom();
      updateGradingWheelUI();
      syncGradingSliderRefs();
      scheduleRender();
      scheduleHistoryCommit();
      fireChange();
    });
    disc.addEventListener("pointermove", (event) => {
      const drag = app.gradingWheelDrag;
      if (!drag || drag.pointerId !== event.pointerId || drag.range !== meta.id) return;
      pick(event);
      event.preventDefault();
      updateGradingWheelUI();
      syncGradingSliderRefs();
      scheduleRender();
      fireChange();
    });
    const endWheelDrag = (event) => {
      const drag = app.gradingWheelDrag;
      if (!drag || drag.range !== meta.id || (event.pointerId !== undefined && drag.pointerId !== event.pointerId)) {
        return;
      }
      app.gradingWheelDrag = null;
      try {
        disc.releasePointerCapture(drag.pointerId);
      } catch (err) {
        /* ignore */
      }
      markCustom();
      updateGradingWheelUI();
      syncGradingSliderRefs();
      commitHistory();
      fireChange();
      scheduleRender();
    };
    disc.addEventListener("pointerup", endWheelDrag);
    disc.addEventListener("pointercancel", endWheelDrag);
    disc.addEventListener("lostpointercapture", (event) => {
      const drag = app.gradingWheelDrag;
      if (drag && drag.range === meta.id && drag.pointerId === event.pointerId) {
        app.gradingWheelDrag = null;
        commitHistory();
        fireChange();
      }
    });
    wheels.appendChild(card);
  }
  wrap.appendChild(wheels);

  const controls = document.createElement("div");
  controls.className = "grading-controls";
  wrap.appendChild(controls);

  const resetBtn = head.querySelector(".grading-reset");
  resetBtn.addEventListener("click", () => {
    const current = getState();
    if (!current) return;
    current.colorGrading = defaultColorGrading();
    markCustom();
    renderColorGradingUI();
    scheduleRender();
    commitHistory();
    fireChange();
    scheduleSaveState();
    toast("已重置色彩分级", { icon: "restart_alt", duration: 2200 });
  });

  renderGradingControls();
  updateGradingWheelUI();
}

function syncColorGradingUI() {
  const wrap = document.getElementById("colorGradingGroup");
  const st = getState();
  if (!wrap || !st) return;
  updateGradingWheelUI();
  const range = app.colorGradingRange;
  const data = st.colorGrading[range];
  if (!data) return;
  if (!app.gradingRefs || !app.gradingRefs.hue) {
    renderGradingControls();
    return;
  }
  // Keep the selected controls in step with the state (undo / preset / paste).
  syncGradingSliderRefs();
  const titleDot = wrap.querySelector(".grading-range-dot");
  if (titleDot) titleDot.style.background = `hsl(${Math.round(data.hue)} 75% 55%)`;
}

/* ==========================================================================
 * Effects sliders
 * ========================================================================== */

function angleNormalized(value) {
  return (((Number(value) || 0) % 360) + 360) % 360;
}

function sortIsVertical(angle) {
  const a = angleNormalized(angle) % 180;
  return a >= 45 && a < 135;
}

function directionLabel(angle) {
  const a = angleNormalized(angle);
  const names = [
    "水平向右",
    "向右下",
    "垂直向下",
    "向左下",
    "水平向左",
    "向左上",
    "垂直向上",
    "向右上",
  ];
  return names[Math.round(((a % 360) / 45)) % 8];
}

function buildEffectsUI() {
  clearNode(els.bokehSliders);
  clearNode(els.stretchSliders);
  clearNode(els.hdrSliders);
  app.sliders.bokeh.clear();
  app.sliders.stretch.clear();
  app.sliders.hdr.clear();
  const bokehAmount = createSlider({
    id: "bokeh.amount",
    label: "虚化强度",
    icon: "blur_on",
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 0,
    value: 0,
    format: formatPercent,
    onInput: (v) => onEffectInput("bokeh", "amount", v),
    onChange: (v) => onEffectChange("bokeh", "amount", v),
  });
  app.sliders.bokeh.set("amount", bokehAmount);
  els.bokehSliders.appendChild(bokehAmount.field);

  const stretchDefs = [
    {
      key: "amount",
      label: "强度",
      icon: "auto_awesome",
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 0,
      format: formatPercent,
    },
    {
      key: "length",
      label: "拉伸长度",
      icon: "straighten",
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 35,
      getLabel: () => (getStretch().mode === "sort" ? "排序长度" : "拉伸长度"),
      format: formatPercent,
    },
    {
      key: "angle",
      label: "拉伸角度",
      icon: "rotate_right",
      min: 0,
      max: 360,
      step: 1,
      defaultValue: 0,
      getLabel: () => (getStretch().mode === "sort" ? "排序方向" : "拉伸角度"),
      format: (v) => (getStretch().mode === "sort" ? (sortIsVertical(v) ? "垂直" : "水平") : formatAngle(v)),
    },
    {
      key: "anchor",
      label: "锚点位置",
      icon: "my_location",
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 50,
      getLabel: () => (getStretch().mode === "sort" ? "亮度阈值" : "锚点位置"),
      format: (v) =>
        getStretch().mode === "sort"
          ? formatPercent(25 + (Number(v) || 0) * 0.55)
          : formatPercent(v),
    },
  ];
  for (const def of stretchDefs) {
    const ref = createSlider({
      ...def,
      id: "stretch." + def.key,
      value: def.defaultValue,
      onInput: (v) => onEffectInput("stretch", def.key, v),
      onChange: (v) => onEffectChange("stretch", def.key, v),
    });
    app.sliders.stretch.set(def.key, ref);
    app.stretchRefs[def.key] = ref;
    els.stretchSliders.appendChild(ref.field);
  }
  refreshStretchLabels();

  const hdrDefs = [
    {
      key: "amount",
      label: "HDR 强度",
      icon: "hdr_on",
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 50,
      format: formatPercent,
    },
    {
      key: "radius",
      label: "局部范围",
      icon: "blur_on",
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 50,
      format: formatPercent,
    },
    {
      key: "saturation",
      label: "色彩强度",
      icon: "water_drop",
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 25,
      format: formatPercent,
    },
  ];
  for (const def of hdrDefs) {
    const ref = createSlider({
      ...def,
      id: "hdr." + def.key,
      value: def.defaultValue,
      onInput: (v) => onEffectInput("hdr", def.key, v),
      onChange: (v) => onEffectChange("hdr", def.key, v),
    });
    app.sliders.hdr.set(def.key, ref);
    els.hdrSliders.appendChild(ref.field);
  }
  renderLightsUI();
}

function getStretch() {
  const st = getState();
  return (
    (st && st.effects && st.effects.stretch) || {
      enabled: false,
      amount: 0,
      length: 35,
      angle: 0,
      anchor: 50,
      mode: "oneway",
    }
  );
}

function onEffectInput(sub, key, value) {
  const st = getState();
  if (!st) return;
  const target = st.effects[sub];
  target[key] = value;
  if (key === "amount" && value > 0) target.enabled = true;
  if (key === "amount" && value <= 0 && sub === "bokeh") {
    /* keep the switch state; enabling a zero amount is handled on toggle */
  }
  updateEffectSwitchesFromState();
  markCustom();
  refreshStretchLabels();
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function onEffectChange(sub, key, value) {
  const st = getState();
  if (!st) return;
  st.effects[sub][key] = value;
  if (key === "amount" && value > 0) st.effects[sub].enabled = true;
  markCustom();
  updateEffectSwitchesFromState();
  commitHistory();
  fireChange();
  scheduleRender();
}

function onEffectMode(sub, mode) {
  const st = getState();
  if (!st) return;
  st.effects[sub].mode = mode;
  markCustom();
  refreshSegmented(els[sub === "bokeh" ? "bokehMode" : "stretchMode"], mode);
  refreshStretchLabels();
  scheduleRender();
  commitHistory();
  fireChange();
}

function updateEffectSwitchesFromState() {
  const st = getState();
  if (!st) return;
  els.bokehSwitch.setAttribute("aria-checked", st.effects.bokeh.enabled ? "true" : "false");
  els.stretchSwitch.setAttribute("aria-checked", st.effects.stretch.enabled ? "true" : "false");
  if (els.hdrSwitch) {
    els.hdrSwitch.setAttribute("aria-checked", st.effects.hdr && st.effects.hdr.enabled ? "true" : "false");
  }
  els.bokehCard.classList.toggle("is-off", !st.effects.bokeh.enabled);
  els.stretchCard.classList.toggle("is-off", !st.effects.stretch.enabled);
  if (els.hdrCard) els.hdrCard.classList.toggle("is-off", !(st.effects.hdr && st.effects.hdr.enabled));
}

function refreshStretchLabels() {
  if (!app.stretchRefs.angle) return;
  for (const ref of Object.values(app.stretchRefs)) ref.refresh();
  const stretch = getStretch();
  const isSort = stretch.mode === "sort";
  const a = angleNormalized(stretch.angle);
  if (isSort) {
    const vertical = sortIsVertical(stretch.angle);
    els.stretchArrow.textContent = vertical ? "swap_vert" : "swap_horiz";
    els.stretchArrow.style.transform = "none";
    els.stretchAngleText.textContent = vertical ? "垂直 · 从上到下排序" : "水平 · 从左到右排序";
  } else {
    els.stretchArrow.textContent = "arrow_forward";
    els.stretchArrow.style.transform = `rotate(${a}deg)`;
    els.stretchAngleText.textContent = `${t(directionLabel(a))} · ${Math.round(a)}°`;
  }
}

function refreshSegmented(container, value) {
  if (!container) return;
  for (const btn of container.querySelectorAll(".seg-btn")) {
    const selected = btn.dataset.value === value;
    btn.classList.toggle("is-selected", selected);
    btn.setAttribute("aria-checked", selected ? "true" : "false");
  }
}

/* ==========================================================================
 * State → UI synchronisation
 * ========================================================================== */

function syncDevelopSliders() {
  const st = getState();
  if (!st) return;
  for (const [key, ref] of app.sliders.develop) {
    ref.setValue(Number(st.adjust[key] ?? 0));
  }
  updateHistogramReadouts();
}

function syncEffectSliders() {
  const st = getState();
  if (!st) return;
  if (app.sliders.bokeh.get("amount")) {
    app.sliders.bokeh.get("amount").setValue(Number(st.effects.bokeh.amount ?? 0));
  }
  for (const [key, ref] of app.sliders.stretch) {
    ref.setValue(Number(st.effects.stretch[key] ?? ref.opts.defaultValue ?? 0));
  }
  if (st.effects.hdr) {
    for (const [key, ref] of app.sliders.hdr) {
      ref.setValue(Number(st.effects.hdr[key] ?? ref.opts.defaultValue ?? 0));
    }
  }
  refreshSegmented(els.bokehMode, st.effects.bokeh.mode);
  refreshSegmented(els.stretchMode, st.effects.stretch.mode);
  updateEffectSwitchesFromState();
  refreshStretchLabels();
  syncLightsUI();
}

/* Light sources (screen-blended, draggable on the preview) ---------------- */

const LIGHT_SLIDER_META = [
  { key: "x", label: "水平位置", icon: "swap_horiz", min: 0, max: 100, step: 1, defaultValue: 50, format: formatPercent },
  { key: "y", label: "垂直位置", icon: "swap_vert", min: 0, max: 100, step: 1, defaultValue: 35, format: formatPercent },
  { key: "radius", label: "范围", icon: "blur_circular", min: 5, max: 100, step: 1, defaultValue: 45, format: formatPercent },
  { key: "intensity", label: "强度", icon: "light_mode", min: 0, max: 100, step: 1, defaultValue: 60, format: formatPercent },
  { key: "temperature", label: "色温", icon: "thermostat", min: -100, max: 100, step: 1, defaultValue: 15, bipolar: true, format: formatSignedInt },
  { key: "feather", label: "柔化", icon: "blur_on", min: 0, max: 100, step: 1, defaultValue: 70, format: formatPercent },
];

let lightIdSequence = 0;

function newLightId() {
  lightIdSequence += 1;
  return `light-${Date.now().toString(36)}-${lightIdSequence}-${Math.random().toString(36).slice(2, 6)}`;
}

function getLightsState() {
  const st = getState();
  return st && st.effects && st.effects.lights ? st.effects.lights : { sources: [] };
}

function findLightSource(id) {
  return getLightsState().sources.find((source) => source.id === id) || null;
}

function lightCssColor(temperature) {
  const color = Engine.lightSourceColor(temperature);
  return `rgb(${Math.round(color[0] * 255)}, ${Math.round(color[1] * 255)}, ${Math.round(color[2] * 255)})`;
}

function lightToneLabel(temperature) {
  const t = Number(temperature) || 0;
  if (t >= 20) return "暖光";
  if (t <= -20) return "冷光";
  return "中性光";
}

function lightSubtitle(source) {
  return `位置 ${Math.round(source.x * 100)}% · ${Math.round(source.y * 100)}% · 强度 ${Math.round(source.intensity)}%`;
}

function findLightCard(id) {
  if (!els.lightList) return null;
  return Array.from(els.lightList.querySelectorAll(".light-card")).find(
    (card) => card.dataset.lightId === id
  );
}

function findLightMarker(id) {
  if (!els.lightLayer) return null;
  return Array.from(els.lightLayer.querySelectorAll(".light-marker")).find(
    (marker) => marker.dataset.lightId === id
  );
}

function updateLightReadout(source) {
  const marker = findLightMarker(source.id);
  if (marker) {
    marker.style.left = `${source.x * 100}%`;
    marker.style.top = `${source.y * 100}%`;
    marker.style.setProperty("--light-color", lightCssColor(source.temperature));
    marker.classList.toggle("is-off", source.enabled === false);
  }
  const card = findLightCard(source.id);
  if (card) {
    const dot = card.querySelector(".light-dot");
    const sub = card.querySelector(".light-sub");
    const tag = card.querySelector(".light-tag");
    if (dot) {
      dot.style.setProperty("--light-color", lightCssColor(source.temperature));
    }
    if (sub) sub.textContent = lightSubtitle(source);
    if (tag) tag.textContent = lightToneLabel(source.temperature);
    card.classList.toggle("is-off", source.enabled === false);
  }
  if (app.lightRefs && findLightSource(source.id)) {
    if (app.lightRefs.x) app.lightRefs.x.setValue(source.x * 100);
    if (app.lightRefs.y) app.lightRefs.y.setValue(source.y * 100);
  }
}

function syncLightMarkerStates() {
  const sources = getLightsState().sources;
  const ids = new Set(sources.map((source) => source.id));
  for (const marker of Array.from(els.lightLayer ? els.lightLayer.querySelectorAll(".light-marker") : [])) {
    if (!ids.has(marker.dataset.lightId)) {
      marker.remove();
      continue;
    }
    const source = sources.find((item) => item.id === marker.dataset.lightId);
    if (!source) continue;
    marker.style.left = `${source.x * 100}%`;
    marker.style.top = `${source.y * 100}%`;
    marker.style.setProperty("--light-color", lightCssColor(source.temperature));
    marker.classList.toggle("is-selected", app.lightSelectedId === source.id);
    marker.classList.toggle("is-off", source.enabled === false);
    marker.dataset.index = String(sources.indexOf(source) + 1);
    const label = marker.querySelector(".light-marker-label");
    if (label) label.textContent = String(sources.indexOf(source) + 1);
  }
  updateLightLayerVisibility();
}

function updateLightLayerVisibility() {
  if (!els.lightLayer) return;
  const st = getState();
  const hasLights = Boolean(st && st.effects && st.effects.lights.sources.length);
  const visible = Boolean(app.activeTab === "effects" && app.cache && hasLights);
  els.lightLayer.hidden = !visible;
}

function renderLightMarkers() {
  if (!els.lightLayer) return;
  clearNode(els.lightLayer);
  const st = getState();
  const sources = st && st.effects && st.effects.lights ? st.effects.lights.sources : [];
  if (!st) {
    updateLightLayerVisibility();
    return;
  }
  for (const source of sources) {
    const marker = document.createElement("div");
    marker.className = "light-marker";
    marker.dataset.lightId = source.id;
    marker.tabIndex = 0;
    marker.setAttribute("role", "button");
    marker.setAttribute("aria-label", "光源位置标记，可拖动或用方向键移动");
    marker.style.left = `${source.x * 100}%`;
    marker.style.top = `${source.y * 100}%`;
    marker.style.setProperty("--light-color", lightCssColor(source.temperature));
    marker.innerHTML = '<span class="light-marker-label"></span>';
    marker.addEventListener("pointerdown", (event) => handleLightMarkerDown(event, source.id));
    marker.addEventListener("pointermove", (event) => handleLightMarkerMove(event, source.id));
    marker.addEventListener("pointerup", (event) => handleLightMarkerUp(event, source.id));
    marker.addEventListener("pointercancel", (event) => handleLightMarkerUp(event, source.id));
    marker.addEventListener("lostpointercapture", (event) => handleLightMarkerUp(event, source.id));
    marker.addEventListener("keydown", (event) => handleLightMarkerKey(event, source.id));
    els.lightLayer.appendChild(marker);
  }
  syncLightMarkerStates();
}

function handleLightMarkerDown(event, id) {
  if (event.button !== undefined && event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  const source = findLightSource(id);
  if (!source) return;
  if (app.lightSelectedId !== id) {
    app.lightSelectedId = id;
    renderLightCards();
  }
  const marker = event.currentTarget;
  app.lightDrag = { id, pointerId: event.pointerId, marker };
  marker.classList.add("is-dragging");
  syncLightMarkerStates();
  try {
    marker.setPointerCapture(event.pointerId);
  } catch (err) {
    /* ignore */
  }
}

function handleLightMarkerMove(event, id) {
  const drag = app.lightDrag;
  if (!drag || drag.id !== id || drag.pointerId !== event.pointerId) return;
  const source = findLightSource(id);
  if (!source) return;
  const rect = els.lightLayer.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  const x = clamp((event.clientX - rect.left) / rect.width, 0, 1);
  const y = clamp((event.clientY - rect.top) / rect.height, 0, 1);
  event.preventDefault();
  if (Math.abs(x - source.x) < 1e-5 && Math.abs(y - source.y) < 1e-5) return;
  source.x = x;
  source.y = y;
  markCustom();
  updateLightReadout(source);
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function handleLightMarkerKey(event, id) {
  const source = findLightSource(id);
  if (!source) return;
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    selectLight(id);
    return;
  }
  const step = event.shiftKey ? 0.05 : 0.01;
  let dx = 0;
  let dy = 0;
  if (event.key === "ArrowLeft") dx = -step;
  else if (event.key === "ArrowRight") dx = step;
  else if (event.key === "ArrowUp") dy = -step;
  else if (event.key === "ArrowDown") dy = step;
  else return;
  event.preventDefault();
  if (app.lightSelectedId !== id) {
    app.lightSelectedId = id;
    renderLightCards();
  }
  source.x = clamp(source.x + dx, 0, 1);
  source.y = clamp(source.y + dy, 0, 1);
  markCustom();
  updateLightReadout(source);
  syncLightMarkerStates();
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function handleLightMarkerUp(event, id) {
  const drag = app.lightDrag;
  if (!drag || drag.id !== id || (event.pointerId !== undefined && drag.pointerId !== event.pointerId)) {
    return;
  }
  app.lightDrag = null;
  const marker = drag.marker;
  marker.classList.remove("is-dragging");
  try {
    marker.releasePointerCapture(drag.pointerId);
  } catch (err) {
    /* ignore */
  }
  commitHistory();
  fireChange();
  scheduleRender();
}

function setLightField(id, key, value, commit = false) {
  const source = findLightSource(id);
  if (!source) return;
  source[key] = value;
  markCustom();
  updateLightReadout(source);
  scheduleRender();
  if (commit) {
    commitHistory();
  } else {
    scheduleHistoryCommit();
  }
  fireChange();
}

function addLight() {
  const st = getState();
  const photo = getActive();
  if (!st || !photo) return;
  const lights = st.effects.lights;
  if (lights.sources.length >= MAX_LIGHTS) {
    toast(`最多添加 ${MAX_LIGHTS} 个光源`, { icon: "info", duration: 2400 });
    return;
  }
  const presets = [
    [0.5, 0.35],
    [0.3, 0.55],
    [0.7, 0.55],
    [0.5, 0.72],
  ];
  const [x, y] = presets[Math.min(lights.sources.length, presets.length - 1)];
  const source = {
    id: newLightId(),
    x,
    y,
    radius: 45,
    intensity: 60,
    temperature: 15,
    feather: 70,
    enabled: true,
  };
  lights.sources.push(source);
  app.lightSelectedId = source.id;
  markCustom();
  renderLightsUI();
  scheduleRender();
  commitHistory();
  fireChange();
}

function removeLight(id) {
  const st = getState();
  if (!st) return;
  const sources = st.effects.lights.sources;
  const index = sources.findIndex((source) => source.id === id);
  if (index < 0) return;
  sources.splice(index, 1);
  if (app.lightSelectedId === id) {
    const next = sources[Math.min(index, sources.length - 1)];
    app.lightSelectedId = next ? next.id : null;
  }
  if (app.lightDrag && app.lightDrag.id === id) app.lightDrag = null;
  markCustom();
  renderLightsUI();
  scheduleRender();
  commitHistory();
  fireChange();
}

function toggleLightEnabled(id) {
  const source = findLightSource(id);
  if (!source) return;
  source.enabled = source.enabled === false;
  markCustom();
  renderLightsUI();
  scheduleRender();
  commitHistory();
  fireChange();
}

function selectLight(id) {
  if (app.lightSelectedId === id) {
    syncLightMarkerStates();
    return;
  }
  app.lightSelectedId = id;
  renderLightCards();
  syncLightMarkerStates();
}

function renderLightCards() {
  if (!els.lightList) return;
  clearNode(els.lightList);
  app.lightRefs = {};
  const st = getState();
  const sources = st && st.effects && st.effects.lights ? st.effects.lights.sources : [];
  if (els.addLightBtn) {
    els.addLightBtn.disabled = !st || sources.length >= MAX_LIGHTS;
    els.addLightBtn.title = sources.length >= MAX_LIGHTS ? `最多 ${MAX_LIGHTS} 个光源` : "添加一个新的可拖动光源";
  }
  if (!st || !sources.length) {
    app.lightSelectedId = null;
    els.lightList.innerHTML =
      '<div class="light-empty"><span class="ms">lightbulb</span><span>还没有光源。点击右上角的「添加」，在画面上放置一束可拖动的光。</span></div>';
    syncLightMarkerStates();
    return;
  }
  if (!app.lightSelectedId || !sources.some((source) => source.id === app.lightSelectedId)) {
    app.lightSelectedId = sources[0].id;
  }
  sources.forEach((source, sourceIndex) => {
    const selected = app.lightSelectedId === source.id;
    const card = document.createElement("div");
    card.className = `light-card${selected ? " is-selected" : ""}${source.enabled === false ? " is-off" : ""}`;
    card.dataset.lightId = source.id;
    const color = lightCssColor(source.temperature);
    card.innerHTML = `
      <div class="light-head">
        <button type="button" class="light-select" aria-expanded="${selected ? "true" : "false"}">
          <span class="light-dot" style="--light-color:${escapeHtml(color)}"></span>
          <span class="light-meta">
            <span class="light-title-row">
              <span class="light-title">光源 ${sourceIndex + 1}</span>
              <span class="light-tag">${lightToneLabel(source.temperature)}</span>
            </span>
            <span class="light-sub">${escapeHtml(lightSubtitle(source))}</span>
          </span>
        </button>
        <span class="light-head-actions">
          <button type="button" class="switch" role="switch" aria-checked="${source.enabled === false ? "false" : "true"}" aria-label="启用光源 ${sourceIndex + 1}"><span class="switch-thumb"></span></button>
          <button type="button" class="light-remove" aria-label="移除光源 ${sourceIndex + 1}" data-tooltip="移除光源"><span class="ms">delete</span></button>
        </span>
      </div>`;
    const selectBtn = card.querySelector(".light-select");
    const sw = card.querySelector(".switch");
    const removeBtn = card.querySelector(".light-remove");
    selectBtn.addEventListener("click", () => selectLight(source.id));
    sw.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleLightEnabled(source.id);
    });
    removeBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      removeLight(source.id);
    });
    if (selected) {
      const body = document.createElement("div");
      body.className = "light-body";
      for (const meta of LIGHT_SLIDER_META) {
        const isNorm = meta.key === "x" || meta.key === "y";
        const value = isNorm ? source[meta.key] * 100 : source[meta.key];
        const ref = createSlider({
          ...meta,
          id: "light." + meta.key,
          value,
          onInput: (v) => setLightField(source.id, meta.key, isNorm ? v / 100 : v, false),
          onChange: (v) => setLightField(source.id, meta.key, isNorm ? v / 100 : v, true),
        });
        app.lightRefs[meta.key] = ref;
        body.appendChild(ref.field);
      }
      card.appendChild(body);
    }
    els.lightList.appendChild(card);
  });
  syncLightMarkerStates();
}

function renderLightsUI() {
  renderLightCards();
  renderLightMarkers();
}

function syncLightsUI() {
  renderLightsUI();
}

function syncAllUIFromState() {
  const st = getState();
  if (!st) return;
  syncDevelopSliders();
  syncMixerUI();
  syncToneCurveUI();
  syncColorGradingUI();
  syncEffectSliders();
  els.currentPresetName.textContent = st.presetName || "原片";
  els.overlaySwitch.setAttribute("aria-checked", st.masks.overlayShow ? "true" : "false");
}

/* ==========================================================================
 * Preview cache
 * ========================================================================== */

async function buildPreviewCache(photo, token) {
  const img = await loadImage(photo.urls.preview);
  if (token !== app.selectToken) return null;
  const naturalW = img.naturalWidth || img.width;
  const naturalH = img.naturalHeight || img.height;
  const scale = Math.min(1, RENDER_MAX / Math.max(naturalW, naturalH));
  const W = Math.max(1, Math.round(naturalW * scale));
  const H = Math.max(1, Math.round(naturalH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, W, H);
  const sourceData = ctx.getImageData(0, 0, W, H).data;

  const masks = await loadMaskBitmaps(photo.masks || [], W, H);
  if (token !== app.selectToken) return null;
  return {
    photoId: photo.id,
    image: img,
    width: W,
    height: H,
    sourceData,
    masks,
    graded: null,
  };
}

async function loadMaskBitmaps(maskItems, W, H) {
  const masks = {};
  if (!maskItems.length) return masks;
  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = W;
  maskCanvas.height = H;
  const maskCtx = maskCanvas.getContext("2d", { willReadFrequently: true });
  maskCtx.imageSmoothingEnabled = true;
  maskCtx.imageSmoothingQuality = "high";
  const images = await Promise.all(
    maskItems.map((mask) =>
      loadImage(mask.url).then(
        (image) => ({ mask, image }),
        () => null
      )
    )
  );
  for (const item of images) {
    if (!item) continue;
    maskCtx.clearRect(0, 0, W, H);
    maskCtx.drawImage(item.image, 0, 0, W, H);
    const pixels = maskCtx.getImageData(0, 0, W, H).data;
    const gray = new Uint8Array(W * H);
    for (let px = 0, i = 0; px < gray.length; px++, i += 4) gray[px] = pixels[i];
    masks[item.mask.role] = gray;
  }
  return masks;
}

function clearCanvasForLoading() {
  els.canvasShell.hidden = true;
  els.canvasShell.classList.remove("is-split", "is-zoomed");
  els.compareLine.hidden = true;
  els.maskFloat.hidden = true;
  app.painting = null;
  setPaintLayerVisible(false);
  app.lightDrag = null;
  if (els.lightLayer) els.lightLayer.hidden = true;
  app.histogramDrag = null;
  app.histogramHandleDrag = null;
  hideHistogramBubble();
  updateHistogramReadouts();
}

function readThemeColor(varName, fallback) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
  return value || fallback;
}

/* ==========================================================================
 * Preview rendering + histogram
 * ========================================================================== */

function scheduleRender() {
  if (app.renderQueued) return;
  app.renderQueued = true;
  requestAnimationFrame(() => {
    app.renderQueued = false;
    renderNow();
  });
}

function renderNow() {
  const photo = getActive();
  const cache = app.cache;
  if (!photo || !cache || cache.photoId !== photo.id) return;
  const t0 = performance.now();
  try {
    const graded = Engine.gradePixels(
      cache.sourceData,
      cache.width,
      cache.height,
      cache.masks,
      photo.state
    );
    cache.graded = graded;
    app.graded = graded;
  } catch (err) {
    console.error("Render failed:", err);
    cache.graded = cache.sourceData;
  }
  app.lastRenderMs = Math.round(performance.now() - t0);
  paintDisplay();
  updateHistogram();
}

function overlayActive() {
  const st = getState();
  const photo = getActive();
  if (
    !st ||
    !photo ||
    app.activeTab !== "masks" ||
    !st.masks.overlayShow ||
    !st.masks.selected ||
    !app.cache ||
    !app.cache.masks[st.masks.selected] ||
    app.showOriginal
  ) {
    return false;
  }
  const meta = (photo.masks || []).find((m) => m.role === st.masks.selected);
  if (!meta) return false;
  if ((meta.manual || meta.role === "manual") && Number(meta.coverage || 0) <= 0 && !app.painting) {
    return false;
  }
  return true;
}

function paintDisplay() {
  const photo = getActive();
  const cache = app.cache;
  if (!photo || !cache || !cache.graded) return;
  const W = cache.width;
  const H = cache.height;
  const canvas = els.photoCanvas;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  let data = app.showOriginal ? cache.sourceData : cache.graded;
  const st = photo.state;
  if (overlayActive()) {
    data = Engine.applyMaskOverlay(
      data,
      W,
      H,
      cache.masks[st.masks.selected],
      app.overlayColor
    );
  }
  if (!app.showOriginal && app.split.enabled) {
    const splitData = new Uint8ClampedArray(data);
    const cut = Math.round(clamp(app.split.x, 0.02, 0.98) * W);
    const rowBytes = cut * 4;
    if (cut > 0) {
      for (let y = 0; y < H; y++) {
        const start = y * W * 4;
        splitData.set(cache.sourceData.subarray(start, start + rowBytes), start);
      }
    }
    data = splitData;
  }
  ctx.putImageData(new ImageData(data instanceof Uint8ClampedArray ? data : new Uint8ClampedArray(data), W, H), 0, 0);
  els.canvasShell.classList.toggle("is-split", !app.showOriginal && app.split.enabled);
  els.compareLine.hidden = !( !app.showOriginal && app.split.enabled );
  if (!els.compareLine.hidden) {
    els.compareLine.style.left = `${clamp(app.split.x, 0.02, 0.98) * 100}%`;
  }
  updateMaskFloat();
}

function updateMaskFloat() {
  const photo = getActive();
  const st = getState();
  const cache = app.cache;
  const visible =
    Boolean(photo && st && cache) &&
    overlayActive() &&
    !app.split.enabled;
  els.maskFloat.hidden = !visible;
  if (!visible) return;
  const meta = (photo.masks || []).find((m) => m.role === st.masks.selected);
  if (!meta) {
    els.maskFloat.hidden = true;
    return;
  }
  els.maskFloatIcon.textContent = meta.icon || "layers";
  els.maskFloatText.textContent = `${meta.label}蒙版叠加`;
}

function drawEmptyHistogram() {
  const canvas = els.histogramCanvas;
  if (!canvas) return;
  updateHistogramReadouts();
  const ctx = canvas.getContext("2d");
  const W = canvas.width;
  const H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  ctx.strokeStyle = readThemeColor("--hist-grid", "rgba(255,255,255,.08)");
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const x = Math.round((W * i) / 4) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,255,255,0.42)";
  ctx.font = "500 22px Roboto, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(t("等待一张照片"), W / 2, H / 2);
}

function updateHistogram() {
  const canvas = els.histogramCanvas;
  if (!canvas) return;
  updateHistogramReadouts();
  const cache = app.cache;
  if (!cache || !cache.graded) {
    drawEmptyHistogram();
    return;
  }
  let data = app.showOriginal ? cache.sourceData : cache.graded;
  let W = cache.width;
  let H = cache.height;
  let hist;
  try {
    hist = Engine.computeHistogram(data, W, H, 128);
  } catch (err) {
    drawEmptyHistogram();
    return;
  }
  const ctx = canvas.getContext("2d");
  const cw = canvas.width;
  const ch = canvas.height;
  ctx.clearRect(0, 0, cw, ch);
  ctx.save();
  ctx.globalCompositeOperation = "source-over";

  // Soft grid
  ctx.strokeStyle = readThemeColor("--hist-grid", "rgba(255,255,255,.08)");
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const x = Math.round((cw * i) / 4) + 0.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, ch);
    ctx.stroke();
  }
  for (let i = 1; i < 2; i++) {
    const y = Math.round((ch * i) / 2) + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(cw, y);
    ctx.stroke();
  }

  const bins = 128;
  const padB = 6;
  const height = ch - padB;
  const curve = (arr, color, alpha, strokeOnly = false) => {
    let maxVal = 1;
    for (let i = 0; i < bins; i++) if (arr[i] > maxVal) maxVal = arr[i];
    ctx.beginPath();
    const x0 = 0;
    const y0 = ch - padB;
    ctx.moveTo(x0, y0);
    for (let i = 0; i < bins; i++) {
      const x = (i / (bins - 1)) * cw;
      const norm = Math.pow(arr[i] / maxVal, 0.82);
      const y = ch - padB - norm * height;
      ctx.lineTo(x, y);
    }
    if (!strokeOnly) {
      ctx.lineTo(cw, y0);
      ctx.closePath();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  };
  ctx.globalCompositeOperation = "screen";
  curve(hist.r, readThemeColor("--hist-r", "#ff8f86"), 0.52);
  curve(hist.g, readThemeColor("--hist-g", "#8fe3a0"), 0.48);
  curve(hist.b, readThemeColor("--hist-b", "#96b4ff"), 0.52);
  ctx.globalCompositeOperation = "source-over";
  curve(hist.l, readThemeColor("--hist-l", "rgba(255,255,255,.78)"), 0.85, true);
  ctx.restore();
}

/* -------------------------------------------------------------------------
 * Interactive histogram: drag for exposure/contrast, handles for compression
 * ---------------------------------------------------------------------- */

function histogramHandleLabel(key) {
  return key === "shadowCompress" ? "暗部压缩" : "高光压缩";
}

function positionHistogramHandle(handle, value) {
  if (!handle || !els.histogramStage) return;
  const usable = Math.max(1, els.histogramStage.clientHeight - 8 - handle.offsetHeight);
  handle.style.bottom = `${4 + (clamp(Number(value) || 0, 0, 100) / 100) * usable}px`;
}

function updateHistogramReadouts() {
  const st = getState();
  const shadow = st ? clamp(Number(st.adjust.shadowCompress) || 0, 0, 100) : 0;
  const highlight = st ? clamp(Number(st.adjust.highlightCompress) || 0, 0, 100) : 0;
  if (els.histShadowValue) els.histShadowValue.textContent = String(Math.round(shadow));
  if (els.histHighlightValue) els.histHighlightValue.textContent = String(Math.round(highlight));
  if (els.histogramShadowHandle) {
    els.histogramShadowHandle.setAttribute("aria-valuenow", String(Math.round(shadow)));
    positionHistogramHandle(els.histogramShadowHandle, shadow);
  }
  if (els.histogramHighlightHandle) {
    els.histogramHighlightHandle.setAttribute("aria-valuenow", String(Math.round(highlight)));
    positionHistogramHandle(els.histogramHighlightHandle, highlight);
  }
  if (els.histogramStage) {
    els.histogramStage.classList.toggle("is-empty", !st || !app.cache);
  }
}

function histogramDragReadout(exposure, contrast) {
  return t("曝光 {0} · 对比度 {1}", [formatEv(exposure), formatSignedInt(contrast)]);
}

function histogramCompressReadout(key, value) {
  const template = key === "shadowCompress" ? "暗部压缩 {0}%" : "高光压缩 {0}%";
  return t(template, [Math.round(value)]);
}

function showHistogramBubble(text, clientX, clientY) {
  if (!els.histogramDragBubble || !els.histogramStage) return;
  const rect = els.histogramStage.getBoundingClientRect();
  if (rect.width <= 0) return;
  const x = clamp(clientX - rect.left, Math.min(82, rect.width / 2), Math.max(rect.width - 82, rect.width / 2));
  const y = clamp(clientY - rect.top, Math.min(38, rect.height), rect.height);
  els.histogramDragBubble.textContent = text;
  els.histogramDragBubble.style.left = `${x}px`;
  els.histogramDragBubble.style.top = `${y}px`;
  els.histogramDragBubble.hidden = false;
}

function hideHistogramBubble() {
  if (app.histogramBubbleTimer) {
    clearTimeout(app.histogramBubbleTimer);
    app.histogramBubbleTimer = null;
  }
  if (els.histogramDragBubble) els.histogramDragBubble.hidden = true;
}

function startHistogramDrag(event) {
  if (event.button !== undefined && event.button !== 0) return;
  const st = getState();
  if (!st || !app.cache) return;
  event.preventDefault();
  const canvas = els.histogramCanvas;
  app.histogramDrag = {
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    exposure: Number(st.adjust.exposure) || 0,
    contrast: Number(st.adjust.contrast) || 0,
    changed: false,
  };
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch (err) {
    /* ignore */
  }
  showHistogramBubble(histogramDragReadout(app.histogramDrag.exposure, app.histogramDrag.contrast), event.clientX, event.clientY);
}

function moveHistogramDrag(event) {
  const drag = app.histogramDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  const st = getState();
  if (!st) return;
  const rect = els.histogramCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return;
  event.preventDefault();
  const exposure = Math.round(clamp(drag.exposure + ((event.clientX - drag.startX) / rect.width) * 2.0, -2, 2) * 100) / 100;
  const contrast = Math.round(clamp(drag.contrast - ((event.clientY - drag.startY) / rect.height) * 100, -100, 100));
  if (exposure === Number(st.adjust.exposure) && contrast === Number(st.adjust.contrast)) {
    showHistogramBubble(histogramDragReadout(exposure, contrast), event.clientX, event.clientY);
    return;
  }
  st.adjust.exposure = exposure;
  st.adjust.contrast = contrast;
  drag.changed = true;
  markCustom();
  const expRef = app.sliders.develop.get("exposure");
  const conRef = app.sliders.develop.get("contrast");
  if (expRef) expRef.setValue(exposure);
  if (conRef) conRef.setValue(contrast);
  showHistogramBubble(histogramDragReadout(exposure, contrast), event.clientX, event.clientY);
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function endHistogramDrag(event) {
  const drag = app.histogramDrag;
  if (!drag || (event.pointerId !== undefined && drag.pointerId !== event.pointerId)) return;
  app.histogramDrag = null;
  try {
    els.histogramCanvas.releasePointerCapture(drag.pointerId);
  } catch (err) {
    /* ignore */
  }
  hideHistogramBubble();
  if (drag.changed) {
    commitHistory();
    fireChange();
    scheduleRender();
  }
}

function applyHistogramCompress(key, value, commit = false) {
  const st = getState();
  if (!st) return;
  const next = Math.round(clamp(Number(value) || 0, 0, 100));
  st.adjust[key] = next;
  markCustom();
  const ref = app.sliders.develop.get(key);
  if (ref) ref.setValue(next);
  updateHistogramReadouts();
  if (commit) commitHistory();
  else scheduleHistoryCommit();
  fireChange();
  scheduleRender();
}

function startHistogramHandleDrag(event, handle) {
  if (event.button !== undefined && event.button !== 0) return;
  const st = getState();
  if (!st || !app.cache) return;
  event.preventDefault();
  event.stopPropagation();
  const key = handle.dataset.target;
  const startValue = clamp(Number(st.adjust[key]) || 0, 0, 100);
  const usable = Math.max(1, els.histogramStage.clientHeight - 8 - handle.offsetHeight);
  app.histogramHandleDrag = {
    pointerId: event.pointerId,
    key,
    handle,
    startY: event.clientY,
    startValue,
    usable,
    changed: false,
  };
  try {
    handle.setPointerCapture(event.pointerId);
  } catch (err) {
    /* ignore */
  }
  showHistogramBubble(histogramCompressReadout(key, startValue), event.clientX, event.clientY);
}

function moveHistogramHandleDrag(event) {
  const drag = app.histogramHandleDrag;
  if (!drag || drag.pointerId !== event.pointerId) return;
  const st = getState();
  if (!st) return;
  event.preventDefault();
  const next = Math.round(
    clamp(drag.startValue + (-(event.clientY - drag.startY) / drag.usable) * 100, 0, 100)
  );
  if (next === Number(st.adjust[drag.key])) {
    showHistogramBubble(histogramCompressReadout(drag.key, next), event.clientX, event.clientY);
    return;
  }
  drag.changed = true;
  st.adjust[drag.key] = next;
  markCustom();
  const ref = app.sliders.develop.get(drag.key);
  if (ref) ref.setValue(next);
  updateHistogramReadouts();
  showHistogramBubble(histogramCompressReadout(drag.key, next), event.clientX, event.clientY);
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function endHistogramHandleDrag(event) {
  const drag = app.histogramHandleDrag;
  if (!drag || (event.pointerId !== undefined && drag.pointerId !== event.pointerId)) return;
  app.histogramHandleDrag = null;
  try {
    drag.handle.releasePointerCapture(drag.pointerId);
  } catch (err) {
    /* ignore */
  }
  hideHistogramBubble();
  if (drag.changed) {
    commitHistory();
    fireChange();
    scheduleRender();
  }
}

function handleHistogramHandleKey(event, handle) {
  const st = getState();
  if (!st || !app.cache) return;
  const key = handle.dataset.target;
  let next = Number(st.adjust[key]) || 0;
  if (event.key === "ArrowUp" || event.key === "ArrowRight") next += 2;
  else if (event.key === "ArrowDown" || event.key === "ArrowLeft") next -= 2;
  else if (event.key === "PageUp") next += 10;
  else if (event.key === "PageDown") next -= 10;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = 100;
  else return;
  event.preventDefault();
  applyHistogramCompress(key, next, false);
  const rect = handle.getBoundingClientRect();
  showHistogramBubble(histogramCompressReadout(key, next), rect.left + rect.width / 2, rect.top);
  if (app.histogramBubbleTimer) clearTimeout(app.histogramBubbleTimer);
  app.histogramBubbleTimer = setTimeout(() => {
    app.histogramBubbleTimer = null;
    hideHistogramBubble();
  }, 1200);
}

/* ==========================================================================
 * Canvas layout, zoom, pan, compare
 * ========================================================================== */

function layoutCanvas() {
  const cache = app.cache;
  if (!cache || els.canvasShell.hidden) return;
  const viewport = els.stageViewport;
  const vw = viewport.clientWidth;
  const vh = viewport.clientHeight;
  if (vw <= 0 || vh <= 0) return;
  const padX = vw < 560 ? 20 : 56;
  const padY = vh < 460 ? 20 : 46;
  const scale = Math.min((vw - padX) / cache.width, (vh - padY) / cache.height);
  const w = Math.max(40, Math.floor(cache.width * scale));
  const h = Math.max(40, Math.floor(cache.height * scale));
  els.canvasShell.style.width = `${w}px`;
  els.canvasShell.style.height = `${h}px`;
  applyCanvasTransform();
}

function updateZoomUI() {
  els.zoomLabel.textContent = app.zoom <= 1.001 ? "适应" : `${app.zoom.toFixed(1)}×`;
  els.zoomOutBtn.disabled = app.zoom <= 1.001;
  els.zoomInBtn.disabled = app.zoom >= 4;
  els.canvasShell.classList.toggle("is-zoomed", app.zoom > 1.001);
  if (app.zoom <= 1.001) {
    app.panX = 0;
    app.panY = 0;
  }
}

function applyCanvasTransform() {
  els.canvasShell.style.transform = `translate(${app.panX}px, ${app.panY}px) scale(${app.zoom})`;
}

function setZoom(value, resetPanIfFit = true) {
  const next = clamp(value, 1, 4);
  if (next <= 1.001 && resetPanIfFit) {
    app.panX = 0;
    app.panY = 0;
  }
  app.zoom = next;
  updateZoomUI();
  applyCanvasTransform();
}

function zoomBy(delta) {
  setZoom(Math.round((app.zoom + delta) * 100) / 100);
}

function resetZoom() {
  setZoom(1);
}

function setOriginalView(on) {
  app.showOriginal = Boolean(on);
  if (app.showOriginal && app.split.enabled) {
    app.split.enabled = false;
    els.canvasShell.classList.remove("is-split");
    els.compareLine.hidden = true;
  }
  els.originalBtn.classList.toggle("is-active", app.showOriginal);
  els.originalBtn.setAttribute("aria-pressed", app.showOriginal ? "true" : "false");
  els.splitBtn.classList.toggle("is-active", app.split.enabled);
  els.splitBtn.setAttribute("aria-pressed", app.split.enabled ? "true" : "false");
  paintDisplay();
  updateHistogram();
}

function setSplitView(on) {
  if (app.showOriginal) {
    app.showOriginal = false;
    els.originalBtn.classList.remove("is-active");
    els.originalBtn.setAttribute("aria-pressed", "false");
  }
  app.split.enabled = Boolean(on);
  els.splitBtn.classList.toggle("is-active", app.split.enabled);
  els.splitBtn.setAttribute("aria-pressed", app.split.enabled ? "true" : "false");
  paintDisplay();
}

function toggleOriginal() {
  if (!app.cache) return;
  setOriginalView(!app.showOriginal);
}

function toggleSplit() {
  if (!app.cache) return;
  setSplitView(!app.split.enabled);
}

/* ==========================================================================
 * Filmstrip + stage header
 * ========================================================================== */

function updatePhotoCount() {
  els.photoCount.textContent = String(app.photos.length);
}

function displayPhotoTitle(photo, fallback = "") {
  const title = (photo && (photo.title || photo.name)) || fallback;
  if (photo && photo.stack && title) {
    const prefix = "堆栈作品 · ";
    if (title.startsWith(prefix)) {
      const label = photo.stack.label || title.slice(prefix.length);
      return t("堆栈作品 · {0}", [t(label)]);
    }
  }
  return title;
}

function renderFilmstrip() {
  updatePhotoCount();
  clearNode(els.filmTrack);
  for (const photo of app.photos) {
    const tile = document.createElement("div");
    tile.className = "film-tile" + (photo.id === app.activeId ? " is-active" : "");
    tile.dataset.id = photo.id;
    tile.tabIndex = 0;
    tile.setAttribute("role", "button");
    tile.setAttribute(
      "aria-label",
      `${displayPhotoTitle(photo)}${photo.id === app.activeId ? t("，当前照片") : ""}`
    );
    tile.title = `${displayPhotoTitle(photo)} · ${photo.width}×${photo.height}`;
    const img = new Image();
    img.src = photo.urls.thumb;
    img.alt = displayPhotoTitle(photo);
    img.loading = "lazy";
    img.draggable = false;
    const check = document.createElement("span");
    check.className = "film-check";
    check.innerHTML = '<span class="ms">check</span>';
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "film-remove";
    remove.setAttribute("aria-label", `移除 ${displayPhotoTitle(photo)}`);
    remove.title = "移除照片";
    remove.innerHTML = '<span class="ms">close</span>';
    tile.append(img, check, remove);
    if (photo.stack) {
      const badge = document.createElement("span");
      badge.className = "film-stack-badge";
      badge.innerHTML = `<span class="ms">photo_library</span>${photo.stack.count}`;
      tile.appendChild(badge);
    }
    tile.addEventListener("click", (event) => {
      if (event.target.closest(".film-remove")) return;
      if (photo.id !== app.activeId) selectPhoto(photo.id);
    });
    tile.addEventListener("keydown", (event) => {
      if (event.target !== tile) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (photo.id !== app.activeId) selectPhoto(photo.id);
      }
    });
    remove.addEventListener("click", (event) => {
      event.stopPropagation();
      confirmRemovePhoto(photo);
    });
    els.filmTrack.appendChild(tile);
  }
  if (!app.photos.length) {
    const hint = document.createElement("span");
    hint.className = "film-empty-hint";
    hint.textContent = "还没有照片，导入一张开始创作";
    els.filmTrack.appendChild(hint);
  }
  const add = document.createElement("button");
  add.type = "button";
  add.className = "film-add";
  add.innerHTML = '<span class="ms">add</span><span>导入</span>';
  add.setAttribute("aria-label", "导入照片");
  add.addEventListener("click", openImportDialog);
  els.filmTrack.appendChild(add);
  const activeTile = els.filmTrack.querySelector(".film-tile.is-active");
  if (activeTile) {
    activeTile.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }
}

function updateStageHeader(photo) {
  if (!photo) {
    els.stageTitle.textContent = t("选择一张照片");
    els.stageSub.textContent = t("导入照片，开启你的灵感工作流");
    els.stageTitle.title = "";
    els.stageChip.hidden = true;
    els.stageIcon.textContent = "photo";
    return;
  }
  els.stageTitle.textContent = displayPhotoTitle(photo, t("未命名照片"));
  els.stageTitle.title = displayPhotoTitle(photo);
  const parts = [`${photo.width} × ${photo.height}`];
  const meta = photo.maskMeta || {};
  const masks = photo.masks || [];
  const aiMasks = masks.filter((m) => m.role !== "manual" && !m.manual);
  const hasAiMasks = aiMasks.length > 0;
  const manualMask = masks.find((m) => m.role === "manual" || m.manual);
  const hasManualMask = Boolean(manualMask && Number(manualMask.coverage || 0) > 0);
  if (photo.stack) {
    parts.push(t("{0} · {1} 张合成", [t(photo.stack.label || ""), photo.stack.count]));
  }
  if (hasAiMasks) {
    if (meta.model && !meta.fallback) {
      parts.push(t(meta.person ? "AI 人像蒙版" : "AI 主体蒙版"));
    } else if (meta.fallback) {
      parts.push(t("本地蒙版"));
    }
    parts.push(
      t("{0} 个 AI 蒙版{1}", [aiMasks.length, hasManualMask ? " + " + t("手动蒙版") : ""])
    );
  } else if (hasManualMask) {
    parts.push(t("手动蒙版"));
  } else {
    parts.push(t("AI 蒙版未生成"));
  }
  els.stageSub.textContent = parts.join(" · ");
  els.stageChip.hidden = false;
  els.stageChipText.textContent = hasAiMasks ? "AI 蒙版就绪" : hasManualMask ? "手动蒙版可用" : "蒙版稍后生成";
  els.stageChip.dataset.state = hasAiMasks ? "ready" : hasManualMask ? "manual" : "skipped";
  if (photo.stack) els.stageIcon.textContent = "photo_library";
  else if (!hasAiMasks && !hasManualMask) els.stageIcon.textContent = "photo";
  else if (!hasAiMasks) els.stageIcon.textContent = "brush";
  else if (meta.person) els.stageIcon.textContent = "person";
  else if (aiMasks.some((m) => m.role === "sky")) els.stageIcon.textContent = "landscape";
  else els.stageIcon.textContent = "center_focus_strong";
}

/* ==========================================================================
 * Tab navigation
 * ========================================================================== */

const TAB_META = {
  develop: {
    title: "调色",
    subtitle: "像 Lightroom 一样，精细掌控光影与色彩",
    reset: "重置全局调色、曲线、混色器与色彩分级",
  },
  masks: {
    title: "蒙版",
    subtitle: "AI 自动识别，或手动扣取你需要的区域",
    reset: "重置全部蒙版调整",
  },
  presets: {
    title: "预设",
    subtitle: "精选滤镜与蒙版调色方案，一键出片",
    reset: "还原到原片",
  },
  effects: {
    title: "效果",
    subtitle: "光源、HDR、镜头虚化与像素效果",
    reset: "重置光影、HDR、虚化与像素效果",
  },
  stack: {
    title: "图片堆栈",
    subtitle: "多张照片合成一张：降噪、光轨、HDR 与全景深",
    reset: null,
  },
};

function setTab(tab, options = {}) {
  if (!TAB_META[tab]) return;
  const old = app.activeTab;
  app.activeTab = tab;
  for (const item of els.railItems) {
    const active = item.dataset.tab === tab;
    item.classList.toggle("is-active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  }
  for (const panel of els.panels) {
    panel.classList.toggle("is-active", panel.dataset.panel === tab);
  }
  const meta = TAB_META[tab];
  els.panelTitle.textContent = meta.title;
  els.panelSubtitle.textContent = meta.subtitle;
  els.resetTabBtn.hidden = !meta.reset || !app.activeId;
  if (meta.reset) {
    els.resetTabBtn.dataset.tooltip = meta.reset;
    els.resetTabBtn.setAttribute("aria-label", meta.reset);
  }
  if (!options.keepScroll) els.inspectorScroll.scrollTop = 0;

  if (tab === "masks") {
    renderMasksPanel();
  } else if (tab === "presets") {
    renderPresetsPanel();
  } else if (tab === "stack") {
    ensureStackPicks();
    renderStackPanel();
  } else if (tab === "effects") {
    syncEffectSliders();
    refreshStretchLabels();
  } else if (tab === "develop") {
    syncDevelopSliders();
    els.currentPresetName.textContent = getState() ? getState().presetName : "原片";
  }
  if (old === "masks" || tab === "masks") {
    paintDisplay();
  }
  if (app.cache && tab === "develop") updateHistogram();
  updatePaintLayer();
  updateLightLayerVisibility();
}

function handleRailClick(tab) {
  if (app.activeTab === tab) {
    if (tab === "stack") ensureStackPicks();
    return;
  }
  setTab(tab);
}

/* ==========================================================================
 * Masks panel
 * ========================================================================== */

const MASK_SLIDERS = [
  { key: "opacity", label: "局部强度", icon: "opacity", min: 0, max: 100, step: 1, defaultValue: 100, format: formatPercent },
  { key: "exposure", label: "曝光", icon: "exposure", min: -1.5, max: 1.5, step: 0.05, defaultValue: 0, bipolar: true, format: formatEv },
  { key: "contrast", label: "对比度", icon: "contrast", min: -100, max: 100, step: 1, defaultValue: 0, bipolar: true, format: formatSignedInt },
  { key: "highlights", label: "高光", icon: "brightness_high", min: -100, max: 100, step: 1, defaultValue: 0, bipolar: true, format: formatSignedInt },
  { key: "shadows", label: "阴影", icon: "brightness_low", min: -100, max: 100, step: 1, defaultValue: 0, bipolar: true, format: formatSignedInt },
  { key: "saturation", label: "饱和度", icon: "water_drop", min: -100, max: 100, step: 1, defaultValue: 0, bipolar: true, format: formatSignedInt },
  { key: "temperature", label: "色温", icon: "thermostat", min: -100, max: 100, step: 1, defaultValue: 0, bipolar: true, format: formatSignedInt },
  { key: "tint", label: "色调", icon: "colorize", min: -100, max: 100, step: 1, defaultValue: 0, bipolar: true, format: formatSignedInt },
  { key: "clarity", label: "清晰度", icon: "blur_on", min: -100, max: 100, step: 1, defaultValue: 0, bipolar: true, format: formatSignedInt },
  { key: "blur", label: "虚化", icon: "camera", min: 0, max: 100, step: 1, defaultValue: 0, format: formatPercent },
];

function aiLookKeyFor(photo) {
  const meta = photo.maskMeta || {};
  if (meta.person) return "portrait";
  if ((photo.masks || []).some((m) => m.role === "sky")) return "landscape";
  return "object";
}

function aiLookCopy(key) {
  if (key === "portrait") {
    return {
      icon: "face_retouching_natural",
      title: "AI 人像自动调色",
      desc: "肤色提亮柔化 · 背景压暗虚化",
    };
  }
  if (key === "landscape") {
    return {
      icon: "landscape",
      title: "AI 风景自动调色",
      desc: "天空与云层增强 · 阴影层次提升",
    };
  }
  return {
    icon: "center_focus_strong",
    title: "AI 主体自动调色",
    desc: "主体提亮增强 · 背景降饱和压暗",
  };
}

function layerHasRecipe(layer, recipe) {
  const entries = Object.entries(recipe.values || {});
  if (!entries.length) return false;
  return entries.every(([key, value]) => Math.abs((Number(layer[key]) || 0) - value) < 0.006);
}

function aiMasksFor(photo) {
  return ((photo && photo.masks) || []).filter((m) => m.role !== "manual" && !m.manual);
}

function manualMaskFor(photo) {
  return ((photo && photo.masks) || []).find((m) => m.role === "manual" || m.manual) || null;
}

function refreshMaskModeSeg() {
  if (!els.maskModeSeg) return;
  for (const btn of els.maskModeSeg.querySelectorAll(".seg-btn")) {
    const active = btn.dataset.mode === app.maskMode;
    btn.classList.toggle("is-selected", active);
    btn.setAttribute("aria-checked", active ? "true" : "false");
  }
}

function setMaskMode(mode) {
  if (mode !== "ai" && mode !== "manual") return;
  const photo = getActive();
  const st = getState();
  if (!photo || !st) return;
  if (app.maskMode === mode) return;
  app.maskMode = mode;
  const ai = aiMasksFor(photo);
  const manual = manualMaskFor(photo);
  if (mode === "manual") {
    st.masks.overlayShow = true;
    st.masks.selected = manual ? "manual" : null;
    if (app.showOriginal) setOriginalView(false);
    if (app.split.enabled) setSplitView(false);
  } else {
    const current = st.masks.selected;
    st.masks.selected = ai.some((m) => m.role === current) ? current : (ai[0] && ai[0].role) || null;
  }
  scheduleSaveState();
  renderMasksPanel();
  paintDisplay();
}

function appendMaskCard(container, mask, st) {
  const role = mask.role;
  const layer = st.masks.layers[role] || Engine.DEFAULT_LAYER;
  const selected = st.masks.selected === role;
  const isManual = role === "manual";
  const card = document.createElement("div");
  card.className = `mask-card${selected ? " is-selected" : ""}${layer.enabled === false ? " is-off" : ""}`;
  card.dataset.role = role;
  const thumbHtml = isManual
    ? '<span class="mask-thumb is-manual"><span class="ms">brush</span></span>'
    : `<span class="mask-thumb"><img src="${escapeHtml(mask.url)}" alt="" loading="lazy" draggable="false"></span>`;
  const tag = isManual ? "手动" : "AI 自动";
  const sub = isManual
    ? `${mask.subtitle || "手动绘制 · 可继续编辑"} · 覆盖 ${Number(mask.coverage || 0).toFixed(1)}%`
    : `${mask.subtitle || "自动生成蒙版"} · 覆盖 ${Number(mask.coverage || 0).toFixed(1)}%`;
  const head = document.createElement("div");
  head.className = "mask-card-head";
  head.innerHTML = `
    <button type="button" class="mask-select" aria-expanded="${selected ? "true" : "false"}">
      ${thumbHtml}
      <span class="mask-meta">
        <span class="mask-title-row"><span class="mask-title">${escapeHtml(mask.label)}</span><span class="auto-tag${isManual ? " manual-tag" : ""}">${tag}</span></span>
        <span class="mask-sub">${escapeHtml(sub)}</span>
      </span>
    </button>
    <span class="mask-head-actions">
      <button type="button" class="switch" role="switch" aria-checked="${layer.enabled === false ? "false" : "true"}" aria-label="启用${escapeHtml(mask.label)}蒙版"><span class="switch-thumb"></span></button>
      <button type="button" class="mask-expand" tabindex="-1" aria-hidden="true"><span class="ms">expand_more</span></button>
    </span>`;
  const selectBtn = head.querySelector(".mask-select");
  const sw = head.querySelector(".switch");
  const expand = head.querySelector(".mask-expand");
  selectBtn.addEventListener("click", () => selectMask(role));
  expand.addEventListener("click", () => selectMask(role));
  sw.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleMaskEnabled(role);
  });
  card.appendChild(head);

  if (selected) {
    const body = document.createElement("div");
    body.className = "mask-body";
    const recipeLabel = document.createElement("div");
    recipeLabel.className = "recipe-label";
    recipeLabel.textContent = "预设蒙版滤镜";
    body.appendChild(recipeLabel);
    const recipes = MASK_RECIPES[role] || (isManual ? MASK_RECIPES.subject : []);
    const recipeWrap = document.createElement("div");
    recipeWrap.className = "mask-recipes";
    for (const recipe of recipes || []) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "recipe-chip" + (layerHasRecipe(layer, recipe) ? " is-matched" : "");
      chip.innerHTML = `<span class="ms">${escapeHtml(recipe.icon || "auto_awesome")}</span><span>${escapeHtml(recipe.label)}</span>`;
      chip.addEventListener("click", () => applyMaskRecipe(role, recipe));
      recipeWrap.appendChild(chip);
    }
    body.appendChild(recipeWrap);
    for (const def of MASK_SLIDERS) {
      const ref = createSlider({
        ...def,
        id: `${role}.${def.key}`,
        value: Number(layer[def.key] ?? def.defaultValue),
        onInput: (v) => onMaskSliderInput(role, def.key, v),
        onChange: (v) => onMaskSliderChange(role, def.key, v),
      });
      body.appendChild(ref.field);
    }
    const foot = document.createElement("div");
    foot.className = "mask-foot";
    foot.innerHTML = '<span class="mask-foot-note">局部调整仅作用于蒙版覆盖区域</span>';
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "btn text sm";
    reset.innerHTML = '<span class="ms">restart_alt</span><span>重置此蒙版</span>';
    reset.addEventListener("click", () => resetMaskLayer(role));
    foot.appendChild(reset);
    body.appendChild(foot);
    card.appendChild(body);
  }
  container.appendChild(card);
}

function renderMasksPanel() {
  const photo = getActive();
  const st = getState();
  clearNode(els.maskList);
  refreshMaskModeSeg();
  if (!photo || !st) {
    if (els.aiCta) els.aiCta.hidden = true;
    if (els.manualTools) {
      els.manualTools.hidden = true;
      clearNode(els.manualTools);
    }
    els.overlaySwitch.disabled = true;
    setPaintLayerVisible(false);
    return;
  }
  const ai = aiMasksFor(photo);
  const manual = manualMaskFor(photo);
  const isManual = app.maskMode === "manual";
  els.aiCta.hidden = isManual;
  els.manualTools.hidden = !isManual;
  const overlayAvailable = isManual ? true : ai.length > 0;
  els.overlaySwitch.disabled = !overlayAvailable;
  els.overlaySwitch.setAttribute("aria-checked", overlayAvailable && st.masks.overlayShow ? "true" : "false");

  if (!isManual) {
    clearNode(els.manualTools);
    els.maskPanelNote.textContent =
      "点击蒙版卡片可切换局部调整；关闭开关会停用该蒙版。暂时跳过 AI 蒙版的照片可随时在上方生成，或切换到「手动扣取」。";
    if (!ai.length) {
      els.aiCtaIcon.textContent = "auto_awesome";
      els.aiCtaTitle.textContent = "AI 蒙版已暂时跳过";
      els.aiCtaDesc.textContent = "先专注调色；需要时再为这张照片生成 AI 蒙版";
      els.aiCtaBtn.dataset.look = "";
      els.aiCtaBtn.dataset.action = "generate";
      els.aiCtaBtn.disabled =
        Boolean(app.generatingMasks) || !app.cache || app.cache.photoId !== photo.id;
      els.aiCtaBtn.innerHTML = app.generatingMasks
        ? '<span class="ms">hourglass_top</span><span>AI 正在分析…</span>'
        : '<span class="ms">auto_awesome</span><span>生成 AI 蒙版</span>';
      els.maskFloat.hidden = true;
      els.maskList.innerHTML = `
        <div class="mask-empty-card">
          <div class="mask-empty-icon"><span class="ms">auto_awesome</span></div>
          <strong>这张照片还没有 AI 蒙版</strong>
          <p>导入时选择了「暂时跳过 AI 蒙版」。点击上方按钮生成后，即可使用 AI 人像自动调色、预设蒙版滤镜、背景虚化与局部精修。也可以切换到「手动扣取」，自己涂抹需要的区域。</p>
          <div class="mask-empty-tags"><span>人物 / 主体</span><span>背景</span><span>皮肤</span><span>天空</span><span>高光 / 阴影</span></div>
        </div>`;
      setPaintLayerVisible(false);
      return;
    }
    const lookKey = aiLookKeyFor(photo);
    const copy = aiLookCopy(lookKey);
    els.aiCtaIcon.textContent = copy.icon;
    els.aiCtaTitle.textContent = copy.title;
    els.aiCtaDesc.textContent = copy.desc;
    els.aiCtaBtn.dataset.look = lookKey;
    els.aiCtaBtn.dataset.action = "look";
    els.aiCtaBtn.disabled = false;
    els.aiCtaBtn.innerHTML = '<span class="ms">auto_awesome</span><span>一键应用</span>';
    for (const mask of ai) appendMaskCard(els.maskList, mask, st);
    setPaintLayerVisible(false);
    return;
  }

  els.maskPanelNote.textContent =
    "在预览图上按住拖动即可绘制蒙版；选择「线性 / 径向」拖出渐变过渡，用橡皮擦修整，反选可快速选中背景。切回「AI 自动」不会丢失手动蒙版。";
  renderManualTools(manual);
  if (manual && Number(manual.coverage || 0) > 0) {
    appendMaskCard(els.maskList, manual, st);
  } else {
    els.maskList.innerHTML = `
      <div class="manual-hint-card">
        <span class="manual-hint-icon ms">gesture</span>
        <div>
          <strong>在照片上开始涂抹</strong>
          <p>选择画笔后在预览图上按住拖动，需要调整的区域会被高亮；也可以选线性 / 径向渐变拉出平滑过渡，用橡皮擦修整，或反选选中其余区域。</p>
        </div>
      </div>`;
  }
  setPaintLayerVisible(true);
}

/* Manual mask: brush / eraser painting over the preview ------------------- */

function computeMaskCoverage(mask) {
  if (!mask || !mask.length) return 0;
  let sum = 0;
  for (let i = 0; i < mask.length; i++) sum += mask[i];
  return Math.round((sum / mask.length / 255) * 1000) / 10;
}

function setPaintLayerVisible(visible) {
  if (!els.paintLayer) return;
  els.paintLayer.hidden = !visible;
  if (!visible) {
    els.brushCursor.classList.remove("is-visible");
    els.paintLayer.classList.remove("is-painting");
  }
  updateBrushCursorClass();
}

function updatePaintLayer() {
  const photo = getActive();
  const visible = Boolean(
    photo &&
      app.cache &&
      app.activeTab === "masks" &&
      app.maskMode === "manual" &&
      !app.generatingMasks
  );
  setPaintLayerVisible(visible);
}

function updateBrushCursorClass() {
  if (!els.brushCursor) return;
  els.brushCursor.classList.toggle("is-eraser", app.manualTool === "erase");
  if (els.paintLayer) {
    els.paintLayer.classList.toggle(
      "is-gradient",
      app.manualTool === "linear" || app.manualTool === "radial"
    );
  }
  if (app.manualTool !== "brush" && app.manualTool !== "erase") {
    els.brushCursor.classList.remove("is-visible");
  }
}

function renderManualTools(manual) {
  clearNode(els.manualTools);
  const coverage = manual ? Number(manual.coverage || 0) : 0;
  const hasPainted = coverage > 0;
  const wrap = document.createElement("div");
  wrap.className = "manual-card";
  wrap.innerHTML = `
    <div class="manual-head">
      <div class="manual-icon"><span class="ms">brush</span></div>
      <div class="manual-copy">
        <strong>手动扣取蒙版</strong>
        <span>拖动涂抹，或用线性 / 径向渐变拉出平滑过渡</span>
      </div>
    </div>
    <div class="segmented manual-tool-seg" role="group" aria-label="手动蒙版工具">
      <button type="button" class="seg-btn" data-tool="brush"><span class="ms">brush</span><span>画笔</span></button>
      <button type="button" class="seg-btn" data-tool="erase"><span class="ms">cleaning_services</span><span>橡皮擦</span></button>
      <button type="button" class="seg-btn" data-tool="linear"><span class="ms">gradient</span><span>线性</span></button>
      <button type="button" class="seg-btn" data-tool="radial"><span class="ms">lens_blur</span><span>径向</span></button>
    </div>
    <div class="manual-sliders"></div>
    <div class="manual-actions">
      <span class="manual-coverage">${hasPainted ? `覆盖 ${coverage.toFixed(1)}%` : "尚未绘制"}</span>
      <span class="manual-action-btns">
        <button type="button" class="btn text sm manual-invert"${hasPainted ? "" : " disabled"}><span class="ms">swap_horiz</span><span>反选</span></button>
        <button type="button" class="btn text sm manual-clear"${hasPainted ? "" : " disabled"}><span class="ms">delete</span><span>清除</span></button>
      </span>
    </div>
    <div class="effect-tip"><span class="ms">tips_and_updates</span><span>画笔大小 / 硬度用于画笔与橡皮擦；线性 / 径向渐变由拖动方向与长度决定过渡。涂抹结果会自动保存，切回「AI 自动」不会丢失手动蒙版。</span></div>`;
  els.manualTools.appendChild(wrap);

  const toolButtons = wrap.querySelectorAll(".manual-tool-seg .seg-btn");
  for (const btn of toolButtons) {
    const active = btn.dataset.tool === app.manualTool;
    btn.classList.toggle("is-selected", active);
    btn.setAttribute("aria-checked", active ? "true" : "false");
    btn.addEventListener("click", () => {
      app.manualTool = btn.dataset.tool;
      for (const other of toolButtons) {
        const on = other.dataset.tool === app.manualTool;
        other.classList.toggle("is-selected", on);
        other.setAttribute("aria-checked", on ? "true" : "false");
      }
      updateBrushCursorClass();
    });
  }

  const sliderWrap = wrap.querySelector(".manual-sliders");
  const sizeRef = createSlider({
    id: "manual.size",
    label: "画笔大小",
    icon: "line_weight",
    min: 8,
    max: 240,
    step: 1,
    defaultValue: 60,
    value: app.brushSize,
    format: (v) => `${Math.round(v)}px`,
    onInput: (v) => {
      app.brushSize = v;
    },
    onChange: (v) => {
      app.brushSize = v;
    },
  });
  const hardnessRef = createSlider({
    id: "manual.hardness",
    label: "边缘硬度",
    icon: "contrast",
    min: 0,
    max: 100,
    step: 1,
    defaultValue: 50,
    value: app.brushHardness,
    format: (v) => `${Math.round(v)}%`,
    onInput: (v) => {
      app.brushHardness = v;
    },
    onChange: (v) => {
      app.brushHardness = v;
    },
  });
  sliderWrap.append(sizeRef.field, hardnessRef.field);

  const invertBtn = wrap.querySelector(".manual-invert");
  const clearBtn = wrap.querySelector(".manual-clear");
  invertBtn.addEventListener("click", invertManualMask);
  clearBtn.addEventListener("click", clearManualMask);
}

function ensureManualMaskForEditing() {
  const photo = getActive();
  const st = getState();
  const cache = app.cache;
  if (!photo || !st || !cache) return null;
  if (!Array.isArray(photo.masks)) photo.masks = [];
  let entry = manualMaskFor(photo);
  if (!entry) {
    entry = {
      role: "manual",
      label: "手动蒙版",
      subtitle: "手动绘制 · 可继续编辑",
      icon: "brush",
      coverage: 0,
      file: `${photo.id}_manual.png`,
      url: `/media/masks/${photo.id}_manual.png`,
      width: cache.width,
      height: cache.height,
      manual: true,
    };
    photo.masks.push(entry);
  }
  if (!cache.masks.manual || cache.masks.manual.length !== cache.width * cache.height) {
    cache.masks.manual = new Uint8Array(cache.width * cache.height);
  }
  if (!st.masks.layers.manual) {
    st.masks.layers.manual = { ...Engine.DEFAULT_LAYER };
  }
  app.maskMode = "manual";
  st.masks.selected = "manual";
  st.masks.overlayShow = true;
  st.masks.layers.manual.enabled = true;
  return entry;
}

function stampManualBrush(mask, W, H, cx, cy, radius, hardness, erase) {
  const x0 = Math.max(0, Math.floor(cx - radius - 0.5));
  const x1 = Math.min(W - 1, Math.ceil(cx + radius - 0.5));
  const y0 = Math.max(0, Math.floor(cy - radius - 0.5));
  const y1 = Math.min(H - 1, Math.ceil(cy + radius - 0.5));
  if (x1 < x0 || y1 < y0) return;
  const inner = Math.max(0, radius * hardness - 0.5);
  const soft = Math.max(0.75, radius - inner);
  const r2 = radius * radius;
  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - cy;
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const d2 = dx * dx + dy * dy;
      if (d2 > r2) continue;
      const dist = Math.sqrt(d2);
      let alpha;
      if (dist <= inner) alpha = 1;
      else {
        const t = clamp((radius - dist) / soft, 0, 1);
        alpha = t * t * (3 - 2 * t);
      }
      const idx = y * W + x;
      if (erase) {
        const next = mask[idx] * (1 - alpha);
        if (next < mask[idx]) mask[idx] = next;
      } else {
        const next = Math.round(alpha * 255);
        if (next > mask[idx]) mask[idx] = next;
      }
    }
  }
}

function manualImagePoint(event) {
  const cache = app.cache;
  if (!cache) return null;
  const rect = els.photoCanvas.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  return {
    x: ((event.clientX - rect.left) / rect.width) * cache.width,
    y: ((event.clientY - rect.top) / rect.height) * cache.height,
  };
}

function updateBrushCursor(event) {
  const cache = app.cache;
  if (!cache || !els.brushCursor) return;
  const imgRect = els.photoCanvas.getBoundingClientRect();
  const layerRect = els.paintLayer.getBoundingClientRect();
  if (imgRect.width <= 0) return;
  const size = Math.max(4, (app.brushSize * imgRect.width) / cache.width);
  els.brushCursor.style.width = `${size}px`;
  els.brushCursor.style.height = `${size}px`;
  els.brushCursor.style.left = `${event.clientX - layerRect.left}px`;
  els.brushCursor.style.top = `${event.clientY - layerRect.top}px`;
  els.brushCursor.classList.add("is-visible");
  updateBrushCursorClass();
}

function isManualPaintActive() {
  return Boolean(
    app.activeTab === "masks" &&
      app.maskMode === "manual" &&
      app.cache &&
      getActive() &&
      !app.generatingMasks &&
      !els.paintLayer.hidden
  );
}

function schedulePaintDisplay() {
  if (app.paintRaf) return;
  app.paintRaf = requestAnimationFrame(() => {
    app.paintRaf = null;
    paintDisplay();
  });
}

function composeGradientMask(base, out, W, H, mode, sx, sy, ex, ey) {
  const dx = ex - sx;
  const dy = ey - sy;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-6) {
    out.set(base);
    return;
  }
  if (mode === "linear") {
    for (let y = 0, idx = 0; y < H; y++) {
      const py = y + 0.5 - sy;
      for (let x = 0; x < W; x++, idx++) {
        const t = ((x + 0.5 - sx) * dx + py * dy) / len2;
        const a = Math.round(clamp(1 - t, 0, 1) * 255);
        const b = base[idx];
        out[idx] = a > b ? a : b;
      }
    }
    return;
  }
  const R = Math.sqrt(len2);
  const inner = R * 0.35;
  const feather = Math.max(1, R - inner);
  for (let y = 0, idx = 0; y < H; y++) {
    const py = y + 0.5 - sy;
    for (let x = 0; x < W; x++, idx++) {
      const px = x + 0.5 - sx;
      const d = Math.sqrt(px * px + py * py);
      let a = 0;
      if (d <= inner) a = 255;
      else if (d < R) {
        const t = (d - inner) / feather;
        const s = t * t * (3 - 2 * t);
        a = Math.round((1 - s) * 255);
      }
      const b = base[idx];
      out[idx] = a > b ? a : b;
    }
  }
}

function handlePaintPointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  if (!isManualPaintActive()) return;
  event.preventDefault();
  if (app.showOriginal) setOriginalView(false);
  if (app.split.enabled) setSplitView(false);
  const photo = getActive();
  const cache = app.cache;
  if (!photo || !cache) return;
  const entry = ensureManualMaskForEditing();
  if (!entry) return;
  const pt = manualImagePoint(event);
  if (!pt) return;
  const tool = app.manualTool;
  if (tool === "linear" || tool === "radial") {
    app.painting = {
      pointerId: event.pointerId,
      mode: tool,
      startX: pt.x,
      startY: pt.y,
      lastX: pt.x,
      lastY: pt.y,
      baseMask: new Uint8Array(cache.masks.manual),
      photoId: photo.id,
    };
  } else {
    app.painting = {
      pointerId: event.pointerId,
      mode: tool === "erase" ? "erase" : "brush",
      lastX: pt.x,
      lastY: pt.y,
      photoId: photo.id,
    };
  }
  els.paintLayer.classList.add("is-painting");
  if (app.painting.mode === "brush" || app.painting.mode === "erase") updateBrushCursor(event);
  try {
    els.paintLayer.setPointerCapture(event.pointerId);
  } catch (err) {
    /* ignore */
  }
  if (app.painting.mode === "brush" || app.painting.mode === "erase") {
    stampManualBrush(
      cache.masks.manual,
      cache.width,
      cache.height,
      pt.x,
      pt.y,
      app.brushSize / 2,
      app.brushHardness / 100,
      app.painting.mode === "erase"
    );
  }
  schedulePaintDisplay();
}

function handlePaintPointerMove(event) {
  if (app.painting) {
    if (!app.painting || event.pointerId !== app.painting.pointerId) return;
    if (!isManualPaintActive()) return;
    const pt = manualImagePoint(event);
    const cache = app.cache;
    if (!pt || !cache || !cache.masks.manual) return;
    event.preventDefault();
    if (app.painting.mode === "linear" || app.painting.mode === "radial") {
      if (!app.painting.baseMask) return;
      composeGradientMask(
        app.painting.baseMask,
        cache.masks.manual,
        cache.width,
        cache.height,
        app.painting.mode,
        app.painting.startX,
        app.painting.startY,
        pt.x,
        pt.y
      );
      app.painting.lastX = pt.x;
      app.painting.lastY = pt.y;
      schedulePaintDisplay();
      return;
    }
    updateBrushCursor(event);
    const radius = Math.max(1, app.brushSize / 2);
    const hardness = app.brushHardness / 100;
    const erase = app.painting.mode === "erase";
    const x0 = app.painting.lastX;
    const y0 = app.painting.lastY;
    const dist = Math.hypot(pt.x - x0, pt.y - y0);
    const steps = Math.max(1, Math.ceil(dist / Math.max(1, radius * 0.35)));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      stampManualBrush(
        cache.masks.manual,
        cache.width,
        cache.height,
        x0 + (pt.x - x0) * t,
        y0 + (pt.y - y0) * t,
        radius,
        hardness,
        erase
      );
    }
    app.painting.lastX = pt.x;
    app.painting.lastY = pt.y;
    schedulePaintDisplay();
  } else if (isManualPaintActive()) {
    updateBrushCursor(event);
  }
}

function handlePaintPointerUp(event) {
  if (!app.painting || (event.pointerId !== undefined && event.pointerId !== app.painting.pointerId)) {
    return;
  }
  const pointerId = app.painting.pointerId;
  app.painting = null;
  els.paintLayer.classList.remove("is-painting");
  try {
    els.paintLayer.releasePointerCapture(pointerId);
  } catch (err) {
    /* ignore */
  }
  const photo = getActive();
  const cache = app.cache;
  if (!photo || !cache || !cache.masks.manual) {
    paintDisplay();
    return;
  }
  const entry = manualMaskFor(photo);
  if (entry) {
    entry.coverage = computeMaskCoverage(cache.masks.manual);
    entry.width = cache.width;
    entry.height = cache.height;
    queueManualMaskSave(
      photo.id,
      new Uint8Array(cache.masks.manual),
      cache.width,
      cache.height
    );
  }
  updateStageHeader(photo);
  scheduleSaveState();
  renderMasksPanel();
  paintDisplay();
}

function handlePaintPointerLeave() {
  if (!app.painting) els.brushCursor.classList.remove("is-visible");
}

function manualMaskToBlob(mask, W, H) {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const image = ctx.createImageData(W, H);
    const data = image.data;
    for (let i = 0, j = 0; i < mask.length; i++, j += 4) {
      const v = mask[i];
      data[j] = v;
      data[j + 1] = v;
      data[j + 2] = v;
      data[j + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("无法编码手动蒙版"));
    }, "image/png");
  });
}

function queueManualMaskSave(photoId, maskCopy, W, H) {
  const queue = app.manualSaveQueue;
  queue.pending = { photoId, mask: maskCopy, W, H };
  if (queue.running) return;
  queue.running = true;
  (async () => {
    while (queue.pending) {
      const job = queue.pending;
      queue.pending = null;
      try {
        const blob = await manualMaskToBlob(job.mask, job.W, job.H);
        const res = await fetch(`/api/manual-mask?photoId=${encodeURIComponent(job.photoId)}`, {
          method: "POST",
          headers: { "Content-Type": "image/png" },
          body: blob,
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data || data.ok === false) {
          throw new Error((data && data.error) || `保存失败（${res.status}）`);
        }
        const photo = app.photos.find((p) => p.id === job.photoId);
        const entry = photo && manualMaskFor(photo);
        if (entry && data.mask) Object.assign(entry, data.mask);
      } catch (err) {
        toast(`手动蒙版保存失败：${err.message}`, { icon: "error", duration: 4500 });
      }
    }
    queue.running = false;
  })();
}

async function waitForManualMaskSave() {
  while (app.manualSaveQueue.running || app.manualSaveQueue.pending) {
    await new Promise((resolve) => setTimeout(resolve, 60));
  }
}

function clearManualMask() {
  const photo = getActive();
  const cache = app.cache;
  const entry = manualMaskFor(photo);
  if (!photo || !cache || !entry) return;
  cache.masks.manual = new Uint8Array(cache.width * cache.height);
  entry.coverage = 0;
  entry.width = cache.width;
  entry.height = cache.height;
  queueManualMaskSave(photo.id, new Uint8Array(cache.masks.manual), cache.width, cache.height);
  updateStageHeader(photo);
  scheduleSaveState();
  renderMasksPanel();
  paintDisplay();
  toast("已清除手动蒙版", { icon: "delete", duration: 2000 });
}

function invertManualMask() {
  const photo = getActive();
  const cache = app.cache;
  const entry = manualMaskFor(photo);
  if (!photo || !cache || !entry || !cache.masks.manual || Number(entry.coverage || 0) <= 0) return;
  const mask = cache.masks.manual;
  for (let i = 0; i < mask.length; i++) mask[i] = 255 - mask[i];
  entry.coverage = computeMaskCoverage(mask);
  queueManualMaskSave(photo.id, new Uint8Array(mask), cache.width, cache.height);
  updateStageHeader(photo);
  scheduleSaveState();
  renderMasksPanel();
  paintDisplay();
  toast("已反选手动蒙版", { icon: "swap_horiz", duration: 2000 });
}

function toggleMaskEnabled(role) {
  const st = getState();
  const photo = getActive();
  if (!st || !photo) return;
  const layer = st.masks.layers[role];
  if (!layer) return;
  layer.enabled = layer.enabled === false;
  if (Engine.maskHasAdjustments(layer)) markCustom();
  const card = els.maskList.querySelector(`.mask-card[data-role="${role}"]`);
  if (card) {
    card.classList.toggle("is-off", layer.enabled === false);
    const sw = card.querySelector(".switch");
    if (sw) sw.setAttribute("aria-checked", layer.enabled === false ? "false" : "true");
  }
  scheduleRender();
  commitHistory();
  fireChange();
}

function selectMask(role) {
  const st = getState();
  if (!st) return;
  if (st.masks.selected === role) {
    // Clicking the open card again simply keeps it open; overlay is controlled
    // by its own switch above the list.
    return;
  }
  st.masks.selected = role;
  if (app.activeTab !== "masks") {
    app.activeTab = "masks";
    setTab("masks");
  } else {
    renderMasksPanel();
    paintDisplay();
    scheduleSaveState();
  }
}

function applyMaskRecipe(role, recipe) {
  const st = getState();
  if (!st) return;
  const layer = st.masks.layers[role];
  if (!layer) return;
  for (const def of MASK_SLIDERS) {
    if (def.key === "opacity") continue;
    layer[def.key] = def.defaultValue;
  }
  Object.assign(layer, recipe.values || {});
  layer.enabled = true;
  markCustom();
  renderMasksPanel();
  scheduleRender();
  commitHistory();
  fireChange();
  toast(`已应用「${recipe.label}」到${getMaskLabel(role)}蒙版`, {
    icon: "auto_awesome",
    duration: 2400,
  });
}

function getMaskLabel(role) {
  const photo = getActive();
  const item = photo && (photo.masks || []).find((m) => m.role === role);
  return item ? item.label : "局部";
}

function resetMaskLayer(role) {
  const st = getState();
  if (!st) return;
  const current = st.masks.layers[role];
  if (!current) return;
  st.masks.layers[role] = { ...Engine.DEFAULT_LAYER };
  markCustom();
  renderMasksPanel();
  scheduleRender();
  commitHistory();
  fireChange();
  toast(`已重置${getMaskLabel(role)}蒙版`, { icon: "restart_alt", duration: 2200 });
}

function onMaskSliderInput(role, key, value) {
  const st = getState();
  if (!st) return;
  const layer = st.masks.layers[role];
  if (!layer) return;
  layer[key] = value;
  markCustom();
  scheduleRender();
  scheduleHistoryCommit();
  fireChange();
}

function onMaskSliderChange(role, key, value) {
  const st = getState();
  if (!st) return;
  const layer = st.masks.layers[role];
  if (!layer) return;
  layer[key] = value;
  markCustom();
  commitHistory();
  fireChange();
  scheduleRender();
}

function toggleOverlay() {
  const st = getState();
  const photo = getActive();
  if (!st || !photo) return;
  if (!(photo.masks || []).length) return;
  st.masks.overlayShow = !st.masks.overlayShow;
  els.overlaySwitch.setAttribute("aria-checked", st.masks.overlayShow ? "true" : "false");
  paintDisplay();
  scheduleSaveState();
}

async function generateMasksForActivePhoto() {
  if (app.generatingMasks) return;
  const photo = getActive();
  if (!photo) return;
  if (aiMasksFor(photo).length && photo.analyzed !== false) return;
  app.generatingMasks = true;
  renderMasksPanel();
  showBusy("正在生成 AI 蒙版", "识别人像 / 主体、肤色、天空与明暗区域，请稍候…");
  try {
    const res = await api("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ photoId: photo.id }),
    });
    photo.masks = (res.photo.masks || []).map((m) => ({ ...m }));
    photo.maskMeta = res.photo.maskMeta || {};
    photo.analyzed = res.photo.analyzed !== false;
    ensurePhotoState(photo);
    app.maskMode = "ai";
    if (app.activeId !== photo.id) {
      app.generatingMasks = false;
      hideBusy();
      return;
    }
    if (app.cache && app.cache.photoId === photo.id) {
      app.cache.masks = await loadMaskBitmaps(photo.masks, app.cache.width, app.cache.height);
      app.cache.graded = null;
    }
    app.generatingMasks = false;
    hideBusy();
    updateStageHeader(photo);
    resetHistory();
    syncAllUIFromState();
    renderMasksPanel();
    if (app.activeTab === "presets") renderPresetsPanel();
    scheduleRender();
    scheduleSaveState();
    toast("AI 蒙版已生成，可以使用局部调色、预设蒙版滤镜与 AI 自动调色", {
      icon: "auto_awesome",
      duration: 3800,
    });
  } catch (err) {
    app.generatingMasks = false;
    hideBusy();
    if (app.activeId === photo.id) renderMasksPanel();
    toast(`生成 AI 蒙版失败：${err.message}`, { icon: "error", duration: 5000 });
  }
}

/* ==========================================================================
 * Presets (built-in + custom)
 * ========================================================================== */

function loadCustomPresets() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_CUSTOM) || "[]");
    if (Array.isArray(raw)) {
      app.customPresets = raw
        .filter((p) => p && typeof p === "object" && p.id && p.name)
        .map((p) => ({
          id: String(p.id),
          name: String(p.name).slice(0, 24),
          createdAt: p.createdAt || new Date().toISOString(),
          adjust: { ...Engine.DEFAULT_ADJUST, ...(p.adjust || {}) },
          mixer: mergeMixer(p.mixer),
          curve: mergeCurve(p.curve),
          colorGrading: mergeColorGrading(p.colorGrading),
          effects: mergeEffects(p.effects),
          layers: p.layers && typeof p.layers === "object" ? p.layers : {},
        }));
    }
  } catch (err) {
    app.customPresets = [];
  }
}

function persistCustomPresets() {
  try {
    localStorage.setItem(LS_CUSTOM, JSON.stringify(app.customPresets));
  } catch (err) {
    /* ignore */
  }
}

function customPresetAsLook(p) {
  const smart = Object.values(p.layers || {}).some((layer) =>
    Engine.maskHasAdjustments(layer || {})
  );
  const date = String(p.createdAt || "").slice(0, 10).replace(/-/g, ".");
  return {
    id: p.id,
    name: p.name,
    category: "mine",
    desc: smart ? `我的预设 · 含蒙版 · ${date}` : `我的预设 · ${date}`,
    icon: "bookmark",
    smart,
    custom: true,
    adjust: p.adjust,
    mixer: p.mixer,
    curve: p.curve,
    colorGrading: p.colorGrading,
    masks: p.layers,
    effects: p.effects,
  };
}

function allPresetObjects() {
  return [...PRESETS, ...app.customPresets.map(customPresetAsLook)];
}

function findPresetObject(id) {
  return allPresetObjects().find((p) => p.id === id) || null;
}

function renderPresetCategoryChips() {
  clearNode(els.presetCats);
  for (const cat of PRESET_CATEGORIES) {
    const count =
      cat.id === "all"
        ? PRESETS.length + app.customPresets.length
        : cat.id === "mine"
        ? app.customPresets.length
        : PRESETS.filter((p) => p.category === cat.id).length;
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "chip" + (app.presetCategory === cat.id ? " is-selected" : "");
    chip.innerHTML = `${escapeHtml(cat.label)}<span style="opacity:.55;font-size:10px">${count}</span>`;
    chip.addEventListener("click", () => {
      app.presetCategory = cat.id;
      renderPresetsPanel();
    });
    els.presetCats.appendChild(chip);
  }
}

function renderPresetsPanel() {
  renderPresetCategoryChips();
  const all = allPresetObjects();
  let list;
  if (app.presetCategory === "all") list = all;
  else if (app.presetCategory === "mine") list = all.filter((p) => p.category === "mine");
  else list = all.filter((p) => p.category === app.presetCategory);
  const st = getState();
  const activeId = st ? st.presetId : null;
  clearNode(els.presetGrid);
  if (!list.length) {
    const empty = document.createElement("div");
    empty.className = "preset-empty";
    empty.innerHTML =
      app.presetCategory === "mine"
        ? "你还没有保存自己的预设。<br>调整一张照片的调色与蒙版，再点击下方按钮保存吧。"
        : "这个分类下暂时没有预设。";
    els.presetGrid.appendChild(empty);
    return;
  }
  for (const preset of list) {
    const card = document.createElement("div");
    card.className = "preset-card" + (preset.id === activeId ? " is-active" : "");
    card.dataset.presetId = preset.id;
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `应用预设：${preset.name}`);
    const thumb = app.presetThumbs.get(preset.id);
    const thumbHtml = thumb
      ? `<img class="preset-thumb" src="${thumb}" alt="" draggable="false">`
      : `<div class="preset-thumb-fallback"></div>`;
    card.innerHTML = `
      <div class="preset-thumb-wrap">${thumbHtml}
        <span class="preset-check"><span class="ms">check</span></span>
        ${preset.custom ? '<button type="button" class="preset-del" aria-label="删除自定义预设" title="删除自定义预设"><span class="ms">delete</span></button>' : ""}
      </div>
      <div class="preset-info">
        <div class="preset-name">${preset.smart ? '<span class="ms">auto_awesome</span>' : ""}<span>${escapeHtml(preset.name)}</span></div>
        <div class="preset-desc">${escapeHtml(preset.desc || "")}</div>
      </div>`;
    card.addEventListener("click", (event) => {
      if (event.target.closest(".preset-del")) return;
      applyPresetObject(preset, { source: "preset" });
    });
    card.addEventListener("keydown", (event) => {
      if (event.target !== card) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        applyPresetObject(preset, { source: "preset" });
      }
    });
    const del = card.querySelector(".preset-del");
    if (del) {
      del.addEventListener("click", (event) => {
        event.stopPropagation();
        confirmDeleteCustomPreset(preset);
      });
    }
    els.presetGrid.appendChild(card);
  }
}

async function preparePresetThumbnails(photo, cache, token) {
  try {
    const list = allPresetObjects();
    const tw = 236;
    const th = 177;
    const cover = document.createElement("canvas");
    cover.width = tw;
    cover.height = th;
    const ctx = cover.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    const img = cache.image;
    const nw = img.naturalWidth || img.width;
    const nh = img.naturalHeight || img.height;
    const scale = Math.max(tw / nw, th / nh);
    const sw = tw / scale;
    const sh = th / scale;
    const sx = (nw - sw) / 2;
    const sy = (nh - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
    const base = ctx.getImageData(0, 0, tw, th);
    const map = new Map();
    for (const preset of list) {
      if (token !== app.selectToken) return;
      const data = Engine.renderSmallPreview(
        base.data,
        tw,
        th,
        preset.adjust || {},
        preset.mixer || null,
        preset.curve || null,
        preset.colorGrading || null
      );
      ctx.putImageData(new ImageData(new Uint8ClampedArray(data), tw, th), 0, 0);
      map.set(preset.id, cover.toDataURL("image/jpeg", 0.82));
      // Let the browser breathe between presets.
      if (preset !== list[list.length - 1]) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }
    if (token !== app.selectToken) return;
    app.presetThumbs = map;
    if (app.activeTab === "presets") renderPresetsPanel();
  } catch (err) {
    console.warn("Preset thumbnails failed:", err);
  }
}

function applyPresetObject(preset, options = {}) {
  const st = getState();
  const photo = getActive();
  if (!st || !photo) return;
  const source = options.source || "preset";

  st.adjust = { ...Engine.DEFAULT_ADJUST, ...(preset.adjust || {}) };
  st.mixer = mergeMixer(preset.mixer);
  st.curve = mergeCurve(preset.curve);
  st.colorGrading = mergeColorGrading(preset.colorGrading);
  st.effects = mergeEffects(preset.effects);
  for (const mask of photo.masks || []) {
    st.masks.layers[mask.role] = { ...Engine.DEFAULT_LAYER };
  }
  for (const [role, values] of Object.entries(preset.masks || {})) {
    if (!st.masks.layers[role]) continue;
    st.masks.layers[role] = {
      ...Engine.DEFAULT_LAYER,
      ...(values || {}),
    };
  }
  if (!st.masks.layers[st.masks.selected]) {
    st.masks.selected = (photo.masks && photo.masks[0] && photo.masks[0].role) || null;
  }

  if (preset.id === "original") {
    st.presetId = "original";
    st.presetName = "原片";
  } else if (source === "ai") {
    st.presetId = "custom";
    st.presetName = preset.name;
  } else {
    st.presetId = preset.id;
    st.presetName = preset.name;
  }

  syncAllUIFromState();
  renderMasksPanel();
  if (app.activeTab === "presets") renderPresetsPanel();
  else if (app.activeTab === "masks" && source === "preset") renderMasksPanel();
  scheduleRender();
  commitHistory();
  fireChange();

  if (source === "ai") {
    setTab("develop");
    toast(`已完成「${preset.name}」，AI 蒙版已参与局部调色`, {
      icon: "auto_awesome",
      action: "查看蒙版",
      onAction: () => setTab("masks"),
      duration: 4200,
    });
  } else if (source === "preset" && !options.silent) {
    toast(
      preset.id === "original" ? "已还原为原片" : `已应用预设「${preset.name}」`,
      { icon: preset.id === "original" ? "restart_alt" : "auto_awesome", duration: 2200 }
    );
  }
}

function applyAILook(key) {
  const look = AI_LOOKS[key];
  if (!look) return;
  applyPresetObject(
    {
      id: "ai-" + key,
      name: look.name,
      category: "ai",
      adjust: look.adjust,
      mixer: look.mixer,
      curve: look.curve,
      colorGrading: look.colorGrading,
      masks: look.masks,
      effects: look.effects,
    },
    { source: "ai" }
  );
}

function confirmDeleteCustomPreset(preset) {
  openConfirm({
    title: "删除自定义预设？",
    copy: `「${preset.name}」将从“我的”预设中永久移除，当前照片的调色不会受到影响。`,
    confirmLabel: "删除预设",
    onConfirm: async () => {
      app.customPresets = app.customPresets.filter((p) => p.id !== preset.id);
      persistCustomPresets();
      const st = getState();
      if (st && st.presetId === preset.id) {
        st.presetId = "custom";
        st.presetName = "自定义调色";
        els.currentPresetName.textContent = "自定义调色";
        scheduleSaveState();
      }
      scheduleRender();
      renderPresetsPanel();
      toast("自定义预设已删除", { icon: "delete", duration: 2200 });
    },
  });
}

function openSavePresetDialog() {
  if (!getActive()) {
    toast("先导入一张照片，再保存预设", { icon: "info" });
    return;
  }
  els.presetNameInput.value = "";
  els.presetSaveHint.textContent = "预设会保存在当前浏览器中，不会上传到任何服务器。";
  els.presetNameInput.classList.remove("is-invalid");
  els.presetDialog.showModal();
  setTimeout(() => els.presetNameInput.focus(), 60);
}

function saveCustomPresetFromDialog() {
  const st = getState();
  if (!st) return;
  const name = els.presetNameInput.value.trim();
  if (!name) {
    els.presetNameInput.classList.add("is-invalid");
    els.presetNameInput.focus();
    els.presetSaveHint.textContent = "给预设起一个名字吧，最多 24 个字。";
    return;
  }
  if (name.length > 24) {
    els.presetSaveHint.textContent = "预设名称不能超过 24 个字。";
    return;
  }
  const id = "mine-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const preset = {
    id,
    name,
    createdAt: new Date().toISOString(),
    adjust: deepClone(st.adjust),
    mixer: deepClone(st.mixer),
    curve: deepClone(st.curve),
    colorGrading: deepClone(st.colorGrading),
    effects: deepClone(st.effects),
    layers: deepClone(st.masks.layers),
  };
  app.customPresets.unshift(preset);
  persistCustomPresets();
  st.presetId = id;
  st.presetName = name;
  els.currentPresetName.textContent = name;
  els.presetDialog.close();
  renderPresetsPanel();
  scheduleSaveState();
  commitHistory();
  // Build a thumbnail for the newly saved preset if the active preview is ready.
  const photo = getActive();
  const cache = app.cache;
  if (photo && cache) {
    const token = app.selectToken;
    preparePresetThumbnails(photo, cache, token).then(() => {
      if (app.activeTab === "presets") renderPresetsPanel();
    });
  }
  toast(`已保存预设「${name}」`, { icon: "bookmark_add", duration: 2800 });
}

/* ==========================================================================
 * Stack panel
 * ========================================================================== */

function ensureStackPicks() {
  const valid = new Set(app.photos.map((p) => p.id));
  app.stackPick = new Set(Array.from(app.stackPick).filter((id) => valid.has(id)));
  if (!app.stackPick.size && app.activeId) app.stackPick.add(app.activeId);
  if (app.stackPick.size > MAX_STACK) {
    app.stackPick = new Set(Array.from(app.stackPick).slice(0, MAX_STACK));
  }
  if (!app.stackMode || !STACK_MODES.some((m) => m.id === app.stackMode)) {
    app.stackMode = "average";
  }
}

function renderStackPanel() {
  ensureStackPicks();
  const st = getState();
  const canRun = Boolean(st) && app.stackPick.size >= 2 && !app.stacking;
  els.stackCount.textContent = `已选 ${app.stackPick.size} 张`;
  const allPicked =
    app.photos.length > 0 && app.photos.length <= MAX_STACK && app.stackPick.size === app.photos.length;
  els.stackAllLabel.textContent = allPicked ? "清空" : "全选";
  els.alignSwitch.setAttribute("aria-checked", app.stackAlign ? "true" : "false");
  els.stackRunBtn.disabled = !canRun;
  els.stackRunBtn.lastElementChild.textContent =
    app.stackPick.size >= 2 ? `生成堆栈 · ${app.stackPick.size} 张` : "生成堆栈";
  if (!st) {
    els.stackHint.textContent = "先导入照片，再回到这里进行多图堆栈。";
  } else if (app.photos.length < 2) {
    els.stackHint.textContent = "堆栈需要至少 2 张照片，请再导入一张。";
  } else if (app.stackPick.size < 2) {
    els.stackHint.textContent = "至少选择 2 张照片，堆栈会使用它们的原始像素。";
  } else {
    els.stackHint.textContent = `将使用 ${app.stackPick.size} 张照片的原始像素合成；同一场景的连拍或包围曝光效果最佳。`;
  }

  clearNode(els.stackPicker);
  if (!app.photos.length) {
    const empty = document.createElement("div");
    empty.className = "preset-empty";
    empty.style.gridColumn = "1 / -1";
    empty.textContent = "图库里还没有照片。";
    els.stackPicker.appendChild(empty);
  }
  for (const photo of app.photos) {
    const picked = app.stackPick.has(photo.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stack-photo" + (picked ? " is-picked" : "");
    btn.dataset.id = photo.id;
    btn.title = `${displayPhotoTitle(photo)} · ${photo.width}×${photo.height}`;
    btn.setAttribute("aria-pressed", picked ? "true" : "false");
    btn.setAttribute("aria-label", `${t(picked ? "取消选择" : "选择")} ${displayPhotoTitle(photo)}`);
    btn.innerHTML = `<img src="${escapeHtml(photo.urls.thumb)}" alt="" loading="lazy" draggable="false">
      <span class="stack-photo-check"><span class="ms">check</span></span>
      <span class="stack-photo-name">${escapeHtml(displayPhotoTitle(photo, t("未命名")))}</span>`;
    btn.addEventListener("click", () => toggleStackPick(photo.id));
    els.stackPicker.appendChild(btn);
  }

  clearNode(els.stackModes);
  for (const mode of STACK_MODES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "stack-mode" + (app.stackMode === mode.id ? " is-selected" : "");
    btn.dataset.mode = mode.id;
    btn.setAttribute("role", "radio");
    btn.setAttribute("aria-checked", app.stackMode === mode.id ? "true" : "false");
    btn.innerHTML = `<span class="stack-mode-icon"><span class="ms">${escapeHtml(mode.icon)}</span></span>
      <span class="stack-mode-copy"><strong>${escapeHtml(mode.label)}</strong><span>${escapeHtml(mode.desc)}</span></span>
      <span class="stack-mode-dot"></span>`;
    btn.addEventListener("click", () => {
      app.stackMode = mode.id;
      for (const el of els.stackModes.querySelectorAll(".stack-mode")) {
        const on = el.dataset.mode === mode.id;
        el.classList.toggle("is-selected", on);
        el.setAttribute("aria-checked", on ? "true" : "false");
      }
    });
    els.stackModes.appendChild(btn);
  }
}

function toggleStackPick(id) {
  if (app.stackPick.has(id)) {
    app.stackPick.delete(id);
  } else {
    if (app.stackPick.size >= MAX_STACK) {
      toast(`一次最多选择 ${MAX_STACK} 张照片进行堆栈`, { icon: "info", duration: 2600 });
      return;
    }
    app.stackPick.add(id);
  }
  renderStackPanel();
}

function toggleAllStackPicks() {
  if (!app.photos.length) return;
  const allPicked =
    app.photos.length <= MAX_STACK && app.stackPick.size === app.photos.length;
  if (allPicked) {
    app.stackPick = new Set();
  } else {
    app.stackPick = new Set(app.photos.slice(0, MAX_STACK).map((p) => p.id));
    if (app.photos.length > MAX_STACK) {
      toast(`一次最多选择 ${MAX_STACK} 张照片，已选择前 ${MAX_STACK} 张`, {
        icon: "info",
        duration: 3000,
      });
    }
  }
  renderStackPanel();
}

async function runStack() {
  if (app.stacking || app.stackPick.size < 2) return;
  const ids = app.photos.filter((p) => app.stackPick.has(p.id)).map((p) => p.id);
  const mode = STACK_MODES.find((m) => m.id === app.stackMode) || STACK_MODES[0];
  app.stacking = true;
  renderStackPanel();
  showBusy(
    `正在合成「${mode.label}」堆栈`,
    `读取 ${ids.length} 张原始照片${app.stackAlign ? "，自动对齐中" : ""}…`
  );
  try {
    const res = await api("/api/stack", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids, mode: mode.id, align: app.stackAlign }),
    });
    const photo = res.photo;
    ensurePhotoState(photo);
    app.photos.push(photo);
    renderFilmstrip();
    hideBusy();
    app.stacking = false;
    await selectPhoto(photo.id);
    toast(`已生成「${mode.label}」堆栈作品`, {
      icon: "photo_library",
      action: "去调色",
      onAction: () => setTab("develop"),
      duration: 6500,
    });
  } catch (err) {
    app.stacking = false;
    hideBusy();
    renderStackPanel();
    toast(`堆栈失败：${err.message}`, { icon: "error", duration: 5200 });
  }
}

/* ==========================================================================
 * Selecting photos
 * ========================================================================== */

function resetViewState() {
  app.showOriginal = false;
  app.split.enabled = false;
  app.split.x = 0.5;
  app.zoom = 1;
  app.panX = 0;
  app.panY = 0;
  els.originalBtn.classList.remove("is-active");
  els.originalBtn.setAttribute("aria-pressed", "false");
  els.splitBtn.classList.remove("is-active");
  els.splitBtn.setAttribute("aria-pressed", "false");
  els.canvasShell.classList.remove("is-split", "is-zoomed");
  els.compareLine.hidden = true;
  updateZoomUI();
}

function setStageControlsEnabled(enabled) {
  for (const control of [
    els.originalBtn,
    els.splitBtn,
    els.zoomInBtn,
    els.zoomOutBtn,
    els.zoomLabel,
  ]) {
    control.disabled = !enabled;
  }
  if (enabled) updateZoomUI();
}

function showEmptyState() {
  els.emptyState.hidden = false;
  els.canvasShell.hidden = true;
  clearCanvasForLoading();
  app.cache = null;
  app.graded = null;
  app.presetThumbs = new Map();
  drawEmptyHistogram();
}

function showInspectorEmpty(empty) {
  els.inspectorEmpty.hidden = !empty;
  els.inspectorScroll.hidden = empty;
  els.resetTabBtn.hidden = empty || !TAB_META[app.activeTab].reset;
}

function enterEmptyState() {
  app.activeId = null;
  app.selectingId = null;
  app.cacheToken++;
  app.cache = null;
  app.graded = null;
  app.presetThumbs = new Map();
  app.stackPick = new Set();
  resetHistory();
  hideStageLoader();
  setStageControlsEnabled(false);
  showEmptyState();
  showInspectorEmpty(true);
  updateStageHeader(null);
  els.currentPresetName.textContent = "原片";
  renderFilmstrip();
  updateTopbar();
  try {
    localStorage.removeItem(LS_ACTIVE);
  } catch (err) {
    /* ignore */
  }
}

async function selectPhoto(id, options = {}) {
  const photo = app.photos.find((p) => p.id === id);
  if (!photo) return;
  if (!options.force && app.activeId === id && app.cache && app.cache.photoId === id) {
    return;
  }
  if (app.selectingId === id) return;
  const token = ++app.selectToken;
  app.selectingId = id;
  app.activeId = id;
  app.cache = null;
  app.graded = null;
  app.presetThumbs = new Map();
  ensurePhotoState(photo);
  const initialManual = manualMaskFor(photo);
  app.maskMode =
    aiMasksFor(photo).length > 0
      ? "ai"
      : initialManual && Number(initialManual.coverage || 0) > 0
      ? "manual"
      : "ai";
  app.painting = null;
  try {
    localStorage.setItem(LS_ACTIVE, id);
  } catch (err) {
    /* ignore */
  }
  app.stackPick = new Set([id]);
  resetViewState();
  setStageControlsEnabled(true);
  showInspectorEmpty(false);
  els.emptyState.hidden = true;
  clearCanvasForLoading();
  showStageLoader("正在准备预览", "载入照片与 AI 蒙版…");
  updateStageHeader(photo);
  renderFilmstrip();
  syncAllUIFromState();
  drawEmptyHistogram();
  resetHistory();
  updateTopbar();
  if (app.activeTab === "stack") renderStackPanel();
  if (app.activeTab === "presets") renderPresetsPanel();
  if (app.activeTab === "masks") renderMasksPanel();

  let cache = null;
  try {
    cache = await buildPreviewCache(photo, token);
  } catch (err) {
    if (token !== app.selectToken) return;
    app.selectingId = null;
    hideStageLoader();
    els.emptyState.hidden = false;
    clearCanvasForLoading();
    toast(`无法载入照片预览：${err.message}`, { icon: "error", duration: 5000 });
    return;
  }
  if (!cache || token !== app.selectToken) return;
  app.cache = cache;
  app.selectingId = null;
  hideStageLoader();
  els.canvasShell.hidden = false;
  els.emptyState.hidden = true;
  layoutCanvas();
  syncAllUIFromState();
  renderMasksPanel();
  if (app.activeTab === "stack") renderStackPanel();
  renderNow();
  const thumbToken = app.selectToken;
  setTimeout(() => {
    if (thumbToken === app.selectToken && app.cache === cache) {
      preparePresetThumbnails(photo, cache, thumbToken);
    }
  }, 80);
}

function updateTopbar() {
  els.exportBtn.disabled = !app.activeId;
  els.copySettingsBtn.disabled = !app.activeId;
  els.pasteSettingsBtn.disabled = !app.activeId || !app.settingsClipboard;
  updateHistoryButtons();
}

/* ==========================================================================
 * File import, AI-mask skip option, drag & drop
 * ========================================================================== */

function readImportSkipPreference() {
  try {
    return localStorage.getItem(LS_IMPORT_SKIP) === "1";
  } catch (err) {
    return false;
  }
}

function persistImportSkipPreference() {
  try {
    localStorage.setItem(LS_IMPORT_SKIP, app.importSkipMasks ? "1" : "0");
  } catch (err) {
    /* ignore */
  }
}

function updateImportSkipNote() {
  const skip = els.skipMasksSwitch.getAttribute("aria-checked") === "true";
  els.importSkipNote.textContent = skip
    ? "已选择暂时跳过：导入后先不生成蒙版，可稍后在「蒙版」面板中为单张照片生成。"
    : "不跳过时会立即生成人物、主体、皮肤、天空等蒙版，分析可能需要数秒。";
  els.importChooseBtn.lastElementChild.textContent = skip ? "快速导入" : "选择照片";
}

function openImportDialog() {
  if (app.importing) {
    toast("正在导入上一批照片，请稍候", { icon: "info", duration: 2200 });
    return;
  }
  if (els.importDialog.open) return;
  els.skipMasksSwitch.setAttribute("aria-checked", app.importSkipMasks ? "true" : "false");
  updateImportSkipNote();
  els.importDialog.showModal();
}

function confirmImportChoice() {
  app.importSkipMasks = els.skipMasksSwitch.getAttribute("aria-checked") === "true";
  persistImportSkipPreference();
  els.importDialog.close();
  openFilePicker();
}

function openFilePicker() {
  if (app.importing) {
    toast("正在导入上一批照片，请稍候", { icon: "info", duration: 2200 });
    return;
  }
  els.fileInput.value = "";
  els.fileInput.click();
}

function isImageFile(file) {
  if (file.type && file.type.startsWith("image/")) return true;
  return /\.(jpe?g|png|webp|tiff?|bmp|dng|cr2|cr3|crw|nef|nrw|arw|srf|sr2|raf|orf|rw2|pef|srw|3fr|erf|kdc|dcr|x3f|iiq|rwl|raw|mef|mos|mrw)$/i.test(
    file.name || ""
  );
}

async function handleFiles(fileList) {
  const files = Array.from(fileList || []).filter(isImageFile);
  if (!files.length) {
    toast("请选择 JPG、PNG、WebP、TIFF、BMP 或相机 RAW 图片", { icon: "info", duration: 3400 });
    return;
  }
  if (app.importing) {
    toast("正在导入上一批照片，请稍候", { icon: "info", duration: 2400 });
    return;
  }
  const skipMasks = Boolean(app.importSkipMasks);
  app.importing = true;
  const added = [];
  let failed = 0;
  let lastError = "";
  showBusy(
    skipMasks ? "正在快速导入" : "正在导入照片",
    `共 ${files.length} 张 · ${skipMasks ? "暂时跳过 AI 蒙版" : "准备上传…"}`
  );
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    updateBusy(
      skipMasks ? `正在保存第 ${i + 1} / ${files.length} 张` : `正在分析第 ${i + 1} / ${files.length} 张`,
      skipMasks
        ? `${file.name} · 暂时跳过 AI 蒙版，稍后可在「蒙版」中生成`
        : `${file.name} · AI 正在识别人像、主体与天空并生成蒙版…`
    );
    try {
      const res = await api(
        `/api/import?name=${encodeURIComponent(file.name || "photo.jpg")}${skipMasks ? "&skipMasks=1" : ""}`,
        {
          method: "POST",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        }
      );
      const photo = res.photo;
      ensurePhotoState(photo);
      app.photos.push(photo);
      added.push(photo);
    } catch (err) {
      failed += 1;
      lastError = err.message || String(err);
    }
  }
  app.importing = false;
  hideBusy();
  renderFilmstrip();
  if (added.length) {
    const chosen = added[added.length - 1];
    await selectPhoto(chosen.id);
    if (failed) {
      toast(`已导入 ${added.length} 张，${failed} 张失败${lastError ? `：${lastError}` : ""}`, {
        icon: "info",
        duration: 5200,
      });
    } else if (skipMasks) {
      toast(`已导入 ${added.length} 张照片 · 已暂时跳过 AI 蒙版`, {
        icon: "add_photo_alternate",
        action: "去生成",
        onAction: () => setTab("masks"),
        duration: 4600,
      });
    } else {
      toast(`已导入 ${added.length} 张照片，AI 蒙版已生成`, {
        icon: "auto_awesome",
        duration: 3400,
      });
    }
  } else {
    toast(`导入失败：${lastError || "无法读取所选图片"}`, {
      icon: "error",
      duration: 5200,
    });
  }
}

/* ==========================================================================
 * Confirm dialog and photo removal
 * ========================================================================== */

function openConfirm({ title, copy, confirmLabel = "确定", onConfirm }) {
  els.confirmTitle.textContent = title;
  els.confirmCopy.textContent = copy;
  els.confirmOk.textContent = confirmLabel;
  app.confirmHandler = onConfirm;
  if (!els.confirmDialog.open) els.confirmDialog.showModal();
}

function confirmRemovePhoto(photo) {
  openConfirm({
    title: "移除这张照片？",
    copy: `“${displayPhotoTitle(photo)}”及其 AI 蒙版将从图库中移除，此操作无法撤销。`,
    confirmLabel: "移除照片",
    onConfirm: async () => {
      try {
        await api(`/api/photos/${photo.id}`, { method: "DELETE" });
      } catch (err) {
        toast(`移除失败：${err.message}`, { icon: "error", duration: 4200 });
        return;
      }
      const wasActive = app.activeId === photo.id;
      app.photos = app.photos.filter((p) => p.id !== photo.id);
      app.stackPick.delete(photo.id);
      app.dirtySaves.delete(photo.id);
      if (wasActive) {
        app.activeId = null;
        app.cache = null;
        app.graded = null;
        app.selectToken++;
        if (app.photos.length) {
          await selectPhoto(app.photos[0].id);
        } else {
          enterEmptyState();
        }
      } else {
        renderFilmstrip();
        if (app.activeTab === "stack") renderStackPanel();
      }
      toast("照片已从图库移除", { icon: "delete", duration: 2400 });
    },
  });
}

/* ==========================================================================
 * Reset current tab
 * ========================================================================== */

function resetCurrentTab() {
  const st = getState();
  const photo = getActive();
  if (!st || !photo) return;
  const tab = app.activeTab;
  if (tab === "develop") {
    st.adjust = { ...Engine.DEFAULT_ADJUST };
    st.mixer = defaultMixer();
    st.curve = defaultCurve();
    st.colorGrading = defaultColorGrading();
    markCustom();
    syncDevelopSliders();
    syncMixerUI();
    syncToneCurveUI();
    syncColorGradingUI();
    scheduleRender();
    commitHistory();
    fireChange();
    toast("已重置全局调色、曲线、混色器与色彩分级", { icon: "restart_alt", duration: 2400 });
  } else if (tab === "masks") {
    for (const mask of photo.masks || []) {
      st.masks.layers[mask.role] = { ...Engine.DEFAULT_LAYER };
    }
    markCustom();
    renderMasksPanel();
    scheduleRender();
    commitHistory();
    fireChange();
    toast("已重置全部蒙版调整", { icon: "restart_alt", duration: 2200 });
  } else if (tab === "presets") {
    applyPresetObject(findPresetObject("original"), { source: "preset", silent: true });
    toast("已还原到原片", { icon: "restart_alt", duration: 2200 });
  } else if (tab === "effects") {
    st.effects = defaultEffects();
    markCustom();
    syncEffectSliders();
    scheduleRender();
    commitHistory();
    fireChange();
    toast("已重置光影、HDR、虚化与像素效果", { icon: "restart_alt", duration: 2400 });
  }
}

/* ==========================================================================
 * Export dialog
 * ========================================================================== */

function outputDims(photo, sizeKey) {
  const w = photo.width;
  const h = photo.height;
  let maxEdge = null;
  if (sizeKey === "4k") maxEdge = 3840;
  else if (sizeKey === "2k") maxEdge = 2560;
  else if (sizeKey === "1600") maxEdge = 1600;
  if (!maxEdge || Math.max(w, h) <= maxEdge) return { w, h };
  const scale = maxEdge / Math.max(w, h);
  return { w: Math.round(w * scale), h: Math.round(h * scale) };
}

function renderExportDialogState() {
  const photo = getActive();
  if (!photo) return;
  els.exportThumb.src = photo.urls.thumb;
  els.exportName.textContent = displayPhotoTitle(photo, t("未命名照片"));
  const opts = app.lastExport;
  refreshSegmented(els.exportFormat, opts.format);
  refreshSegmented(els.exportSize, opts.size);
  els.qualityField.hidden = opts.format !== "jpeg";
  els.exportQuality.value = String(opts.quality);
  els.exportQualityValue.textContent = String(opts.quality);
  els.exportQuality.style.setProperty(
    "--pct",
    `${clamp(((opts.quality - 60) / 40) * 100, 0, 100).toFixed(1)}%`
  );
  const dims = outputDims(photo, opts.size);
  const notes = {
    original: `保持拍摄分辨率，最长边不超过 6000 像素。输出 ${dims.w}×${dims.h}。`,
    "4k": `最长边限制为 3840 像素，适合大屏展示。输出 ${dims.w}×${dims.h}。`,
    "2k": `最长边限制为 2560 像素，兼顾画质与体积。输出 ${dims.w}×${dims.h}。`,
    "1600": `最长边限制为 1600 像素，适合社交分享。输出 ${dims.w}×${dims.h}。`,
  };
  els.exportSizeNote.textContent = notes[opts.size] || notes.original;
  els.exportDims.textContent = `${photo.width}×${photo.height} 原始 · ${dims.w}×${dims.h} 输出${
    opts.format === "png" ? " · PNG 无损" : ` · JPEG ${opts.quality}%`
  }`;
}

function openExportDialog() {
  const photo = getActive();
  if (!photo) {
    toast("先导入一张照片，再导出成片", { icon: "info", duration: 2600 });
    return;
  }
  if (!app.cache) {
    toast("照片还在加载，请稍候再导出", { icon: "info", duration: 2400 });
    return;
  }
  if (els.exportDialog.open) return;
  els.exportConfirm.disabled = false;
  els.exportConfirm.classList.remove("is-busy");
  els.exportConfirmLabel.textContent = "导出照片";
  renderExportDialogState();
  els.exportDialog.showModal();
}

function setExportBusy(busy) {
  app.exporting = busy;
  els.exportConfirm.disabled = busy;
  els.exportConfirm.classList.toggle("is-busy", busy);
  els.exportCancel.disabled = busy;
  els.exportConfirmLabel.textContent = busy ? "正在渲染成片…" : "导出照片";
}

function sanitizeFileName(base) {
  return (
    String(base || "photo")
      .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "_")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 60) || "photo"
  );
}

async function confirmExport() {
  const photo = getActive();
  const st = getState();
  if (!photo || !st || app.exporting) return;
  const { format, quality, size } = app.lastExport;
  setExportBusy(true);
  try {
    await waitForManualMaskSave();
    const response = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        photoId: photo.id,
        state: st,
        format,
        quality,
        longEdge: size,
      }),
    });
    if (!response.ok) {
      let message = `导出失败（${response.status}）`;
      try {
        const data = await response.json();
        if (data && data.error) message = data.error;
      } catch (err) {
        /* ignore */
      }
      throw new Error(message);
    }
    const blob = await response.blob();
    const dims = response.headers.get("X-Export-Dims") || "";
    const ext = format === "png" ? "png" : "jpg";
    const fileName = `${sanitizeFileName(displayPhotoTitle(photo))}_InspiCrete.${ext}`;
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 8000);
    els.exportDialog.close();
    toast(`已导出成片${dims ? ` · ${dims}` : ""} · ${format === "png" ? "PNG" : "JPEG"}`, {
      icon: "download",
      duration: 4200,
    });
  } catch (err) {
    toast(`导出失败：${err.message}`, { icon: "error", duration: 5200 });
  } finally {
    setExportBusy(false);
  }
}

/* ==========================================================================
 * Dialog wiring
 * ========================================================================== */

function closeOnBackdrop(dialog, guard) {
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    if (typeof guard === "function" && !guard()) return;
    dialog.close();
  });
}

function openShortcuts() {
  if (els.shortcutsDialog.open) return;
  els.shortcutsDialog.showModal();
}

function openAbout() {
  if (els.aboutDialog.open) return;
  els.aboutDialog.showModal();
}

function renderLanguageList() {
  if (!els.languageList) return;
  clearNode(els.languageList);
  const current = getLanguage();
  for (const language of LANGUAGES) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "language-option" + (language.code === current ? " is-selected" : "");
    button.dataset.lang = language.code;
    button.setAttribute("role", "radio");
    button.setAttribute("aria-checked", language.code === current ? "true" : "false");
    button.setAttribute("data-i18n-ignore", "");
    button.innerHTML =
      `<span class="language-option-label">${escapeHtml(language.label)}</span>` +
      `<span class="language-option-code">${escapeHtml(language.code.toUpperCase())}</span>` +
      '<span class="ms language-option-check">check</span>';
    button.addEventListener("click", () => chooseLanguage(language.code));
    els.languageList.appendChild(button);
  }
}

function openLanguageDialog() {
  if (!els.languageDialog) return;
  renderLanguageList();
  if (!els.languageDialog.open) els.languageDialog.showModal();
}

async function chooseLanguage(code) {
  if (!isSupportedLanguage(code)) return;
  if (code === getLanguage()) {
    els.languageDialog.close();
    return;
  }
  if (app.importing || app.exporting || app.stacking || app.generatingMasks) {
    toast(t("请等待当前处理完成后再切换语言"), { icon: "info", duration: 3200 });
    return;
  }
  const buttons = Array.from(els.languageList.querySelectorAll("button"));
  for (const button of buttons) button.disabled = true;
  await flushStateSaves(true);
  setLanguage(code);
  window.location.reload();
}

function wireStaticSegmented(container, onChange) {
  if (!container) return;
  container.addEventListener("click", (event) => {
    const btn = event.target.closest(".seg-btn");
    if (!btn || !container.contains(btn)) return;
    if (onChange) onChange(btn.dataset.value);
  });
}

function setupEvents() {
  installRipples();

  // Rail + navigation
  for (const item of els.railItems) {
    item.addEventListener("click", () => handleRailClick(item.dataset.tab));
  }
  els.shortcutsBtn.addEventListener("click", openShortcuts);
  els.aboutBtn.addEventListener("click", openAbout);
  els.browsePresetsBtn.addEventListener("click", () => setTab("presets"));
  els.resetTabBtn.addEventListener("click", resetCurrentTab);

  // Top bar
  els.importBtn.addEventListener("click", openImportDialog);
  els.emptyImportBtn.addEventListener("click", openImportDialog);
  els.exportBtn.addEventListener("click", openExportDialog);
  els.undoBtn.addEventListener("click", undo);
  els.redoBtn.addEventListener("click", redo);
  els.copySettingsBtn.addEventListener("click", copyDevelopSettings);
  els.pasteSettingsBtn.addEventListener("click", pasteDevelopSettings);
  els.themeBtn.addEventListener("click", () => {
    if (!els.themeDialog.open) els.themeDialog.showModal();
  });
  els.languageBtn.addEventListener("click", openLanguageDialog);
  els.languageClose.addEventListener("click", () => els.languageDialog.close());
  closeOnBackdrop(els.languageDialog);
  els.fileInput.addEventListener("change", () => {
    const files = Array.from(els.fileInput.files || []);
    els.fileInput.value = "";
    if (files.length) handleFiles(files);
  });
  els.skipMasksSwitch.addEventListener("click", () => {
    const next = els.skipMasksSwitch.getAttribute("aria-checked") !== "true";
    els.skipMasksSwitch.setAttribute("aria-checked", next ? "true" : "false");
    updateImportSkipNote();
  });
  els.importCancel.addEventListener("click", () => els.importDialog.close());
  els.importChooseBtn.addEventListener("click", confirmImportChoice);
  closeOnBackdrop(els.importDialog);

  // Histogram: drag body for exposure/contrast; drag handles for tone compression
  els.histogramCanvas.addEventListener("pointerdown", startHistogramDrag);
  els.histogramCanvas.addEventListener("pointermove", moveHistogramDrag);
  els.histogramCanvas.addEventListener("pointerup", endHistogramDrag);
  els.histogramCanvas.addEventListener("pointercancel", endHistogramDrag);
  els.histogramCanvas.addEventListener("lostpointercapture", endHistogramDrag);
  for (const handle of [els.histogramShadowHandle, els.histogramHighlightHandle]) {
    if (!handle) continue;
    handle.addEventListener("pointerdown", (event) => startHistogramHandleDrag(event, handle));
    handle.addEventListener("pointermove", moveHistogramHandleDrag);
    handle.addEventListener("pointerup", endHistogramHandleDrag);
    handle.addEventListener("pointercancel", endHistogramHandleDrag);
    handle.addEventListener("lostpointercapture", endHistogramHandleDrag);
    handle.addEventListener("keydown", (event) => handleHistogramHandleKey(event, handle));
  }

  // Stage view controls
  els.originalBtn.addEventListener("click", toggleOriginal);
  els.splitBtn.addEventListener("click", toggleSplit);
  els.zoomInBtn.addEventListener("click", () => zoomBy(0.25));
  els.zoomOutBtn.addEventListener("click", () => zoomBy(-0.25));
  els.zoomLabel.addEventListener("click", resetZoom);
  els.zoomLabel.addEventListener("dblclick", resetZoom);

  // Mask tab
  if (els.maskModeSeg) {
    for (const btn of els.maskModeSeg.querySelectorAll(".seg-btn")) {
      btn.addEventListener("click", () => setMaskMode(btn.dataset.mode));
    }
  }
  els.overlaySwitch.addEventListener("click", toggleOverlay);
  els.paintLayer.addEventListener("pointerdown", handlePaintPointerDown);
  els.paintLayer.addEventListener("pointermove", handlePaintPointerMove);
  els.paintLayer.addEventListener("pointerup", handlePaintPointerUp);
  els.paintLayer.addEventListener("pointercancel", handlePaintPointerUp);
  els.paintLayer.addEventListener("lostpointercapture", handlePaintPointerUp);
  els.paintLayer.addEventListener("pointerleave", handlePaintPointerLeave);
  els.aiCtaBtn.addEventListener("click", () => {
    const photo = getActive();
    if (!photo) return;
    if (els.aiCtaBtn.dataset.action === "generate" || !(photo.masks || []).length) {
      generateMasksForActivePhoto();
    } else {
      applyAILook(aiLookKeyFor(photo));
    }
  });
  // Presets
  els.savePresetBtn.addEventListener("click", openSavePresetDialog);

  // Effects
  els.hdrSwitch.addEventListener("click", () => toggleEffectSwitch("hdr"));
  els.addLightBtn.addEventListener("click", addLight);
  els.bokehSwitch.addEventListener("click", () => toggleEffectSwitch("bokeh"));
  els.stretchSwitch.addEventListener("click", () => toggleEffectSwitch("stretch"));
  wireStaticSegmented(els.bokehMode, (mode) => onEffectMode("bokeh", mode));
  wireStaticSegmented(els.stretchMode, (mode) => onEffectMode("stretch", mode));

  // Stack
  els.stackAllBtn.addEventListener("click", toggleAllStackPicks);
  els.alignSwitch.addEventListener("click", () => {
    app.stackAlign = !app.stackAlign;
    els.alignSwitch.setAttribute("aria-checked", app.stackAlign ? "true" : "false");
  });
  els.stackRunBtn.addEventListener("click", runStack);

  // Dialogs
  els.exportDialog.addEventListener("cancel", (event) => {
    if (app.exporting) event.preventDefault();
  });
  closeOnBackdrop(els.exportDialog, () => !app.exporting);
  els.exportCancel.addEventListener("click", () => {
    if (!app.exporting) els.exportDialog.close();
  });
  els.exportConfirm.addEventListener("click", confirmExport);
  wireStaticSegmented(els.exportFormat, (format) => {
    if (app.exporting) return;
    app.lastExport.format = format;
    renderExportDialogState();
  });
  wireStaticSegmented(els.exportSize, (size) => {
    if (app.exporting) return;
    app.lastExport.size = size;
    renderExportDialogState();
  });
  els.exportQuality.addEventListener("input", () => {
    app.lastExport.quality = Number(els.exportQuality.value);
    renderExportDialogState();
  });

  els.themeDone.addEventListener("click", () => els.themeDialog.close());
  closeOnBackdrop(els.themeDialog);
  els.themeDialog.addEventListener("cancel", () => {
    renderThemeDialogState();
  });
  wireStaticSegmented(els.themeMode, (mode) => {
    app.theme.mode = mode;
    applyTheme();
  });
  els.openShortcutsFromTheme.addEventListener("click", () => {
    els.themeDialog.close();
    openShortcuts();
  });
  els.openAboutFromTheme.addEventListener("click", () => {
    els.themeDialog.close();
    openAbout();
  });

  // Save preset dialog
  closeOnBackdrop(els.presetDialog);
  els.presetCancel.addEventListener("click", () => els.presetDialog.close());
  els.presetSaveBtn.addEventListener("click", saveCustomPresetFromDialog);
  els.presetNameInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      saveCustomPresetFromDialog();
    }
  });
  els.presetNameInput.addEventListener("input", () => {
    els.presetNameInput.classList.remove("is-invalid");
    els.presetSaveHint.textContent = "预设会保存在当前浏览器中，不会上传到任何服务器。";
  });

  // About / shortcuts
  els.aboutClose.addEventListener("click", () => els.aboutDialog.close());
  closeOnBackdrop(els.aboutDialog);
  els.shortcutsClose.addEventListener("click", () => els.shortcutsDialog.close());
  closeOnBackdrop(els.shortcutsDialog);

  // Confirm dialog
  closeOnBackdrop(els.confirmDialog);
  els.confirmCancel.addEventListener("click", () => {
    app.confirmHandler = null;
    els.confirmDialog.close();
  });
  els.confirmOk.addEventListener("click", async () => {
    const handler = app.confirmHandler;
    app.confirmHandler = null;
    els.confirmDialog.close();
    if (typeof handler === "function") await handler();
  });
  els.confirmDialog.addEventListener("cancel", () => {
    app.confirmHandler = null;
  });

  // Compare split dragging
  const grip = els.compareLine.querySelector(".compare-grip");
  const startSplitDrag = (event) => {
    if (!app.split.enabled) return;
    event.preventDefault();
    event.stopPropagation();
    app.splitDragging = true;
    try {
      grip.setPointerCapture(event.pointerId);
    } catch (err) {
      /* ignore */
    }
  };
  grip.addEventListener("pointerdown", startSplitDrag);
  grip.addEventListener("pointermove", (event) => {
    if (!app.splitDragging) return;
    const rect = els.canvasShell.getBoundingClientRect();
    if (rect.width <= 0) return;
    app.split.x = clamp((event.clientX - rect.left) / rect.width, 0.04, 0.96);
    paintDisplay();
  });
  const endSplitDrag = (event) => {
    if (!app.splitDragging) return;
    app.splitDragging = false;
    try {
      grip.releasePointerCapture(event.pointerId);
    } catch (err) {
      /* ignore */
    }
  };
  grip.addEventListener("pointerup", endSplitDrag);
  grip.addEventListener("pointercancel", endSplitDrag);

  // Pan when zoomed
  els.canvasShell.addEventListener("pointerdown", (event) => {
    if (app.zoom <= 1.001 || event.target.closest(".compare-grip")) return;
    if (event.button !== undefined && event.button !== 0) return;
    app.panning = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: app.panX,
      originY: app.panY,
    };
    els.canvasShell.classList.add("is-panning");
    try {
      els.canvasShell.setPointerCapture(event.pointerId);
    } catch (err) {
      /* ignore */
    }
    event.preventDefault();
  });
  els.canvasShell.addEventListener("pointermove", (event) => {
    if (!app.panning) return;
    const rect = els.canvasShell.getBoundingClientRect();
    const baseW = parseFloat(els.canvasShell.style.width) || rect.width;
    const baseH = parseFloat(els.canvasShell.style.height) || rect.height;
    const maxX = Math.max(0, (baseW * (app.zoom - 1)) / 2 + 24);
    const maxY = Math.max(0, (baseH * (app.zoom - 1)) / 2 + 24);
    app.panX = clamp(app.panning.originX + (event.clientX - app.panning.startX), -maxX, maxX);
    app.panY = clamp(app.panning.originY + (event.clientY - app.panning.startY), -maxY, maxY);
    applyCanvasTransform();
  });
  const endPan = (event) => {
    if (!app.panning) return;
    app.panning = null;
    els.canvasShell.classList.remove("is-panning");
    try {
      els.canvasShell.releasePointerCapture(event.pointerId);
    } catch (err) {
      /* ignore */
    }
  };
  els.canvasShell.addEventListener("pointerup", endPan);
  els.canvasShell.addEventListener("pointercancel", endPan);
  els.canvasShell.addEventListener("dblclick", (event) => {
    if (event.target.closest(".compare-grip")) return;
    if (app.zoom > 1.001) resetZoom();
  });

  // Ctrl + wheel zoom over the stage
  els.stageViewport.addEventListener(
    "wheel",
    (event) => {
      if (!event.ctrlKey && !event.metaKey) return;
      if (!app.cache) return;
      event.preventDefault();
      zoomBy(event.deltaY < 0 ? 0.25 : -0.25);
    },
    { passive: false }
  );

  // Stage resize
  if (typeof ResizeObserver !== "undefined") {
    const observer = new ResizeObserver(() => {
      if (app.layoutRaf) cancelAnimationFrame(app.layoutRaf);
      app.layoutRaf = requestAnimationFrame(() => {
        app.layoutRaf = null;
        layoutCanvas();
      });
    });
    observer.observe(els.stageViewport);
  } else {
    window.addEventListener("resize", () => layoutCanvas());
  }

  // Theme system change
  if (window.matchMedia) {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      if (app.theme.mode === "system") applyTheme();
    };
    if (media.addEventListener) media.addEventListener("change", handler);
    else if (media.addListener) media.addListener(handler);
  }

  // Drag and drop
  let dragDepth = 0;
  const hasFiles = (event) =>
    event.dataTransfer &&
    Array.from(event.dataTransfer.types || []).includes("Files");
  window.addEventListener("dragenter", (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth += 1;
    if (!app.importing) els.dropOverlay.hidden = false;
  });
  window.addEventListener("dragover", (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
  });
  window.addEventListener("dragleave", (event) => {
    if (!hasFiles(event)) return;
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) els.dropOverlay.hidden = true;
  });
  window.addEventListener("drop", (event) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    dragDepth = 0;
    els.dropOverlay.hidden = true;
    const files = event.dataTransfer ? event.dataTransfer.files : null;
    if (files && files.length) handleFiles(files);
  });
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !els.dropOverlay.hidden) {
      els.dropOverlay.hidden = true;
      dragDepth = 0;
    }
  });

  // Persist state before leaving
  window.addEventListener("pagehide", () => {
    flushStateSaves(true);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushStateSaves(true);
  });

  // Shortcuts
  window.addEventListener("keydown", handleKeyboard);
}

function toggleEffectSwitch(kind) {
  const st = getState();
  if (!st) return;
  const target = st.effects[kind];
  target.enabled = !target.enabled;
  if (target.enabled && Number(target.amount || 0) <= 0) {
    target.amount = kind === "bokeh" ? 28 : kind === "hdr" ? 50 : 36;
  }
  // When turning on the effect for the first time, ensure meaningful defaults.
  if (target.enabled && kind === "stretch") {
    if (!(Number(target.length) > 0)) target.length = 35;
  }
  markCustom();
  syncEffectSliders();
  scheduleRender();
  commitHistory();
  fireChange();
}

function handleKeyboard(event) {
  const target = event.target;
  const typing =
    target &&
    (target.tagName === "INPUT" ||
      target.tagName === "TEXTAREA" ||
      target.tagName === "SELECT" ||
      target.isContentEditable);
  const dialogOpen = Boolean(document.querySelector("dialog[open]"));
  if (dialogOpen) return;
  const mod = event.ctrlKey || event.metaKey;
  const key = event.key.toLowerCase();
  if (mod && event.shiftKey && key === "c") {
    if (typing) return;
    event.preventDefault();
    copyDevelopSettings();
    return;
  }
  if (mod && event.shiftKey && key === "v") {
    if (typing) return;
    event.preventDefault();
    pasteDevelopSettings();
    return;
  }
  if (mod && key === "o") {
    event.preventDefault();
    openImportDialog();
    return;
  }
  if (mod && key === "e") {
    event.preventDefault();
    if (app.activeId) openExportDialog();
    return;
  }
  if (mod && key === "z") {
    if (typing) return;
    event.preventDefault();
    if (event.shiftKey) redo();
    else undo();
    return;
  }
  if (mod && key === "y") {
    if (typing) return;
    event.preventDefault();
    redo();
    return;
  }
  if (typing || mod || event.altKey) return;
  if (!app.activeId) return;
  if (key === "b") {
    event.preventDefault();
    toggleOriginal();
  } else if (key === "c") {
    event.preventDefault();
    toggleSplit();
  } else if (key === "m") {
    event.preventDefault();
    if (!getState()) return;
    if (app.activeTab !== "masks") {
      getState().masks.overlayShow = true;
      setTab("masks");
    } else {
      toggleOverlay();
    }
  } else if (key === "0") {
    event.preventDefault();
    resetZoom();
  } else if (key === "+" || key === "=") {
    event.preventDefault();
    zoomBy(0.25);
  } else if (key === "-") {
    event.preventDefault();
    zoomBy(-0.25);
  } else if (key === "?") {
    event.preventDefault();
    openShortcuts();
  }
}

/* ==========================================================================
 * Init
 * ========================================================================== */

async function init() {
  app.theme = readStoredTheme();
  app.importSkipMasks = readImportSkipPreference();
  loadCustomPresets();
  applyTheme();
  buildDevelopUI();
  buildEffectsUI();
  setupEvents();
  buildSeedGrid();
  renderThemeDialogState();
  syncAllUIFromState();
  updateTopbar();
  drawEmptyHistogram();
  setStageControlsEnabled(false);
  showInspectorEmpty(true);
  els.emptyState.hidden = true;
  showStageLoader("正在载入图库", "准备你的灵感工作台…");
  renderFilmstrip();
  try {
    const res = await api("/api/library");
    normalizeAllPhotos(res.photos || []);
  } catch (err) {
    toast(`无法连接图像服务：${err.message}`, { icon: "error", duration: 5200 });
    normalizeAllPhotos([]);
  }
  renderFilmstrip();
  if (!app.photos.length) {
    hideStageLoader();
    enterEmptyState();
    return;
  }
  let preferred = null;
  try {
    preferred = localStorage.getItem(LS_ACTIVE);
  } catch (err) {
    /* ignore */
  }
  const initial = app.photos.find((p) => p.id === preferred) || app.photos[0];
  await selectPhoto(initial.id);
}

init().catch((err) => {
  console.error(err);
  hideStageLoader();
  hideBusy();
  toast(`初始化失败：${err.message}`, { icon: "error", duration: 6000 });
});
