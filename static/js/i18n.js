/* InspiCrete PhotoEffect · lightweight UI localization
 *
 * Chinese (Simplified) is the source language. Translation dictionaries are
 * keyed by the Chinese source text; optional {0}, {1} tokens support dynamic
 * values. Static DOM text, attributes and dynamically inserted UI strings are
 * translated in place when the page loads in a non-Chinese language.
 */

import { MESSAGES } from "./i18n-data.js";

const LS_LANG = "inspicrete.language.v1";

export const LANGUAGES = [
  { code: "zh-CN", label: "简体中文" },
  { code: "zh-TW", label: "繁體中文" },
  { code: "en", label: "English" },
  { code: "ja", label: "日本語" },
  { code: "ko", label: "한국어" },
  { code: "fr", label: "Français" },
  { code: "ru", label: "Русский" },
];

const LANGUAGE_CODES = new Set(LANGUAGES.map((language) => language.code));
const ATTRS = ["aria-label", "title", "data-tooltip", "placeholder", "alt"];
const PLACEHOLDER_RE = /{\d+}/;
const PLACEHOLDER_TOKEN_RE = /{(\d+)}/g;
let currentLanguage = "zh-CN";
let observer = null;
let flushing = false;
let queued = false;
let pendingNodes = new Set();
let patternCache = new Map();

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function isSupportedLanguage(code) {
  return LANGUAGE_CODES.has(code);
}

function readStoredLanguage() {
  try {
    const value = localStorage.getItem(LS_LANG);
    if (value && isSupportedLanguage(value)) return value;
  } catch (err) {
    /* ignore */
  }
  return "zh-CN";
}

export function getLanguage() {
  return currentLanguage;
}

export function setLanguage(code) {
  if (!isSupportedLanguage(code)) return currentLanguage;
  currentLanguage = code;
  try {
    localStorage.setItem(LS_LANG, code);
  } catch (err) {
    /* ignore */
  }
  document.documentElement.lang = code;
  return code;
}

function dictionaryFor(language) {
  return (MESSAGES && MESSAGES[language]) || null;
}

function lookupExact(core, language) {
  if (language === "zh-CN") return undefined;
  const dict = dictionaryFor(language);
  if (dict && Object.prototype.hasOwnProperty.call(dict, core)) return dict[core];
  if (language !== "en") {
    const fallback = dictionaryFor("en");
    if (fallback && Object.prototype.hasOwnProperty.call(fallback, core)) return fallback[core];
  }
  return undefined;
}

function compilePattern(sourceKey) {
  const parts = sourceKey.split(/({\d+})/g);
  let expression = "^";
  const placeholders = [];
  for (const part of parts) {
    const match = /^{(\d+)}$/.exec(part);
    if (match) {
      expression += "(.+?)";
      placeholders.push(Number(match[1]));
    } else {
      expression += escapeRegExp(part);
    }
  }
  expression += "$";
  return {
    regex: new RegExp(expression),
    placeholders,
    key: sourceKey,
    specificity: sourceKey.replace(/{\d+}/g, "").length,
  };
}

function allPatternKeys() {
  const keys = new Set();
  for (const language of LANGUAGES) {
    const dict = dictionaryFor(language.code);
    if (!dict) continue;
    for (const key of Object.keys(dict)) {
      if (PLACEHOLDER_RE.test(key)) keys.add(key);
    }
  }
  return Array.from(keys);
}

function patternsFor(language) {
  if (patternCache.has(language)) return patternCache.get(language);
  const patterns = allPatternKeys()
    .map(compilePattern)
    .sort((a, b) => b.specificity - a.specificity);
  patternCache.set(language, patterns);
  return patterns;
}

function fillPlaceholders(template, values) {
  return String(template).replace(PLACEHOLDER_TOKEN_RE, (token, index) => {
    const value = values instanceof Map ? values.get(Number(index)) : values[Number(index)];
    return value === undefined ? token : String(value);
  });
}

function translateCore(core, language, depth = 0) {
  if (!core || language === "zh-CN" || depth > 4) return core;
  const exact = lookupExact(core, language);
  if (exact !== undefined) return exact;
  for (const pattern of patternsFor(language)) {
    const match = pattern.regex.exec(core);
    if (!match) continue;
    const dict = dictionaryFor(language);
    const english = dictionaryFor("en");
    const template =
      (dict && dict[pattern.key]) ||
      (english && english[pattern.key]) ||
      pattern.key;
    const values = new Map();
    for (let i = 0; i < pattern.placeholders.length; i++) {
      values.set(pattern.placeholders[i], translateCore(match[i + 1], language, depth + 1));
    }
    return fillPlaceholders(template, values);
  }
  return core;
}

function normalizeCore(value) {
  return String(value).replace(/\s+/g, " ").trim();
}

