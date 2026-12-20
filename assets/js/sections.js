// sections.js — Renders adaptive Settings, Start Here quick cards, Battery, Heat, Partition, and Tips tabs.

import { getSelectedModel, getSelectedOS, matchesSelection } from './selector.js';
import { escapeHtml, renderPriorityBadge, renderVerifyBadge, safeUrl } from './utils.js';

function renderSourceLinks(sources) {
  if (!Array.isArray(sources) || sources.length === 0) return '';
  const links = sources
    .map((s) => {
      const href = safeUrl(s.url);
      if (!href) return '';
      return `<li><a href="${href}" target="_blank" rel="noopener noreferrer">${escapeHtml(s.label)}</a></li>`;
    })
    .filter(Boolean)
    .join('');

  if (!links) return '';
  return `
    <div class="card card-subtle">
      <h4 style="margin-bottom: var(--space-2);">Official documentation references</h4>
      <ul class="list-tight">${links}</ul>
    </div>`;
}

export function renderStartQuickLinks() {
  const cards = [
    { tab: 'settings', title: 'Adaptive Settings', desc: 'Tailored to your selected MacBook and macOS version.' },
    { tab: 'macos', title: 'macOS Shortcuts', desc: 'Searchable cheat sheet with Mac key symbols & copy buttons.' },
    { tab: 'vscode', title: 'VS Code Shortcuts', desc: 'Beginner Five + everyday shortcuts across 10 coding categories.' },
    { tab: 'battery', title: 'Battery Guide', desc: 'Charging habits, Optimised Charging, and staying plugged in.' },
    { tab: 'heat', title: 'Heat Guide', desc: 'Activity Monitor basics + “my Mac is hot” step-by-step fix.' },
    { tab: 'partition', title: 'Disk Partition?', desc: 'Why APFS volumes usually beat partitions — with safe steps.' },
  ];

  return `
    <div>
      <h2 style="margin-bottom: var(--space-4);">Explore the guide</h2>
      <div class="grid-3">
        ${cards
          .map(
            (c) => `
          <button type="button" class="quick-card" data-jump-tab="${c.tab}">
            <span class="quick-card-title">${escapeHtml(c.title)} →</span>
            <span class="quick-card-desc">${escapeHtml(c.desc)}</span>
          </button>`
          )
          .join('')}
      </div>
    </div>`;
}

export function renderSettingsSection(container, data) {
  if (!container || !data) return;
  const model = getSelectedModel();
  const os = getSelectedOS();
  const items = (data.items || []).filter((item) => matchesSelection(item));
  const hiddenCount = (data.items || []).length - items.length;

  const grouped = new Map();
  items.forEach((item) => {
    const key = item.category || 'General';
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push(item);
  });

  const banner = `
    <div class="callout callout-info">
      <div class="callout-body">
        <h4>Showing ${items.length} recommendations for ${escapeHtml(model?.name || 'your Mac')} · ${escapeHtml(os?.name || 'your macOS')}</h4>
        <p style="font-size: var(--text-sm); margin-bottom: 0;">
          ${hiddenCount > 0 ? `${hiddenCount} item(s) specific to other models or macOS versions are hidden automatically. ` : ''}
          Change the dropdowns above to compare advice for other MacBooks or older macOS versions.
        </p>
      </div>
    </div>`;

  const groupsHtml = Array.from(grouped.entries())
    .map(
      ([cat, rows]) => `
      <div>
        <h3 style="margin-bottom: var(--space-3);">${escapeHtml(cat)}</h3>
        <div class="grid-2">
          ${rows
            .map((item) => {
              const sourceHref = safeUrl(item.sourceUrl);
              return `
              <article class="card">
                <div class="card-title-row">
                  <h4>${escapeHtml(item.title)}</h4>
                  <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
                    ${renderPriorityBadge(item.priority)}
                    ${renderVerifyBadge(item)}
                  </div>
                </div>
                ${item.menuPath ? `<p class="meta-line" style="margin-bottom: var(--space-2);"><code>${escapeHtml(item.menuPath)}</code></p>` : ''}
                <p style="font-size: var(--text-sm); margin-bottom: var(--space-2);">${escapeHtml(item.summary)}</p>
                <p class="meta-line" style="margin-bottom: var(--space-2);"><strong>Why:</strong> ${escapeHtml(item.why)}</p>
                <div style="display: flex; flex-wrap: wrap; align-items: center; gap: var(--space-3);">
                  ${item.verifiedVersion ? `<span class="meta-line">Checked: ${escapeHtml(item.verifiedVersion)}</span>` : ''}
                  ${sourceHref ? `<a class="source-link" href="${sourceHref}" target="_blank" rel="noopener noreferrer">Apple Support →</a>` : ''}
                </div>
              </article>`;
            })
            .join('')}
        </div>
      </div>`
    )
    .join('');

  container.innerHTML = `${banner}${groupsHtml}`;
}

