"use strict";
const LANGS = ["ru", "en", "de", "zh"];
const LANG_KEY = "gradient-lang";
const localePacks = window.LOCALES || {};

function readLang() {
  const query = new URLSearchParams(location.search).get("lang");
  if (LANGS.includes(query)) return query;
  try {
    const stored = localStorage.getItem(LANG_KEY);
    if (LANGS.includes(stored)) return stored;
  } catch {}
  const browser = (navigator.language || "ru").slice(0, 2).toLowerCase();
  return LANGS.includes(browser) ? browser : "ru";
}

const lang = readLang();
const locale = lang === "ru" ? null : localePacks[lang] || null;

function t(text) {
  if (typeof text !== "string" || !locale) return text;
  return Object.prototype.hasOwnProperty.call(locale, text) ? locale[text] : text;
}

function translateTree(value) {
  if (typeof value === "string") return t(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) value[i] = translateTree(value[i]);
    return value;
  }
  if (value && typeof value === "object") {
    for (const key of Object.keys(value)) value[key] = translateTree(value[key]);
  }
  return value;
}

function translateDom(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const raw = node.nodeValue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const normalized = trimmed.replace(/\s+/g, " ");
    const translated = t(normalized);
    if (translated !== normalized) node.nodeValue = raw.replace(trimmed, translated);
  }
  root.querySelectorAll("[aria-label],[placeholder],[alt],[title]").forEach((el) => {
    for (const attr of ["aria-label", "placeholder", "alt", "title"]) {
      const value = el.getAttribute(attr);
      if (value) el.setAttribute(attr, t(value));
    }
  });
}

function applyDocumentLang() {
  document.documentElement.lang = lang === "zh" ? "zh-Hans" : lang;
  const meta = {
    ru: {
      title: "Gradient: курс машинного обучения",
      description:
        "Интерактивный курс машинного обучения на русском для backend-инженера: признаки, обучение модели, метрики, API и мониторинг.",
      locale: "ru_RU",
    },
    en: {
      title: "Gradient: machine learning course",
      description:
        "An interactive machine learning course for backend engineers: features, model training, metrics, APIs, and monitoring.",
      locale: "en_US",
    },
    de: {
      title: "Gradient: Kurs für maschinelles Lernen",
      description:
        "Ein interaktiver Kurs zum maschinellen Lernen für Backend-Ingenieure: Merkmale, Modelltraining, Metriken, APIs und Monitoring.",
      locale: "de_DE",
    },
    zh: {
      title: "Gradient：机器学习课程",
      description:
        "面向后端工程师的交互式机器学习课程：特征、模型训练、指标、API 和监控。",
      locale: "zh_CN",
    },
  }[lang];
  document.title = meta.title;
  const set = (selector, value) => {
    const el = document.querySelector(selector);
    if (el) el.setAttribute("content", value);
  };
  set('meta[name="description"]', meta.description);
  set('meta[property="og:title"]', meta.title);
  set('meta[property="og:description"]', meta.description);
  set('meta[property="og:locale"]', meta.locale);
  set('meta[name="twitter:title"]', meta.title);
  set('meta[name="twitter:description"]', meta.description);
}

function mountSwitcher() {
  const host = document.querySelector(".lang-switch");
  if (!host) return;
  host.querySelectorAll("[data-lang]").forEach((button) => {
    const code = button.dataset.lang;
    button.setAttribute("aria-pressed", code === lang ? "true" : "false");
    button.addEventListener("click", () => {
      try {
        localStorage.setItem(LANG_KEY, code);
      } catch {}
      const url = new URL(location.href);
      url.searchParams.set("lang", code);
      location.assign(url.pathname + url.search + url.hash);
    });
  });
}

if (locale) {
  translateTree(course);
  translateTree(glossary);
  translateTree(tradingGuide);
  translateTree(tuneGuide);
  translateTree(kaggleGuide);
  translateTree(workshops);
  translateTree(interviewBank);
  translateTree(modelLibrary);
}

applyDocumentLang();
translateDom(document);
const heroTemplate = document.querySelector("#hero-template");
if (heroTemplate) translateDom(heroTemplate.content);
mountSwitcher();
try {
  localStorage.setItem(LANG_KEY, lang);
} catch {}
