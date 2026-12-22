import { hash, fbm, noise3 } from './engine.js';

/* Black hole seen from above: a face-on accretion disk with spiral
   arms swirling around the shadow and a thin photon ring. */
export var blackHoleTop = {
  pal: {
    dark: ['#2a0a1a', '#6a1440', '#c42060', '#ff4f6a', '#ffb0a0', '#fff0ea'],
    // Light theme: like ink on paper, the brightest parts get darker
    light: ['#e6c6c4', '#d98a96', '#c42060', '#9a1440', '#5a0a26', '#2a0612']
  },
  draw: function (g, t, s, dt, env) {
    // Follows the pointer a little: the disk tilts toward it
    var inc = 0.9 - env.py * 0.08, skew = env.px * 0.06;
    // Scale so the disk's outer edge just fits the smaller side of the canvas
    var rs = 0.34, r0 = 0.5, r1 = 1.9, half = Math.min(1, (g.W / 2) * g.asp / (g.H / 2)), z = r1 / ((window.innerWidth <= 900 ? 1.12 : 0.82) * half); // outer rim is faint: it may touch the edges, and on stacked (phone/tablet) layouts cross them
    for (var y = 0; y < g.H; y++) for (var x = 0; x < g.W; x++) {
      var u = g.nu(x) * z, v = g.nv(y) * z;
      var r = Math.hypot(u, v);
      if (r < rs) continue;
      var dv = (v - u * skew) / inc, rd = Math.hypot(u, dv), ang = Math.atan2(dv, u), val = 0;
      if (rd > r0 && rd < r1) {
        var f = (rd - r0) / (r1 - r0);
        val = Math.pow(1 - f, 1.5) * (1 + 0.25 * (-u / rd)) * (0.66 + 0.34 * Math.sin(ang * 3 + t * 1.6 - rd * 9));
        val += Math.exp(-Math.pow((rd - r0) / 0.05, 2)) * 0.6;
      }
      val = Math.max(val, Math.exp(-Math.pow((r - rs * 1.07) / 0.028, 2)));
      if (val > 0.04) g.shade(x, y, val);
    }
  }
};

/* Night sea: a crescent moon with earthshine, clouds drifting across it
   and a reflection that glitters on the waves. */
export var moonClouds = {
  pal: {
    dark: ['#3a4256', '#6a7490', '#24486e', '#5f8fbf', '#c9c3a8', '#f1ead2'],
    light: ['#c4bba8', '#9c937e', '#8aa6c4', '#4f7aa6', '#6e6248', '#2c2618']
  },
  center: function (narrow) { return narrow ? 0.68 : 0.7; },
  mask: true,
  draw: function (g, t) {
    var W = g.W, H = g.H, hy = Math.floor(H * 0.62), mx = g.px(0.2), my = g.py(0.48), mr = H * 0.17;
    for (var y = 0; y < hy; y++) for (var x = 0; x < W; x++) {
      var dx = (x + 0.5 - mx) * g.asp, dy = y + 0.5 - my, d = Math.hypot(dx, dy);
      if (d < mr) {
        if (Math.hypot(dx + mr * 0.55, dy + mr * 0.1) < mr * 0.98) { if (hash(x, y, 8) > 0.55) g.set(x, y, '.', 0); continue; }
        var cr = noise3(x * 0.35, y * 0.6, 3);
        g.set(x, y, cr > 0.62 ? '#' : cr > 0.52 ? '%' : '@', cr > 0.62 ? 4 : 5);
      } else if (d < mr * 1.5) {
        var halo = 1 - (d - mr) / (mr * 0.5);
        if (hash(x, y, 5) < halo * 0.7) g.set(x, y, halo > 0.6 ? ':' : '.', halo > 0.5 ? 1 : 0);
      }
    }
    for (var cy = 0; cy < hy; cy++) for (var cx = 0; cx < W; cx++) {
      var c = fbm(cx * g.asp * 0.05 - t * 0.12, cy * 0.16, 1.3);
      // Clouds only veil the moon where they are thick, so the crescent stays readable
      if (c > 0.58) { var cv = (c - 0.58) * 5; if (g.k[cy * W + cx] >= 4 && cv < 0.75) continue; g.set(cx, cy, cv > 0.6 ? '=' : cv > 0.3 ? ':' : '.', cv > 0.45 ? 1 : 0); }
    }
    for (var y2 = hy; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) {
      var dd = (y2 - hy) / (H - hy);
      var w = Math.sin(x2 * 0.22 * (1.6 - dd) + t * 1.5 + y2 * 1.7) + 0.6 * Math.sin(x2 * 0.06 - t * 0.8 + y2 * 0.6);
      if (Math.abs(x2 + 0.5 - mx) < 1.2 + dd * W * 0.04 && hash(x2, y2, Math.floor(t * 6)) > 0.3 - dd * 0.1) g.set(x2, y2, w > 0 ? '=' : '-', w > 0.5 ? 5 : 4);
      else g.set(x2, y2, w > 1.1 ? '~' : w > 0.4 ? '-' : w > -0.3 ? '.' : ' ', dd > 0.5 ? 3 : 2);
    }
  }
};

// Nothing but the engine's twinkling starfield: the backdrop behind the hero and the menu
export var starfield = {
  pal: { dark: ['#000'], light: ['#000'] },
  draw: function () {}
};
