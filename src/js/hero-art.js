import { mountAsciiScene } from './ascii/engine.js';
import { blackHoleTop } from './ascii/scenes.js';

export function initHeroArt(host) {
  if (!host || host.dataset.ready === 'true') return;
  host.dataset.ready = 'true';
  var canvas = document.createElement('canvas');
  host.appendChild(canvas);
  mountAsciiScene(canvas, blackHoleTop, { pointer: true, fontSize: function (w) { return w < 420 ? 7 : 8; } });
}