/** Translate a complete text node / string while preserving surrounding whitespace. */
export function translateText(source) {
  if (!source || currentLanguage === "zh-CN") return source;
  const leading = /^\s*/.exec(source)[0];
  const trailing = /\s*$/.exec(source)[0];
  const end = trailing ? source.length - trailing.length : source.length;
  const rawCore = source.slice(leading.length, end);
  const core = normalizeCore(rawCore);
  if (!core) return source;
  const translated = translateCore(core, currentLanguage);
  if (translated === core) return source;
  return leading + translated + trailing;
}

function ignoredNode(node) {
  let current = node.nodeType === 1 ? node : node.parentElement;
  while (current && current !== document.body.parentElement) {
    if (current.nodeType === 1) {
      const tag = current.tagName;
      if (
        tag === "SCRIPT" ||
        tag === "STYLE" ||
        tag === "CODE" ||
        tag === "KBD" ||
        current.classList.contains("ms") ||
        current.hasAttribute("data-i18n-ignore")
      ) {
        return true;
      }
    }
    current = current.parentElement;
  }
  return false;
}

function translateTextNode(node) {
  if (!node || node.nodeType !== 3 || ignoredNode(node)) return;
  const next = translateText(node.nodeValue);
  if (next !== node.nodeValue) node.nodeValue = next;
}

export function translateAttribute(element, name) {
  if (!element || element.nodeType !== 1 || ignoredNode(element)) return;
  const value = element.getAttribute(name);
  if (!value) return;
  const next = translateText(value);
  if (next !== value) element.setAttribute(name, next);
}

function translateAttributes(element) {
  for (const name of ATTRS) translateAttribute(element, name);
}

/** Translate a subtree, including the root element if applicable. */
export function translateElement(root) {
  if (!root || currentLanguage === "zh-CN") return root;
  if (ignoredNode(root)) return root;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return ignoredNode(node) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  for (const node of textNodes) translateTextNode(node);
  if (root.nodeType === 1) translateAttributes(root);
  for (const element of root.querySelectorAll("*")) translateAttributes(element);
  return root;
}

function scheduleFlush() {
  if (queued) return;
  queued = true;
  queueMicrotask(() => {
    queued = false;
    flushPending();
  });
}

function recordMutations(records) {
  for (const record of records) {
    if (record.type === "childList") {
      for (const node of record.addedNodes) pendingNodes.add(node);
    } else if (record.type === "characterData") {
      pendingNodes.add(record.target);
    } else if (record.type === "attributes") {
      pendingNodes.add(record.target);
    }
  }
}

function flushPending() {
  if (flushing || currentLanguage === "zh-CN") return;
  flushing = true;
  if (observer) {
    // Pick up records that have been queued by the browser but whose observer
    // callback has not been delivered yet; disconnecting would otherwise drop
    // them and leave just-created UI (for example an async toast) untranslated.
    recordMutations(observer.takeRecords());
    observer.disconnect();
  }
  const nodes = pendingNodes;
  pendingNodes = new Set();
  try {
    for (const node of nodes) {
      if (!node.isConnected) continue;
      if (node.nodeType === 3) {
        translateTextNode(node);
      } else if (node.nodeType === 1) {
        translateElement(node);
      }
    }
  } finally {
    flushing = false;
    if (observer) {
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRS,
      });
    }
  }
}

function startObserver() {
  if (observer || currentLanguage === "zh-CN" || !document.body) return;
  observer = new MutationObserver((records) => {
    if (flushing) return;
    recordMutations(records);
    scheduleFlush();
  });
  observer.observe(document.body, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
}

/** Initialize localization before the app renders its dynamic UI. */
export function initI18n() {
  currentLanguage = readStoredLanguage();
  document.documentElement.lang = currentLanguage;
  if (currentLanguage !== "zh-CN") {
    translateElement(document.body);
    startObserver();
  }
  return currentLanguage;
}

/** Translate a code-held source string. params may be an array or {name: value}. */
export function t(source, params) {
  if (!source) return source;
  if (currentLanguage === "zh-CN") {
    return params ? fillTemplateParams(String(source), params) : source;
  }
  const exact = lookupExact(String(source), currentLanguage);
  let template = exact;
  if (template === undefined) {
    template = translateCore(String(source), currentLanguage);
  }
  return params ? fillTemplateParams(template, params) : template;
}

function fillTemplateParams(template, params) {
  return String(template).replace(/\{(\w+)\}/g, (token, key) => {
    if (Array.isArray(params)) {
      const index = Number(key);
      return Number.isFinite(index) && params[index] !== undefined ? String(params[index]) : token;
    }
    if (params && typeof params === "object" && params[key] !== undefined) {
      return String(params[key]);
    }
    return token;
  });
}
