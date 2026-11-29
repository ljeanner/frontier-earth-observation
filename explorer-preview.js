export function createExplorerPreview(book, { editorial = false } = {}) {
  let active = null;
  let intro = null;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const desktop = matchMedia('(min-width: 801px)');
  const printing = matchMedia('print');

  function isVisible(slot) {
    if (!slot?.isConnected || document.hidden || printing.matches) return false;
    const rect = slot.getBoundingClientRect();
    if (editorial) return rect.width > 0 && rect.right > 0 && rect.left < innerWidth && rect.bottom > 100 && rect.top < innerHeight - 100;
    const bounds = book.querySelector('.flow-window').getBoundingClientRect();
    return rect.width > 0 && rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1 &&
      rect.top >= bounds.top - 1 && rect.bottom <= bounds.bottom + 1;
  }

  function stopIntro() {
    if (!intro) return;
    clearTimeout(intro.timeout);
    intro.frame.remove();
    intro.slot.dataset.state = 'idle';
    intro.slot.querySelector('[data-mission-intro-start]').hidden = false;
    intro.slot.querySelector('[data-mission-intro-status]').textContent = 'Animation stopped. Reload it or open it in a separate tab.';
    intro = null;
  }

  function stop() {
    stopIntro();
    if (!active) return;
    clearTimeout(active.timeout);
    active.frame.remove();
    active.slot.dataset.state = 'idle';
    active.slot.querySelector('[data-explorer-status]').textContent = '';
    active.slot.querySelector('button').textContent = active.slot.hasAttribute('data-wildfire-explorer') ? 'Explore the wildfire mission' : 'Load interactive globe';
    active.slot.querySelector('button').hidden = active.slot.hasAttribute('data-wildfire-explorer');
    active = null;
  }

  function fail(message) {
    if (!active) return;
    const slot = active.slot;
    stop();
    slot.dataset.state = 'error';
    slot.querySelector('[data-explorer-status]').textContent = message;
    slot.querySelector('button').textContent = 'Retry preview';
    slot.querySelector('button').hidden = false;
  }

  function start(slot) {
    if (!isVisible(slot) || active?.slot === slot) return;
    stop();
    const frame = document.createElement('iframe');
    const wildfire = slot.hasAttribute('data-wildfire-explorer');
    frame.title = wildfire ? 'Earth Observation Explorer — fictional wildfire mission' : 'EO Operator Explorer — simulated satellites and orbital planes';
    frame.src = wildfire ? explorerEntries.guided : new URL('./operator-explorer/index.html', location.href).href;
    frame.referrerPolicy = 'no-referrer';
    frame.allow = 'fullscreen';
    slot.dataset.state = 'loading';
    slot.querySelector('[data-explorer-status]').textContent = 'Loading the interactive constellation…';
    slot.querySelector('button').hidden = true;
    active = { slot, frame, timeout: setTimeout(() => fail('The preview did not start. Retry or open the full Explorer.'), 20000) };
    if (wildfire) frame.addEventListener('load', () => {
      if (active?.frame !== frame) return;
      clearTimeout(active.timeout);
      slot.dataset.state = 'ready';
      slot.querySelector('[data-explorer-status]').textContent = 'Explorer opened. If it is unavailable, use the separate-tab link.';
    });
    frame.addEventListener('error', () => {
      if (active?.frame === frame) fail('The preview could not be loaded. Open the full Explorer.');
    });
    slot.append(frame);
  }

  function startIntro(slot) {
    if (!isVisible(slot) || intro?.slot === slot) return;
    stopIntro();
    const frame = document.createElement('img');
    frame.alt = 'The Doe Project — animated fictional wildfire mission with the doe';
    frame.width = 640;
    frame.height = 360;
    frame.src = new URL('./art/doe-opening-original.gif', import.meta.url).href;
    const status = slot.querySelector('[data-mission-intro-status]');
    const failIntro = () => {
      if (intro?.frame !== frame) return;
      stopIntro();
      slot.dataset.state = 'error';
      status.classList.remove('sr-only');
      status.textContent = 'The introduction could not be loaded. Retry or use the separate-tab link.';
    };
    slot.dataset.state = 'loading';
    status.classList.add('sr-only');
    status.textContent = 'Loading the opening film…';
    slot.querySelector('[data-mission-intro-start]').hidden = true;
    intro = { slot, frame, timeout: setTimeout(failIntro, 30000) };
    frame.addEventListener('load', () => {
      if (intro?.frame !== frame) return;
      clearTimeout(intro.timeout);
      slot.dataset.state = 'ready';
      status.textContent = 'Original animated GIF. No audio.';
    });
    frame.addEventListener('error', failIntro);
    slot.insertBefore(frame, status);
  }

  function sync() {
    if (intro && !isVisible(intro.slot)) stopIntro();
    if (active && !isVisible(active.slot)) stop();
    const film = book.querySelector('[data-mission-intro-featured]');
    if (film && film.dataset.state !== 'error') startIntro(film);
    const slot = [...book.querySelectorAll('.explorer-slot')].find(slot => isVisible(slot));
    if (slot && slot.dataset.state !== 'error' &&
        (slot.hasAttribute('data-wildfire-explorer') || desktop.matches && !reducedMotion.matches))
      start(slot);
  }

  book.addEventListener('click', event => {
    const launch = event.target instanceof Element && event.target.closest('[data-mission-intro-start]');
    if (launch) {
      startIntro(launch.closest('.mission-intro-slot'));
      return;
    }
    const button = event.target instanceof Element && event.target.closest('[data-explorer-start]');
    if (button) start(button.closest('.explorer-slot'));
  });
  window.addEventListener('message', event => {
    if (!active || event.origin !== new URL(active.frame.src).origin || event.source !== active.frame.contentWindow ||
        event.data?.type !== 'eo-explorer-preview') return;
    if (event.data.state === 'ready') {
      clearTimeout(active.timeout);
      active.slot.dataset.state = 'ready';
      active.slot.querySelector('[data-explorer-status]').textContent = 'Interactive constellation loaded.';
    } else if (event.data.state === 'error') {
      fail(typeof event.data.message === 'string' ? event.data.message : 'The preview is unavailable. Open the full Explorer.');
    }
  });
  document.addEventListener('visibilitychange', sync);
  window.addEventListener('beforeprint', stop);
  window.addEventListener('afterprint', () => requestAnimationFrame(sync));
  reducedMotion.addEventListener('change', () => { stop(); sync(); });
  printing.addEventListener('change', sync);
  return { sync, stop };
}
export const explorerEntries = Object.freeze({
  guided: 'https://polite-tree-06ae32c10.3.azurestaticapps.net/?demo=1',
  free: 'https://polite-tree-06ae32c10.3.azurestaticapps.net/?demo=0',
});
