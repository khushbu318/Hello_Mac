// checklist.js — Interactive checklist component with localStorage progress persistence.

import { getChecklistProgress, saveChecklistProgress } from './store.js';
import { escapeHtml, renderPriorityBadge, renderVerifyBadge, safeUrl } from './utils.js';

export function mountChecklist(container, data, { namespace = 'setup' } = {}) {
  if (!container || !data) return;

  const items = data.items || [];
  let progress = getChecklistProgress();

  function getDoneCount() {
    return items.filter((item) => Boolean(progress[item.id])).length;
  }

  function updateProgressUI() {
    const done = getDoneCount();
    const total = items.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    const countEl = container.querySelector(`#${namespace}-progress-label`);
    const fillEl = container.querySelector(`#${namespace}-progress-fill`);
    const resetBtn = container.querySelector(`#${namespace}-reset`);
    if (countEl) {
      countEl.textContent = `${done} of ${total} completed (${pct}%)`;
    }
    if (fillEl) {
      fillEl.style.width = `${pct}%`;
    }
    if (resetBtn) {
      resetBtn.disabled = done === 0;
    }
  }

  const listMarkup = items
    .map((item) => {
      const checked = Boolean(progress[item.id]);
      const sourceHref = safeUrl(item.sourceUrl);
      return `
      <li class="checklist-item${checked ? ' is-done' : ''}" data-item-id="${escapeHtml(item.id)}">
        <input type="checkbox" id="chk-${escapeHtml(item.id)}" ${checked ? 'checked' : ''} />
        <div class="checklist-content">
          <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 0.45rem;">
            <label for="chk-${escapeHtml(item.id)}" class="checklist-title">${escapeHtml(item.title)}</label>
            ${renderPriorityBadge(item.priority)}
            ${renderVerifyBadge(item)}
          </div>
          <p class="checklist-desc">${escapeHtml(item.description)}</p>
          ${item.why ? `<p class="checklist-why"><strong>Why:</strong> ${escapeHtml(item.why)}</p>` : ''}
          ${sourceHref ? `<a class="source-link" href="${sourceHref}" target="_blank" rel="noopener noreferrer">Official guide →</a>` : ''}
        </div>
      </li>`;
    })
    .join('');

  container.innerHTML = `
    <div class="card">
      <div class="card-title-row">
        <div>
          <h3>${escapeHtml(data.title || 'Checklist')}</h3>
          <p class="meta-line" style="margin-bottom: 0;">${escapeHtml(data.description || 'Progress is saved locally in your browser.')}</p>
        </div>
        <button type="button" class="btn btn-sm" id="${namespace}-reset">Reset progress</button>
      </div>
      <div class="checklist-progress" style="margin-top: var(--space-3);">
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" id="${namespace}-progress-fill" style="width: 0%;"></div>
        </div>
        <span class="meta-line" id="${namespace}-progress-label" aria-live="polite"></span>
      </div>
      <ul class="checklist">${listMarkup}</ul>
    </div>
  `;

  container.addEventListener('change', (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== 'checkbox') return;
    const li = input.closest('.checklist-item');
    const id = li?.dataset.itemId;
    if (!id) return;

    progress = getChecklistProgress();
    if (input.checked) {
      progress[id] = true;
    } else {
      delete progress[id];
    }
    saveChecklistProgress(progress);
    li.classList.toggle('is-done', input.checked);
    updateProgressUI();
  });

  const resetBtn = container.querySelector(`#${namespace}-reset`);
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      progress = getChecklistProgress();
      items.forEach((item) => delete progress[item.id]);
      saveChecklistProgress(progress);
      container.querySelectorAll('.checklist-item').forEach((li) => {
        li.classList.remove('is-done');
        const cb = li.querySelector('input[type="checkbox"]');
        if (cb) cb.checked = false;
      });
      updateProgressUI();
    });
  }

  updateProgressUI();
}
