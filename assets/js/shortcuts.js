// shortcuts.js — Reusable searchable, filterable shortcut cheat sheet renderer for macOS and VS Code tabs.

import { filterItems } from './search.js';
import { copyText, escapeHtml, renderKeys, renderVerifyBadge, safeUrl } from './utils.js';

function renderLegend(legend) {
  if (!Array.isArray(legend) || legend.length === 0) return '';
  const items = legend
    .map(
      (entry) => `
      <span class="kbd-legend-item">
        <kbd class="kbd">${escapeHtml(entry.symbol)}</kbd>
        <span><strong>${escapeHtml(entry.name)}</strong>${entry.note ? ` — ${escapeHtml(entry.note)}` : ''}</span>
      </span>`
    )
    .join('');
  return `<div class="kbd-legend" aria-label="Mac modifier key symbols">${items}</div>`;
}

function renderBeginnerFive(items, namespace) {
  const top = items.filter((item) => item.beginnerFive).slice(0, 5);
  if (top.length === 0) return '';

  const cards = top
    .map(
      (item) => `
      <div class="beginner-five-item">
        <div>${renderKeys(item.keys, item.keyText)}</div>
        <div class="shortcut-action">${escapeHtml(item.action)}</div>
        <p class="shortcut-desc">${escapeHtml(item.description)}</p>
        <button type="button" class="btn btn-sm" data-copy-shortcut="${escapeHtml(item.copyText || item.keyText || item.fallback || item.action)}" aria-label="Copy shortcut for ${escapeHtml(item.action)}">Copy</button>
      </div>`
    )
    .join('');

  return `
    <div class="callout callout-info" style="flex-direction: column; margin-bottom: var(--space-5);" aria-labelledby="${namespace}-b5-title">
      <div>
        <h3 id="${namespace}-b5-title" style="margin-bottom: var(--space-1);">Beginner Five — learn these first</h3>
        <p class="meta-line" style="margin-bottom: 0;">You do not need to memorize dozens of shortcuts. Start with these five and the rest become easy to pick up.</p>
      </div>
      <div class="beginner-five-grid">${cards}</div>
    </div>`;
}

function renderNotes(notes) {
  if (!Array.isArray(notes) || notes.length === 0) return '';
  return notes
    .map((note) => {
      const tone = note.tone === 'warn' ? 'callout-warn' : 'callout-info';
      const link = safeUrl(note.sourceUrl);
      return `
      <div class="callout ${tone}" style="margin-bottom: var(--space-5);">
        <div class="callout-body">
          <h4>${escapeHtml(note.title)}</h4>
          <p style="font-size: var(--text-sm);">${escapeHtml(note.body)}</p>
          ${link ? `<a class="source-link" href="${link}" target="_blank" rel="noopener noreferrer">${escapeHtml(note.sourceLabel || 'Official documentation')} →</a>` : ''}
        </div>
      </div>`;
    })
    .join('');
}

function renderShortcutCard(item) {
  const verify = renderVerifyBadge(item);
  const copyValue = item.copyText || item.keyText || item.fallback || item.action;
  const fallbackHtml = item.fallback
    ? `<p class="shortcut-desc" style="margin-top: 0.35rem;"><strong>Menu / Palette:</strong> ${escapeHtml(item.fallback)}</p>`
    : '';
  const sourceHref = safeUrl(item.sourceUrl);
  const osBadge = item.minMacOS
    ? `<span class="badge badge-neutral">macOS ${escapeHtml(item.minMacOS)}+</span>`
    : '';

  return `
    <article class="shortcut-card">
      <div class="shortcut-card-top">
        <div style="min-width: 0;">
          <h4 class="shortcut-action">${escapeHtml(item.action)}</h4>
          <p class="shortcut-desc">${escapeHtml(item.description)}</p>
          ${fallbackHtml}
        </div>
        <div style="flex-shrink: 0;">
          ${renderKeys(item.keys, item.keyText)}
        </div>
      </div>
      <div class="shortcut-footer">
        <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.35rem;">
          ${osBadge}
          ${verify}
          ${item.verifiedVersion ? `<span class="shortcut-meta">Checked: ${escapeHtml(item.verifiedVersion)}</span>` : ''}
          ${sourceHref ? `<a class="source-link" href="${sourceHref}" target="_blank" rel="noopener noreferrer" aria-label="Official source for ${escapeHtml(item.action)}">Source</a>` : ''}
        </div>
        <button type="button" class="btn btn-sm" data-copy-shortcut="${escapeHtml(copyValue)}" aria-label="Copy shortcut for ${escapeHtml(item.action)}">Copy</button>
      </div>
    </article>`;
}

