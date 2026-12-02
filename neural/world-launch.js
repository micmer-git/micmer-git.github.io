/* The ordinary portfolio never loads the lake renderer until a world route is opened. */
(() => {
  const button = document.querySelector('[data-world-toggle]');
  const idleLabel = button.innerHTML;
  const chapters = new Set(['lake', 'field', 'simulation', 'papers', 'award', 'agents', 'automation']);
  const stateKey = 'micmerLakeWorld';
  let world, loading, revision = 0, replaying = false, traversal;

  function routeAtLocation() {
    const params = new URL(location.href).searchParams;
    if (!params.has('world')) return 'page';
    const id = params.get('world');
    return chapters.has(id) ? id : 'hub';
  }

  function writeEntry(route, depth, replace = false) {
    const url = new URL(location.href);
    const state = {...history.state};
    if (route === 'page') {
      url.searchParams.delete('world');
      delete state[stateKey];
    } else {
      url.searchParams.set('world', route === 'hub' ? '' : route);
      if (route === 'hub') url.search = url.search.replace(/([?&])world=(?=&|$)/, '$1world');
      state[stateKey] = {route, depth};
    }
    if (replace) history.replaceState(state, '', url);
    else history.pushState(state, '', url);
  }

  function prepareDirectEntry(route) {
    if (route === 'page') return;
    const entry = history.state?.[stateKey];
    if (entry?.route === route && entry.depth === (route === 'hub' ? 1 : 2)) return;
    // A shared URL has no local ancestors. Build its path once so Back and
    // Forward have the same meaning as after entering through the portfolio.
    writeEntry('page', 0, true);
    writeEntry('hub', 1);
    if (route !== 'hub') writeEntry(route, 2);
  }

  function navigate(route) {
    if (replaying) return;
    if (traversal) {
      // A second click can arrive before history.go dispatches popstate.
      traversal.next = route;
      return;
    }
    const current = routeAtLocation();
    if (current === route) return;
    const depth = history.state?.[stateKey]?.depth || 0;
    if (route === 'page' || (route === 'hub' && current !== 'page')) {
      const steps = route === 'page' ? depth : Math.min(depth, 1);
      if (steps) {
        const pending = {route, next: null, reading: null};
        traversal = pending;
        if (route === 'page') {
          // Full chapter moves focus and scroll immediately after world.close().
          // Native traversal can restore the old page scroll after popstate.
          queueMicrotask(() => {
            const heading = document.activeElement;
            if (heading?.matches('section h1, section h2')) pending.reading = heading;
          });
        }
        history.go(-steps);
      } else {
        writeEntry(route, 0, true);
      }
    } else {
      if (current === 'page' && route !== 'hub') writeEntry('hub', 1);
      writeEntry(route, route === 'hub' ? 1 : 2, chapters.has(current) && chapters.has(route));
    }
  }

  function setLoading(busy) {
    if (button.disabled === busy) return;
    button.disabled = busy;
    if (busy) button.textContent = 'Opening lake…';
    else button.innerHTML = idleLabel;
  }

  function reportFailure() {
    let message = document.querySelector('#world-error');
    if (!message) {
      message = document.createElement('p');
      message.id = 'world-error';
      message.role = 'status';
      message.className = 'world-error';
      button.after(message);
    }
    message.textContent = 'The lake could not open. You can try Lake world again or explore the portfolio below.';
  }

  async function applyLocation() {
    const route = routeAtLocation();
    const version = ++revision;
    if (route !== 'page' && !world) {
      setLoading(true);
      try {
        loading ??= import('./world.mjs?v=3').then(module => module.createWorld({onNavigate: navigate}));
        world = await loading;
      } catch (error) {
        loading = null;
        if (version === revision) {
          console.error('Lake world:', error);
          reportFailure();
          navigate('page');
        }
        return;
      } finally {
        if (version === revision) setLoading(false);
      }
      if (version !== revision) return;
      document.querySelector('#world-error')?.remove();
    }
    setLoading(false);
    if (!world) return;
    replaying = true;
    try {
      if (route === 'page') world.close();
      else {
        world.open();
        if (route === 'hub') world.back();
        else world.go(route);
      }
    } finally { replaying = false; }
  }

  window.addEventListener('popstate', () => {
    const pending = traversal;
    traversal = null;
    const route = routeAtLocation();
    if (pending?.route === route && pending.next && pending.next !== route) {
      navigate(pending.next);
      if (traversal) return;
    }
    applyLocation();
    if (route === 'page' && pending?.reading) {
      const version = revision;
      requestAnimationFrame(() => {
        if (version !== revision) return;
        pending.reading.closest('section').scrollIntoView({behavior: 'instant'});
        pending.reading.focus({preventScroll: true});
      });
    }
  });
  button.addEventListener('click', () => {
    document.querySelector('#world-error')?.remove();
    navigate('hub');
    if (!traversal) applyLocation();
  });
  const initial = routeAtLocation();
  if (initial !== 'page') {
    prepareDirectEntry(initial);
    applyLocation();
  }
})();
