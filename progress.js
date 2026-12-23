// Live progress for the bello-api card. If anything goes wrong (offline,
// rate-limited, no open milestone), the static text in index.html stays.

const MILESTONES_URL = 'https://api.github.com/repos/QuestyQ/bello-api/milestones?state=open';

export function summariseMilestones(data) {
  if (!Array.isArray(data) || data.length === 0) return null;

  const current = data.reduce((a, b) => (b.number < a.number ? b : a));
  const closed = current.closed_issues;
  const total = current.open_issues + current.closed_issues;
  const percent = total === 0 ? 0 : Math.round((closed / total) * 100);

  return { title: current.title, closed, total, percent };
}

export function renderProgress(el, summary) {
  el.textContent = `${summary.title}: ${summary.closed} of ${summary.total} tasks done`;

  const bar = document.createElement('progress');
  bar.max = summary.total || 1;
  bar.value = summary.closed;
  bar.setAttribute('aria-hidden', 'true');
  el.append(bar);
}

async function loadProgress() {
  const el = document.querySelector('[data-progress]');
  if (!el) return;

  try {
    const response = await fetch(MILESTONES_URL, { signal: AbortSignal.timeout(5000) });
    if (!response.ok) return;
    const summary = summariseMilestones(await response.json());
    if (summary) renderProgress(el, summary);
  } catch {
    // Keep the static fallback text.
  }
}

if (typeof document !== 'undefined') loadProgress();