export function renderBatterySection(container, data) {
  if (!container || !data) return;
  const sectionsHtml = (data.sections || [])
    .map(
      (sec) => `
      <article class="card">
        <h3>${escapeHtml(sec.title)}</h3>
        <ul class="list-tight">
          ${sec.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </article>`
    )
    .join('');

  container.innerHTML = `
    <div class="callout callout-success">
      <div class="callout-body">
        <h3>${escapeHtml(data.tldr.title)}</h3>
        <p style="font-size: var(--text-sm); margin-bottom: 0;">${escapeHtml(data.tldr.body)}</p>
      </div>
    </div>
    <div class="grid-2">${sectionsHtml}</div>
    ${renderSourceLinks(data.sources)}
  `;
}

export function renderHeatSection(container, data) {
  if (!container || !data) return;
  const model = getSelectedModel();
  const coolingNote =
    model?.cooling === 'fanless'
      ? `Your selected model (${model.name}) is fanless — the aluminium case acts as a silent heatsink, so warmth during heavy tasks is expected.`
      : `Your selected model (${model?.name || 'MacBook Pro'}) has active cooling fans that spin up under heavy load.`;

  const compareHtml = (data.normalVsCheck || [])
    .map((group) => {
      const toneClass = group.tone === 'warn' ? 'badge-must' : 'badge-success';
      return `
      <article class="card">
        <div class="card-title-row">
          <h3>${escapeHtml(group.label)}</h3>
          <span class="badge ${toneClass}">${group.tone === 'warn' ? 'Investigate' : 'Normal'}</span>
        </div>
        <ul class="list-tight">
          ${group.points.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('')}
        </ul>
      </article>`;
    })
    .join('');

  const flowHtml = (data.flowchart || [])
    .map(
      (node) => `
      <li class="flow-step">
        <span class="flow-num" aria-hidden="true">${escapeHtml(node.step)}</span>
        <div class="flow-body">
          <h4>${escapeHtml(node.title)}</h4>
          <p>${escapeHtml(node.action)}</p>
          <p class="flow-branch">↳ ${escapeHtml(node.branch)}</p>
        </div>
      </li>`
    )
    .join('');

  container.innerHTML = `
    <div class="callout callout-info">
      <div class="callout-body">
        <h3>${escapeHtml(data.tldr.title)}</h3>
        <p style="font-size: var(--text-sm); margin-bottom: var(--space-2);">${escapeHtml(data.tldr.body)}</p>
        <p class="meta-line" style="margin-bottom: 0;"><strong>For your selected Mac:</strong> ${escapeHtml(coolingNote)}</p>
      </div>
    </div>

    <div class="grid-2">${compareHtml}</div>

    <article class="card">
      <h3>What to check in Activity Monitor</h3>
      <ul class="list-tight">
        ${(data.activityMonitorTips || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
      </ul>
    </article>

    <div>
      <h3 style="margin-bottom: var(--space-3);">${escapeHtml(data.flowchartTitle || 'Step-by-step fix')}</h3>
      <ol class="flow-list">${flowHtml}</ol>
    </div>

    ${renderSourceLinks(data.sources)}
  `;
}

