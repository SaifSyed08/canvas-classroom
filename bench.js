// Speed comparison (Settings > Speed > Compare). Loads the same pages with this extension switched
// off (?gcx-off=1: every script stops at its first line, BetterCanvas still runs) and on, a few
// times each in an interleaved order, and measures every load the same way:
//   content  when the largest piece of content was painted (largest-contentful-paint)
//   busy     main-thread time blocked past 50 ms per task, first 10 s (long tasks)
//   data     bytes over the network for the page and everything it loaded (transferSize)
//   reqs     how many of those requests there were
//   nodes    elements on the page once it settled
// This file runs on every Canvas page, also with the extension off, but does nothing unless a
// comparison is running.
(() => {
  'use strict';
  const KEY = 'gcx:bench';
  let plan = null;
  try {
    plan = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {}
  if (!plan || !plan.running || !Array.isArray(plan.steps)) return;
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(plan));
    } catch {}
  };
  // Each step loads within seconds of the last: a run left behind (tab closed) is over.
  if (Date.now() - (plan.lastAt || plan.startedAt || 0) > 2 * 60000) {
    plan.running = false;
    plan.stopped = true;
    save();
    return;
  }
  const step = plan.steps[plan.i];
  // He went somewhere else mid-run: stop rather than measure the wrong page.
  if (!step || location.pathname + location.search !== step.url) {
    plan.running = false;
    plan.stopped = true;
    save();
    return;
  }

  let lcp = null;
  let busy = 0;
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) lcp = e.renderTime || e.loadTime || e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
  } catch {}
  try {
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (e.startTime < 10000) busy += Math.max(0, e.duration - 50);
    }).observe({ type: 'longtask', buffered: true });
  } catch {}

  // A small note while it runs, with a way to stop.
  const pill = document.createElement('div');
  pill.setAttribute('style', 'position:fixed;left:16px;bottom:16px;z-index:2147483600;display:flex;gap:10px;align-items:center;padding:8px 12px;border-radius:12px;background:#202124;color:#fff;font:600 13px system-ui,sans-serif;box-shadow:0 4px 16px rgba(0,0,0,.3)');
  pill.textContent = `Measuring speed ${plan.i + 1} of ${plan.steps.length} (${step.off ? 'extension off' : 'extension on'})… `;
  const stop = document.createElement('button');
  stop.textContent = 'Stop';
  stop.setAttribute('style', 'border:0;border-radius:8px;padding:3px 10px;background:#8ab4f8;color:#202124;font:inherit;cursor:pointer');
  stop.addEventListener('click', () => {
    plan.running = false;
    plan.stopped = true;
    save();
    pill.remove();
  });
  pill.append(stop);
  const addPill = () => document.body && document.body.append(pill);
  if (document.body) addPill();
  else addEventListener('DOMContentLoaded', addPill, { once: true });

  let measured = false;
  const measure = () => {
    if (!plan.running || measured) return;
    measured = true;
    const nav = performance.getEntriesByType('navigation')[0] || {};
    const res = performance.getEntriesByType('resource');
    const bytes = (nav.transferSize || 0) + res.reduce((n, r) => n + (r.transferSize || 0), 0);
    pill.remove();
    const nodes = document.getElementsByTagName('*').length;
    plan.results.push({ k: step.k, off: step.off ? 1 : 0, content: lcp != null ? Math.round(lcp) : null, busy: Math.round(busy), data: bytes, reqs: res.length + 1, nodes, load: Math.round(nav.loadEventEnd || 0) });
    plan.i++;
    if (plan.i >= plan.steps.length) {
      plan.running = false;
      plan.doneAt = Date.now();
      save();
      location.replace(plan.back || '/');
      return;
    }
    plan.lastAt = Date.now();
    save();
    location.replace(plan.steps[plan.i].url);
  };
  // Settle: 7 s after the page finished loading (long pages get up to 20 s in all).
  const settle = () => setTimeout(measure, 7000);
  if (document.readyState === 'complete') settle();
  else addEventListener('load', settle, { once: true });
  setTimeout(measure, 20000);
})();
