// utils.js — Shared DOM escaping, clipboard copy, toast feedback, and keycap rendering helpers.

export const KEY_NAMES = {
  '⌘': 'Command',
  '⌥': 'Option',
  '⌃': 'Control',
  '⇧': 'Shift',
  'Fn': 'Fn (Globe)',
  '↩': 'Return',
  '⌫': 'Delete',
  '⎋': 'Escape',
  '⇥': 'Tab',
  'Space': 'Space bar',
  '↑': 'Up Arrow',
  '↓': 'Down Arrow',
  '←': 'Left Arrow',
  '→': 'Right Arrow',
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function safeUrl(url) {
  if (!url || typeof url !== 'string') return '';
  try {
    const parsed = new URL(url, window.location.href);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
  } catch {
    return '';
  }
}

let toastTimer = null;

export function showToast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2000);
}

export async function copyText(text, label = 'Copied to clipboard') {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    showToast(label);
    return true;
  } catch {
    showToast('Could not copy — select the text manually');
    return false;
  }
}

export function renderKeys(keys, keyText) {
  if (!Array.isArray(keys) || keys.length === 0) {
    return '<span class="badge badge-neutral">Menu / Palette</span>';
  }
  const aria = escapeHtml(keyText || keys.map((k) => KEY_NAMES[k] || k).join(' '));
  const parts = keys.map((token) => {
    if (token === 'THEN') {
      return '<span class="kbd-sep" aria-hidden="true">then</span>';
    }
    if (token === 'OR') {
      return '<span class="kbd-sep" aria-hidden="true">or</span>';
    }
    if (token === '+') {
      return '<span class="kbd-sep" aria-hidden="true">+</span>';
    }
    const title = KEY_NAMES[token] ? ` title="${escapeHtml(KEY_NAMES[token])}"` : '';
    return `<kbd class="kbd"${title}>${escapeHtml(token)}</kbd>`;
  });
  return `<span class="kbd-group" role="img" aria-label="${aria}">${parts.join('')}</span>`;
}

export function renderVerifyBadge(item) {
  if (item.verified === false) {
    const title = escapeHtml(item.verifyNote || 'Could not confirm against official docs — check on your Mac.');
    return `<span class="badge badge-verify" title="${title}">Verify on your Mac</span>`;
  }
  return '';
}

export function renderPriorityBadge(priority) {
  if (!priority) return '';
  const map = {
    must: ['badge-must', 'Must'],
    recommended: ['badge-recommended', 'Recommended'],
    optional: ['badge-optional', 'Optional'],
  };
  const [cls, label] = map[priority] || ['badge-neutral', priority];
  return `<span class="badge ${cls}">${escapeHtml(label)}</span>`;
}