export function renderPartitionSection(container, data) {
  if (!container || !data) return;

  const volumesHtml = (data.apfsDiagram?.volumes || [])
    .map(
      (vol) => `
      <div class="apfs-vol">
        <strong>${escapeHtml(vol.name)}</strong>
        <p class="meta-line" style="margin: 0.25rem 0 0;">${escapeHtml(vol.detail)}</p>
      </div>`
    )
    .join('');

  const tableRows = (data.comparison || [])
    .map(
      (row) => `
      <tr>
        <td>${escapeHtml(row.scenario)}</td>
        <td><strong>${escapeHtml(row.recommendation)}</strong></td>
        <td>${escapeHtml(row.why)}</td>
      </tr>`
    )
    .join('');

  container.innerHTML = `
    <div class="callout callout-success">
      <div class="callout-body">
        <h3>${escapeHtml(data.quickAnswer.title)}</h3>
        <p style="font-size: var(--text-sm); margin-bottom: 0;">${escapeHtml(data.quickAnswer.body)}</p>
      </div>
    </div>

    <div class="callout callout-danger" role="note">
      <div class="callout-body">
        <h3>${escapeHtml(data.backupWarning.title)}</h3>
        <p style="font-size: var(--text-sm); margin-bottom: 0;">${escapeHtml(data.backupWarning.body)}</p>
      </div>
    </div>

    <div class="apfs-box" aria-label="APFS container and volume diagram">
      <div class="apfs-label">${escapeHtml(data.apfsDiagram?.containerLabel || 'APFS Container')}</div>
      <div class="apfs-volumes">${volumesHtml}</div>
    </div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>What you want to do</th>
            <th>Recommended choice</th>
            <th>Why</th>
          </tr>
        </thead>
        <tbody>${tableRows}</tbody>
      </table>
    </div>

    <div class="grid-2">
      <article class="card">
        <h3>Safe steps: Add an APFS Volume</h3>
        <ol class="list-tight">
          ${(data.stepsAddVolume || []).map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
        </ol>
      </article>
      <article class="card">
        <h3>How to undo (Delete the extra volume)</h3>
        <ol class="list-tight">
          ${(data.undoSteps || []).map((step) => `<li>${escapeHtml(step)}</li>`).join('')}
        </ol>
      </article>
    </div>

    ${renderSourceLinks(data.sources)}
  `;
}

export function renderTipsSection(container, data) {
  if (!container || !data) return;
  const items = (data.items || []).filter((item) => matchesSelection(item));

  const myths = items.filter((i) => i.isMyth);
  const tips = items.filter((i) => !i.isMyth);

  function renderCards(list) {
    return list
      .map((item) => {
        const sourceHref = safeUrl(item.sourceUrl);
        return `
        <article class="card">
          <div class="card-title-row">
            <h4>${escapeHtml(item.title)}</h4>
            <div style="display: flex; gap: 0.35rem; flex-wrap: wrap;">
              ${item.isMyth ? '<span class="badge badge-danger">Myth Check</span>' : ''}
              ${renderPriorityBadge(item.priority)}
              ${renderVerifyBadge(item)}
            </div>
          </div>
          <p style="font-size: var(--text-sm); margin-bottom: var(--space-2);">${escapeHtml(item.summary)}</p>
          ${item.why ? `<p class="meta-line" style="margin-bottom: var(--space-2);"><strong>Why:</strong> ${escapeHtml(item.why)}</p>` : ''}
          ${sourceHref ? `<a class="source-link" href="${sourceHref}" target="_blank" rel="noopener noreferrer">Source →</a>` : ''}
        </article>`;
      })
      .join('');
  }

  container.innerHTML = `
    <div>
      <h3 style="margin-bottom: var(--space-3);">Common myths cleared up</h3>
      <div class="grid-2">${renderCards(myths)}</div>
    </div>
    <div>
      <h3 style="margin-bottom: var(--space-3);">Everyday tips &amp; beginner mistakes</h3>
      <div class="grid-2">${renderCards(tips)}</div>
    </div>
  `;
}