export function mountShortcutSheet(container, data, { namespace, searchPlaceholder }) {
  if (!container || !data) return;

  const categories = data.categories || [];
  const items = data.items || [];
  let activeCategory = 'all';
  let query = '';

  const categoryOptions = categories
    .map(
      (cat) => `
      <button type="button" class="pill" data-cat="${escapeHtml(cat.id)}" aria-pressed="${activeCategory === cat.id ? 'true' : 'false'}">
        ${escapeHtml(cat.name)}
      </button>`
    )
    .join('');

  container.innerHTML = `
    ${renderLegend(data.legend)}
    ${renderBeginnerFive(items, namespace)}
    ${renderNotes(data.notes)}
    <div class="toolbar">
      <div class="toolbar-row">
        <div class="search-input-wrap">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <label for="${namespace}-search" class="sr-only">${escapeHtml(searchPlaceholder)}</label>
          <input id="${namespace}-search" class="search-input" type="search" placeholder="${escapeHtml(searchPlaceholder)}" autocomplete="off" />
          <button type="button" class="search-clear" id="${namespace}-clear" aria-label="Clear search" hidden>×</button>
        </div>
        <span id="${namespace}-count" class="meta-line" aria-live="polite"></span>
      </div>
      <div class="filter-pills" role="group" aria-label="Filter shortcuts by category">
        <button type="button" class="pill" data-cat="all" aria-pressed="true">All categories</button>
        ${categoryOptions}
      </div>
    </div>
    <div id="${namespace}-results"></div>
  `;

  const searchInput = container.querySelector(`#${namespace}-search`);
  const clearBtn = container.querySelector(`#${namespace}-clear`);
  const countEl = container.querySelector(`#${namespace}-count`);
  const resultsEl = container.querySelector(`#${namespace}-results`);
  const pillButtons = Array.from(container.querySelectorAll('.pill[data-cat]'));

  function renderList() {
    const byCategory = activeCategory === 'all'
      ? items
      : items.filter((item) => item.category === activeCategory);

    const filtered = filterItems(byCategory, query, (item) => {
      const catName = categories.find((c) => c.id === item.category)?.name || '';
      return `${item.action} ${item.description} ${item.keyText || ''} ${(item.keys || []).join(' ')} ${item.fallback || ''} ${catName} ${(item.aliases || []).join(' ')}`;
    });

    if (countEl) {
      countEl.textContent = `${filtered.length} of ${items.length} shortcuts`;
    }
    if (clearBtn) {
      clearBtn.hidden = query.trim().length === 0;
    }

    if (filtered.length === 0) {
      resultsEl.innerHTML = `
        <div class="empty-state">
          <p><strong>No shortcuts matched “${escapeHtml(query)}”.</strong></p>
          <p class="meta-line" style="margin-bottom: 0;">Try searching by action (like <code>copy</code> or <code>terminal</code>) or by key name (like <code>Command</code> or <code>Option</code>).</p>
        </div>`;
      return;
    }

    // Group matching items by category in defined order
    const groups = categories
      .map((cat) => ({
        cat,
        rows: filtered.filter((item) => item.category === cat.id),
      }))
      .filter((g) => g.rows.length > 0);

    resultsEl.innerHTML = groups
      .map(
        (g) => `
        <section class="shortcut-category" aria-label="${escapeHtml(g.cat.name)}">
          <h3 class="shortcut-category-title">
            <span>${escapeHtml(g.cat.name)}</span>
            <span class="badge badge-neutral">${g.rows.length}</span>
          </h3>
          <div class="shortcut-list">
            ${g.rows.map(renderShortcutCard).join('')}
          </div>
        </section>`
      )
      .join('');
  }

  let debounceTimer = null;
  searchInput.addEventListener('input', () => {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      query = searchInput.value;
      renderList();
    }, 80);
  });

  clearBtn.addEventListener('click', () => {
    query = '';
    searchInput.value = '';
    searchInput.focus();
    renderList();
  });

  pillButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.dataset.cat;
      pillButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      renderList();
    });
  });

  container.addEventListener('click', (event) => {
    const copyBtn = event.target.closest('[data-copy-shortcut]');
    if (!copyBtn) return;
    const text = copyBtn.dataset.copyShortcut;
    copyText(text, `Copied: ${text}`);
  });

  renderList();
}
