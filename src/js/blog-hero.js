import { whenIdle } from './ascii/when-idle.js';

var canvas = document.getElementById('blogHeroArt');
if (canvas) whenIdle(function () {
  Promise.all([import('./ascii/engine.js'), import('./ascii/scenes.js')]).then(function (m) {
    m[0].mountAsciiScene(canvas, m[1].moonClouds, {
      dimNarrow: true,
      fontSize: function (width) { return width < 600 ? 7 : 8; }
    });
  });
});
