/* The portfolio stays independent of WebGL. Load the world only on request. */
(() => {
  const button = document.querySelector('[data-world-toggle]');
  let world;
  button.addEventListener('click', async () => {
    button.disabled = true;
    const old = button.innerHTML;
    button.textContent = 'Opening lake…';
    try {
      world ||= await import('./world.mjs').then(module => module.createWorld());
      document.querySelector('#world-error')?.remove();
      world.open();
    } catch (error) {
      console.error('Lake world:', error);
      let message = document.querySelector('#world-error');
      if (!message) {
        message = document.createElement('p'); message.id = 'world-error'; message.role = 'status';
        message.className = 'world-error'; button.after(message);
      }
      message.textContent = 'The lake could not open. Try a browser with WebGL enabled; your portfolio is still available.';
    } finally { button.innerHTML = old; button.disabled = false; }
  });
})();
