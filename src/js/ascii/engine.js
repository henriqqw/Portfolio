/* ============================================================
   Tiny ASCII scene engine (no WebGL). A scene draws into a grid
   of characters, each with a palette index; the engine paints the
   grid on a 2D canvas, adds a twinkling starfield, follows the
   theme and pauses when the canvas is off screen or the tab is hidden.
   ============================================================ */

export var TAU = Math.PI * 2;
export function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
export function fract(v) { return v - Math.floor(v); }
export function hash(i, j, k) {
  var h = (Math.imul(i | 0, 374761393) + Math.imul(j | 0, 668265263) + Math.imul(k | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function smooth(f) { return f * f * (3 - 2 * f); }
function lerp(a, b, f) { return a + (b - a) * f; }
export function noise3(x, y, z) {
  var xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  var xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  return lerp(
    lerp(lerp(hash(xi, yi, zi), hash(xi + 1, yi, zi), xf), lerp(hash(xi, yi + 1, zi), hash(xi + 1, yi + 1, zi), xf), yf),
    lerp(lerp(hash(xi, yi, zi + 1), hash(xi + 1, yi, zi + 1), xf), lerp(hash(xi, yi + 1, zi + 1), hash(xi + 1, yi + 1, zi + 1), xf), yf),
    zf);
}
export function fbm(x, y, z) {
  return (noise3(x, y, z) + 0.5 * noise3(x * 2.03, y * 2.03, z * 1.7) + 0.25 * noise3(x * 4.1, y * 4.1, z * 2.3)) / 1.75;
}

function Grid(W, H, asp, cx) {
  this.W = W; this.H = H; this.asp = asp; this.n = W * H; this.cx = cx;
  this.c = new Array(this.n); this.k = new Uint8Array(this.n);
  this.ramp = ' .:-=+*#%@'; this.np = 1;
  this.clear();
}
Grid.prototype.clear = function () { this.c.fill(' '); this.k.fill(255); };
Grid.prototype.idx = function (x, y) {
  x = Math.floor(x); y = Math.floor(y);
  if (x < 0 || y < 0 || x >= this.W || y >= this.H) return -1;
  return y * this.W + x;
};
Grid.prototype.set = function (x, y, ch, k) { var i = this.idx(x, y); if (i < 0) return; this.c[i] = ch; this.k[i] = k; };
Grid.prototype.empty = function (x, y) { var i = this.idx(x, y); return i >= 0 && this.k[i] === 255; };
Grid.prototype.ch = function (v) { var r = this.ramp; return r[Math.min(r.length - 1, 1 + Math.floor(clamp(v, 0, 1) * (r.length - 1)))]; };
Grid.prototype.shade = function (x, y, v) {
  if (!(v > 0.03)) return;
  if (v > 1) v = 1;
  this.set(x, y, this.ch(v), Math.min(this.np - 1, Math.floor(v * this.np)));
};
// Normalized space: 1 unit = half the canvas height, y up, origin at the scene's center
Grid.prototype.px = function (u) { return this.cx + u * (this.H / 2) / this.asp; };
Grid.prototype.py = function (v) { return this.H / 2 - v * (this.H / 2); };
Grid.prototype.nu = function (x) { return (x + 0.5 - this.cx) * this.asp / (this.H / 2); };
Grid.prototype.nv = function (y) { return (this.H / 2 - (y + 0.5)) / (this.H / 2); };

function cssVar(name, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}
function rgba(hex, a) {
  var h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  var n = parseInt(h, 16);
  if (isNaN(n)) return 'rgba(5,5,6,' + a + ')';
  return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')';
}

/**
 * scene: { pal: { dark: [...], light: [...] }, ramp?, center?(narrow), mask?, stars?, init?(g), draw(g, t, state, dt, env) }
 * options: { fontSize?(width), dimNarrow?, pointer?, intro? (default true), stars? (overrides scene.stars) }
 */

// Entrance: cells resolve from the scene's center outward, flickering through
// glyphs for a moment before they settle on the real character
var INTRO_MS = 1700, INTRO_FRONT = 0.14, GLYPHS = '01<>/\\[]{}=+*#%?!';
function easeOut(f) { return 1 - Math.pow(1 - f, 3); }
export function mountAsciiScene(canvas, scene, options) {
  var ctx = canvas.getContext('2d');
  if (!ctx) return;
  options = options || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var card = { w: 0, h: 0, cw: 7, ch: 12, ox: 0, oy: 0, g: null, s: null, stars: [] };
  var theme = { pal: scene.pal.dark, bg: '#050506', dim: '#55555c', accent: '#ff7a45', red: '#ff2d3d' };
  var env = { px: 0, py: 0, narrow: false };
  var visible = true, time = 6, last = 0;
  // Starts on the first frame the canvas is actually on screen; null = waiting, -1 = done
  var intro = { on: options.intro !== false, start: null, p: options.intro === false ? 1 : 0, at: null };

  function readTheme() {
    var light = document.documentElement.dataset.theme === 'light';
    theme.pal = light && scene.pal.light ? scene.pal.light : scene.pal.dark;
    theme.bg = cssVar('--bg', '#050506');
    theme.dim = cssVar('--star', '#55555c');
    theme.accent = cssVar('--ember', '#ff7a45');
    theme.red = cssVar('--red', '#ff2d3d');
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    card.w = rect.width; card.h = rect.height;
    canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Cell size follows the root font size, so the art keeps its density on 2K/4K screens
    var rootScale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
    var fs = (options.fontSize ? options.fontSize(rect.width / rootScale) : 8) * rootScale;
    ctx.font = '500 ' + fs + "px 'Geist Mono', ui-monospace, monospace";
    ctx.textBaseline = 'top';
    card.cw = ctx.measureText('M').width; card.ch = Math.round(fs * 1.2);
    var W = Math.floor(rect.width / card.cw), H = Math.floor(rect.height / card.ch);
    card.ox = (rect.width - W * card.cw) / 2; card.oy = (rect.height - H * card.ch) / 2;
    env.narrow = rect.width < 700;
    var g = new Grid(W, H, card.cw / card.ch, W * (scene.center ? scene.center(env.narrow) : 0.5));
    g.np = scene.pal.dark.length;
    if (scene.ramp) g.ramp = scene.ramp;
    card.g = g;
    card.s = scene.init ? scene.init(g) : {};
    card.stars = [];
    if (options.stars !== undefined ? options.stars : scene.stars !== false) {
      for (var i = 0, n = Math.round(g.n / 90); i < n; i++) {
        card.stars.push({ i: Math.floor(Math.random() * g.n), ph: Math.random() * TAU, sp: 0.4 + Math.random() * 1.6, tint: (function (r) { return r < 0.07 ? 'accent' : r < 0.12 ? 'red' : 'dim'; })(Math.random()) });
      }
    }
    // Arrival of each cell during the entrance: distance from the center plus a little noise
    var at = new Float32Array(g.n), cy = H / 2, maxD = 0;
    for (var c = 0; c < g.n; c++) {
      var dx = ((c % W) + 0.5 - g.cx) * g.asp, dy = ((c / W) | 0) + 0.5 - cy;
      at[c] = Math.hypot(dx, dy);
      if (at[c] > maxD) maxD = at[c];
    }
    for (var c2 = 0; c2 < g.n; c2++) at[c2] = (at[c2] / (maxD || 1)) * 0.78 + hash(c2, 7, 3) * 0.22 - INTRO_FRONT;
    intro.at = at;
    readTheme();
    step(0);
  }

  function applyIntro(g) {
    var p = intro.p, at = intro.at, top = g.np - 1, calm = reduceMotion.matches;
    for (var i = 0; i < g.n; i++) {
      if (g.c[i] === ' ') continue;
      var d = p - at[i];
      if (d < 0) { g.c[i] = ' '; g.k[i] = 255; }
      else if (d < INTRO_FRONT && !calm) {
        // The front: a flicker of random glyphs in the brightest colour
        g.c[i] = GLYPHS[(Math.random() * GLYPHS.length) | 0];
        g.k[i] = top;
      }
    }
  }

  function step(dt) {
    if (!card.g) return;
    card.g.clear();
    scene.draw(card.g, time, card.s, dt, env);
    if (intro.p < 1) applyIntro(card.g);
    paint();
  }

  function paint() {
    var g = card.g, W = g.W, pal = theme.pal;
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, card.w, card.h);
    ctx.globalAlpha = options.dimNarrow && env.narrow ? 0.5 : 1;
    for (var p = 0; p < pal.length; p++) {
      ctx.fillStyle = pal[p];
      for (var i = 0; i < g.n; i++) {
        if (g.k[i] !== p || g.c[i] === ' ') continue;
        ctx.fillText(g.c[i], (i % W) * card.cw + card.ox, ((i / W) | 0) * card.ch + card.oy);
      }
    }
    ctx.globalAlpha = 1;
    if (scene.mask) {
      // Fade the left side into the page background so the title stays readable
      var gr = ctx.createLinearGradient(0, 0, card.w, 0);
      gr.addColorStop(0, rgba(theme.bg, 1));
      gr.addColorStop(env.narrow ? 0.2 : 0.34, rgba(theme.bg, 0.96));
      gr.addColorStop(env.narrow ? 0.45 : 0.55, rgba(theme.bg, 0));
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = gr;
      ctx.fillRect(0, 0, card.w, card.h);
      ctx.globalCompositeOperation = 'source-over';
    }
    for (var s = 0; s < card.stars.length; s++) {
      var st = card.stars[s];
      if (g.k[st.i] !== 255) continue;
      var tw = 0.5 + 0.5 * Math.sin(time * st.sp + st.ph);
      if (tw < 0.25) continue;
      ctx.globalAlpha = (0.3 + 0.6 * tw) * clamp(intro.p * 1.6 - 0.6, 0, 1);
      ctx.fillStyle = theme[st.tint];
      ctx.fillText(tw > 0.9 ? '+' : '.', (st.i % W) * card.cw + card.ox, ((st.i / W) | 0) * card.ch + card.oy);
    }
    ctx.globalAlpha = 1;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!visible || document.hidden) { last = now; return; }
    if (intro.on && intro.start === null) { intro.start = now; intro.p = 0; }
    if (now - last < 33) return; // ~30 fps is plenty for ASCII
    if (intro.on && intro.p < 1) intro.p = easeOut(Math.min(1, (now - intro.start) / INTRO_MS));
    var dt = Math.min(now - last, 100) / 1000;
    last = now;
    // Many Windows setups report reduced motion by default, so the scene keeps
    // moving, just at half speed (same call as the rest of the site)
    if (reduceMotion.matches) dt *= 0.5;
    time += dt;
    step(dt);
  }

  if (options.pointer) {
    window.addEventListener('pointermove', function (e) {
      env.px = e.clientX / window.innerWidth * 2 - 1;
      env.py = e.clientY / window.innerHeight * 2 - 1;
    }, { passive: true });
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  else window.addEventListener('resize', resize, { passive: true });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; }, { rootMargin: '120px' }).observe(canvas);
  }
  new MutationObserver(function () { readTheme(); if (card.g) paint(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

  // Wait for the font so the character cell is measured with Geist Mono
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
    resize();
    requestAnimationFrame(frame);
  });
}
