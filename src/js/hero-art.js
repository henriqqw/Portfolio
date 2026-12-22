import { mountAsciiScene } from './ascii/engine.js';
import { blackHoleTop, starfield } from './ascii/scenes.js';

export function initHeroArt(host) {
  if (!host || host.dataset.ready === 'true') return;
  host.dataset.ready = 'true';
  var canvas = document.createElement('canvas');
  host.appendChild(canvas);
  // The stars live on their own canvas that spans the whole hero and the menu above it
  mountAsciiScene(canvas, blackHoleTop, { pointer: true, stars: false, fontSize: function (w) { return w < 420 ? 7 : 8; } });
  var sky = document.getElementById('heroStars');
  if (sky) mountAsciiScene(sky, starfield, { fontSize: function () { return 8; } });
}
