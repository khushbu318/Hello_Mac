// selector.js — Mac model and macOS version selector with applicability filtering helpers.

import { getSavedSelection, saveSelection } from './store.js';

let modelsData = null;
let currentState = { modelId: 'mba-m5', osId: '26' };

export function getSelection() {
  return { ...currentState };
}

export function getSelectedModel() {
  if (!modelsData) return null;
  return modelsData.models.find((m) => m.id === currentState.modelId) || modelsData.models[0];
}

export function getSelectedOS() {
  if (!modelsData) return null;
  return modelsData.osVersions.find((o) => o.id === currentState.osId) || modelsData.osVersions[0];
}

export function matchesSelection(item, modelId = currentState.modelId, osId = currentState.osId) {
  const model = modelsData?.models.find((m) => m.id === modelId);
  const osNum = Number(osId);

  if (item.minMacOS && Number(item.minMacOS) > osNum) {
    return false;
  }

  if (item.maxMacOS && Number(item.maxMacOS) < osNum) {
    return false;
  }

  const applies = item.appliesTo;
  if (!applies || applies === 'all' || (Array.isArray(applies) && applies.includes('all'))) {
    return true;
  }

  if (Array.isArray(applies)) {
    if (applies.includes(modelId)) return true;
    if (model && model.family && applies.includes(model.family)) return true;
    if (model && model.tags && model.tags.some((t) => applies.includes(t))) return true;
    return false;
  }

  return true;
}

function updateSummary() {
  const summaryEl = document.getElementById('model-summary');
  if (!summaryEl) return;
  const model = getSelectedModel();
  const os = getSelectedOS();
  if (!model || !os) return;

  const bits = [];
  if (model.reference) bits.push('Primary tested example');
  bits.push(model.cooling === 'fanless' ? 'Fanless design' : 'Active cooling (fans)');
  if (model.hasProMotion) bits.push('ProMotion display');
  if (os.isOlder) bits.push('Older macOS — some menu names may differ');

  summaryEl.textContent = bits.join(' · ');
}

export function initSelector(data, onChange) {
  modelsData = data;
  const modelSelect = document.getElementById('model-select');
  const osSelect = document.getElementById('os-select');

  const saved = getSavedSelection();
  const defaultModel = data.models.find((m) => m.reference)?.id || data.models[0].id;
  const defaultOs = data.osVersions.find((o) => o.reference)?.id || data.osVersions[0].id;

  currentState.modelId = data.models.some((m) => m.id === saved.modelId) ? saved.modelId : defaultModel;
  currentState.osId = data.osVersions.some((o) => o.id === saved.osId) ? saved.osId : defaultOs;

  if (modelSelect) {
    modelSelect.innerHTML = data.models
      .map((m) => `<option value="${m.id}">${m.name}</option>`)
      .join('');
    modelSelect.value = currentState.modelId;
    modelSelect.addEventListener('change', () => {
      currentState.modelId = modelSelect.value;
      saveSelection(currentState.modelId, currentState.osId);
      updateSummary();
      if (typeof onChange === 'function') onChange(getSelection());
    });
  }

  if (osSelect) {
    osSelect.innerHTML = data.osVersions
      .map((o) => `<option value="${o.id}">${o.name}</option>`)
      .join('');
    osSelect.value = currentState.osId;
    osSelect.addEventListener('change', () => {
      currentState.osId = osSelect.value;
      saveSelection(currentState.modelId, currentState.osId);
      updateSummary();
      if (typeof onChange === 'function') onChange(getSelection());
    });
  }

  updateSummary();
}
