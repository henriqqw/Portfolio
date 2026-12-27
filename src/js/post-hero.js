/* Post pages: HEX·1 hex rain behind the title block. The band's height follows
   the header (titles wrap to 1–3 lines), and CSS masks fade it out. */
import { whenIdle } from './ascii/when-idle.js';

var canvas = document.getElementById('postHeroArt');
var layout = canvas && canvas.closest('.post-layout');
var header = layout && layout.querySelector('.blog-post-header');

function start(mountAsciiScene, hexRain) {
  var fit = function () {
    var top = layout.getBoundingClientRect().top;
    var bottom = header.getBoundingClientRect().bottom;
    canvas.style.height = Math.ceil(bottom - top) + 'px';
  };
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(header);
  else window.addEventListener('resize', fit, { passive: true });
  mountAsciiScene(canvas, hexRain, { fontSize: function (w) { return w < 600 ? 7 : 8; } });
}

if (header) whenIdle(function () {
  Promise.all([import('./ascii/engine.js'), import('./ascii/scenes.js')]).then(function (m) {
    start(m[0].mountAsciiScene, m[1].hexRain);
  });
});
