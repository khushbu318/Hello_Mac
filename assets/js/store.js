// store.js — Minimal localStorage wrapper storing ONLY theme, model/OS selection, and checklist progress.

const KEYS = {
  theme: 'hello_mac_theme',
  model: 'hello_mac_model',
  os: 'hello_mac_os',
  checklist: 'hello_mac_checklist',
};

function readRaw(key) {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key, value) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or privacy-mode errors gracefully
  }
}

export function getSavedTheme() {
  const val = readRaw(KEYS.theme);
  return val === 'light' || val === 'dark' ? val : null;
}

export function saveTheme(theme) {
  if (theme === 'light' || theme === 'dark') {
    writeRaw(KEYS.theme, theme);
  }
}

export function getSavedSelection() {
  return {
    modelId: readRaw(KEYS.model),
    osId: readRaw(KEYS.os),
  };
}

export function saveSelection(modelId, osId) {
  if (modelId) writeRaw(KEYS.model, modelId);
  if (osId) writeRaw(KEYS.os, osId);
}

export function getChecklistProgress() {
  try {
    const raw = readRaw(KEYS.checklist);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveChecklistProgress(map) {
  writeRaw(KEYS.checklist, JSON.stringify(map));
}
