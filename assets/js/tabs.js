// tabs.js — Keyboard-navigable ARIA tab controller with URL hash synchronization.

const VALID_TABS = [
  'start',
  'settings',
  'macos',
  'vscode',
  'battery',
  'heat',
  'partition',
  'habits',
  'tips',
];

let activeTabId = 'start';

export function activateTab(tabId, { updateHash = true, focusTab = false, scrollTop = false } = {}) {
  const target = VALID_TABS.includes(tabId) ? tabId : 'start';
  activeTabId = target;

  const buttons = document.querySelectorAll('[role="tab"][data-tab]');
  const panels = document.querySelectorAll('[role="tabpanel"]');

  buttons.forEach((btn) => {
    const isActive = btn.dataset.tab === target;
    btn.setAttribute('aria-selected', String(isActive));
    btn.setAttribute('tabindex', isActive ? '0' : '-1');
    if (isActive) {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
      if (focusTab) btn.focus();
    }
  });

  panels.forEach((panel) => {
    panel.hidden = panel.id !== `panel-${target}`;
  });

  if (updateHash && window.location.hash !== `#${target}`) {
    window.history.replaceState(null, '', `#${target}`);
  }

  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

export function getActiveTab() {
  return activeTabId;
}

export function initTabs() {
  const tabList = document.getElementById('tab-list');
  const buttons = Array.from(document.querySelectorAll('[role="tab"][data-tab]'));

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activateTab(btn.dataset.tab, { updateHash: true, scrollTop: true });
    });
  });

  if (tabList) {
    tabList.addEventListener('keydown', (event) => {
      const currentIndex = buttons.findIndex((b) => b === document.activeElement);
      if (currentIndex === -1) return;

      let nextIndex = -1;
      if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % buttons.length;
      if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = buttons.length - 1;

      if (nextIndex !== -1) {
        event.preventDefault();
        const nextTab = buttons[nextIndex].dataset.tab;
        activateTab(nextTab, { updateHash: true, focusTab: true });
      }
    });
  }

  // Handle jump-to-tab buttons across the page
  document.addEventListener('click', (event) => {
    const jumper = event.target.closest('[data-jump-tab]');
    if (!jumper) return;
    event.preventDefault();
    activateTab(jumper.dataset.jumpTab, { updateHash: true, scrollTop: true });
  });

  const brand = document.getElementById('brand-home');
  if (brand) {
    brand.addEventListener('click', (event) => {
      event.preventDefault();
      activateTab('start', { updateHash: true, scrollTop: true });
    });
  }

  window.addEventListener('hashchange', () => {
    const fromHash = window.location.hash.replace('#', '');
    if (VALID_TABS.includes(fromHash)) {
      activateTab(fromHash, { updateHash: false });
    }
  });

  const initialHash = window.location.hash.replace('#', '');
  activateTab(VALID_TABS.includes(initialHash) ? initialHash : 'start', { updateHash: false });
}
