// main.js — Application entry point: loads JSON data safely, mounts modules, and wires global search.

import { mountChecklist } from './checklist.js';
import { renderHabitsSection } from './reminders.js';
import { searchGlobalIndex } from './search.js';
import {
  renderBatterySection,
  renderHeatSection,
  renderPartitionSection,
  renderSettingsSection,
  renderStartQuickLinks,
  renderTipsSection,
} from './sections.js';
import { initSelector } from './selector.js';
import { mountShortcutSheet } from './shortcuts.js';
import { activateTab, initTabs } from './tabs.js';
import { initTheme } from './theme.js';
import { escapeHtml } from './utils.js';

const DATA_FILES = {
  models: './data/models.json',
  setup: './data/setup-checklist.json',
  settings: './data/settings.json',
  macShortcuts: './data/mac-shortcuts.json',
  vscodeShortcuts: './data/vscode-shortcuts.json',
  battery: './data/battery.json',
  heat: './data/heat.json',
  partition: './data/partition.json',
  habits: './data/habits.json',
  tips: './data/tips.json',
};

async function fetchJson(path) {
  const res = await fetch(path);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status} while loading ${path}`);
  }
  return res.json();
}

function showLoadError(message) {
  const el = document.getElementById('load-error');
  if (!el) return;
  el.hidden = false;
  el.innerHTML = `
    <div class="callout-body">
      <h3>Could not load guide data</h3>
      <p style="font-size: var(--text-sm); margin-bottom: var(--space-2);">${escapeHtml(message)}</p>
      <p class="meta-line" style="margin-bottom: 0;">If you opened <code>index.html</code> directly as a <code>file://</code> URL, browsers block JSON fetches. Run a simple local server in this folder instead: <code>python3 -m http.server 8000</code> and open <code>http://localhost:8000/</code>.</p>
    </div>`;
}

function buildGlobalIndex(data) {
  const index = [];

  (data.setup.items || []).forEach((item) => {
    index.push({
      tab: 'start',
      sectionLabel: 'Start Here',
      title: item.title,
      snippet: item.description,
      keywords: `${item.why || ''} checklist setup`,
    });
  });

  (data.settings.items || []).forEach((item) => {
    index.push({
      tab: 'settings',
      sectionLabel: 'Settings',
      title: item.title,
      snippet: item.summary,
      keywords: `${item.category || ''} ${item.menuPath || ''} ${item.why || ''}`,
    });
  });

  (data.macShortcuts.items || []).forEach((item) => {
    index.push({
      tab: 'macos',
      sectionLabel: 'macOS Shortcuts',
      title: `${item.action} (${item.keyText})`,
      snippet: item.description,
      keywords: `${(item.keys || []).join(' ')} ${(item.aliases || []).join(' ')}`,
    });
  });

  (data.vscodeShortcuts.items || []).forEach((item) => {
    index.push({
      tab: 'vscode',
      sectionLabel: 'VS Code',
      title: `${item.action} (${item.keyText})`,
      snippet: item.description,
      keywords: `vscode ${(item.keys || []).join(' ')} ${(item.aliases || []).join(' ')} ${item.fallback || ''}`,
    });
  });

  if (data.battery.tldr) {
    index.push({
      tab: 'battery',
      sectionLabel: 'Battery',
      title: data.battery.tldr.title,
      snippet: data.battery.tldr.body,
      keywords: 'battery charger plugged in optimized low power',
    });
  }
  (data.battery.sections || []).forEach((sec) => {
    sec.items.forEach((line) => {
      index.push({
        tab: 'battery',
        sectionLabel: 'Battery',
        title: sec.title,
        snippet: line,
        keywords: 'battery charging power',
      });
    });
  });

  (data.heat.flowchart || []).forEach((node) => {
    index.push({
      tab: 'heat',
      sectionLabel: 'Heat',
      title: `Step ${node.step}: ${node.title}`,
      snippet: node.action,
      keywords: 'hot warm heat fan temperature activity monitor',
    });
  });

  if (data.partition.quickAnswer) {
    index.push({
      tab: 'partition',
      sectionLabel: 'Disk Partition',
      title: data.partition.quickAnswer.title,
      snippet: data.partition.quickAnswer.body,
      keywords: 'partition apfs volume disk utility backup',
    });
  }
  (data.partition.comparison || []).forEach((row) => {
    index.push({
      tab: 'partition',
      sectionLabel: 'Disk Partition',
      title: row.scenario,
      snippet: `${row.recommendation} — ${row.why}`,
      keywords: 'partition apfs volume disk utility',
    });
  });

  (data.habits.routines || []).forEach((routine) => {
    index.push({
      tab: 'habits',
      sectionLabel: 'Care & Reminders',
      title: `${routine.label} care routine`,
      snippet: routine.tasks.join(' · '),
      keywords: 'reminder ics calendar routine care clean backup',
    });
  });

  (data.tips.items || []).forEach((item) => {
    index.push({
      tab: 'tips',
      sectionLabel: 'Tips & Myths',
      title: item.title,
      snippet: item.summary,
      keywords: `${item.why || ''} ${item.isMyth ? 'myth' : 'tip mistake'}`,
    });
  });

  return index;
}

function initGlobalSearch(index) {
  const modal = document.getElementById('search-modal');
  const openBtn = document.getElementById('global-search-open');
  const closeBtn = document.getElementById('global-search-close');
  const input = document.getElementById('global-search-input');
  const resultsEl = document.getElementById('global-search-results');
  if (!modal || !openBtn || !closeBtn || !input || !resultsEl) return;

  let lastFocus = null;

  function openModal() {
    lastFocus = document.activeElement;
    modal.hidden = false;
    input.focus();
    input.select();
  }

  function closeModal() {
    modal.hidden = true;
    if (lastFocus && typeof lastFocus.focus === 'function') {
      lastFocus.focus();
    }
  }

  function renderResults(query) {
    if (!query.trim()) {
      resultsEl.innerHTML = `<p class="meta-line" style="padding: 0.75rem;">Type a keyword like <code>screenshot</code>, <code>FileVault</code>, <code>word wrap</code>, <code>hot</code>, or <code>APFS</code>.</p>`;
      return;
    }

    const hits = searchGlobalIndex(index, query, 24);
    if (hits.length === 0) {
      resultsEl.innerHTML = `<div class="empty-state" style="padding: var(--space-6);"><p style="margin-bottom: 0;">No matches found for “${escapeHtml(query)}”.</p></div>`;
      return;
    }

    resultsEl.innerHTML = hits
      .map(
        (hit) => `
        <button type="button" class="search-result-btn" data-search-tab="${escapeHtml(hit.tab)}">
          <div class="search-result-top">
            <span class="search-result-title">${escapeHtml(hit.title)}</span>
            <span class="badge badge-neutral">${escapeHtml(hit.sectionLabel)}</span>
          </div>
          <span class="search-result-snippet">${escapeHtml(hit.snippet)}</span>
        </button>`
      )
      .join('');
  }

  openBtn.addEventListener('click', openModal);
  closeBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
    const hitBtn = event.target.closest('[data-search-tab]');
    if (hitBtn) {
      const targetTab = hitBtn.dataset.searchTab;
      closeModal();
      activateTab(targetTab, { updateHash: true, scrollTop: true });
    }
  });

  input.addEventListener('input', () => renderResults(input.value));

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (modal.hidden) openModal();
      else closeModal();
      return;
    }
    if (event.key === 'Escape' && !modal.hidden) {
      event.preventDefault();
      closeModal();
    }
  });
}

async function initApp() {
  initTheme();
  initTabs();

  try {
    const entries = await Promise.all(
      Object.entries(DATA_FILES).map(async ([key, path]) => [key, await fetchJson(path)])
    );
    const data = Object.fromEntries(entries);

    function renderAdaptiveSections() {
      renderSettingsSection(document.getElementById('settings-content'), data.settings);
      renderHeatSection(document.getElementById('heat-content'), data.heat);
      renderTipsSection(document.getElementById('tips-content'), data.tips);
    }

    initSelector(data.models, () => {
      renderAdaptiveSections();
    });

    const startContainer = document.getElementById('start-content');
    if (startContainer) {
      startContainer.innerHTML = `<div id="setup-checklist-mount"></div>${renderStartQuickLinks()}`;
      mountChecklist(document.getElementById('setup-checklist-mount'), data.setup, { namespace: 'setup' });
    }

    renderAdaptiveSections();

    mountShortcutSheet(document.getElementById('macos-content'), data.macShortcuts, {
      namespace: 'macos',
      searchPlaceholder: 'Search macOS shortcuts by action or key (e.g. screenshot, Command)…',
    });

    mountShortcutSheet(document.getElementById('vscode-content'), data.vscodeShortcuts, {
      namespace: 'vscode',
      searchPlaceholder: 'Search VS Code shortcuts (e.g. terminal, word wrap, F12)…',
    });

    renderBatterySection(document.getElementById('battery-content'), data.battery);
    renderPartitionSection(document.getElementById('partition-content'), data.partition);
    renderHabitsSection(document.getElementById('habits-content'), data.habits);

    const verificationEl = document.getElementById('verification-note');
    if (verificationEl && data.macShortcuts.verifiedFor && data.vscodeShortcuts.verifiedFor) {
      verificationEl.textContent = `Last verified for ${data.macShortcuts.verifiedFor.macos} and VS Code ${data.vscodeShortcuts.verifiedFor.vscode} (${data.macShortcuts.lastChecked}).`;
    }

    initGlobalSearch(buildGlobalIndex(data));
  } catch (err) {
    console.error('Hello_Mac initialization error:', err);
    showLoadError(err instanceof Error ? err.message : String(err));
  }
}

initApp();
