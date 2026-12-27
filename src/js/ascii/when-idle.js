/* Runs fn once the page has loaded and the main thread is free, so decorative
   canvases never compete with first paint or input */
export function whenIdle(fn) {
  var run = function () {
    if ('requestIdleCallback' in window) requestIdleCallback(fn, { timeout: 3000 });
    else setTimeout(fn, 1200);
  };
  if (document.readyState === 'complete') run();
  else window.addEventListener('load', run, { once: true });
}
