import { mountAsciiScene } from './ascii/engine.js';
import { moonClouds } from './ascii/scenes.js';

var canvas = document.getElementById('blogHeroArt');
if (canvas) {
  mountAsciiScene(canvas, moonClouds, {
    dimNarrow: true,
    fontSize: function (width) { return width < 600 ? 7 : 8; }
  });
}
