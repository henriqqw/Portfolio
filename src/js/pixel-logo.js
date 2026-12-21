/* ============================================================
   Pixel wordmark: a 5×5 bitmap font drawn as SVG, with a drop
   shadow one pixel down and to the right (the aky.red /
   SPOOKYRAT style). Used by src/components/Logo.astro and by
   scripts/build-logo.mjs for the static files in public/brand.
   ============================================================ */

// One string per row, '#' = filled pixel. Corners are cut on round letters.
var GLYPHS = {
  A: ['.###.', '#...#', '#####', '#...#', '#...#'],
  B: ['####.', '#...#', '####.', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '####.', '#....', '#####'],
  G: ['.####', '#....', '#..##', '#...#', '.###.'],
  H: ['#...#', '#...#', '#####', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '#####'],
  L: ['#....', '#....', '#....', '#....', '#####'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  Q: ['.###.', '#...#', '#...#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  S: ['.####', '#....', '.###.', '....#', '####.'],
  U: ['#...#', '#...#', '#...#', '#...#', '.###.'],
  Z: ['#####', '...#.', '..#..', '.#...', '#####'],
  '~': ['.....', '.#..#', '#.##.', '.....', '.....'],
  '/': ['....#', '...#.', '..#..', '.#...', '#....'],
  '.': ['.....', '.....', '.....', '.....', '..#..'],
  ' ': ['...', '...', '...', '...', '...']
};

var HEIGHT = 5;
var GAP = 1;      // empty column between letters
var SHADOW = 1;   // shadow offset, in pixels

function glyph(ch) {
  var g = GLYPHS[ch.toUpperCase()];
  if (!g) throw new Error('pixel-logo: no glyph for "' + ch + '"');
  return g;
}

// parts: [{ text, tone }] → { width, height, layers: [{ tone, shadow, d }] }
export function pixelLogo(parts) {
  var x = 0;
  var layers = [];
  parts.forEach(function (part, p) {
    var d = '';
    part.text.split('').forEach(function (ch, i) {
      var g = glyph(ch);
      for (var row = 0; row < HEIGHT; row++) {
        for (var col = 0; col < g[row].length; col++) {
          if (g[row][col] === '#') d += 'M' + (x + col) + ' ' + row + 'h1v1h-1z';
        }
      }
      x += g[0].length + GAP;
    });
    layers.push({ tone: part.tone || 'base', d: d });
  });
  return { width: x - GAP + SHADOW, height: HEIGHT + SHADOW, shadow: SHADOW, layers: layers };
}

// Standalone SVG with fixed colors, for places without the site's CSS
export function pixelLogoSvg(parts, colors, scale) {
  var logo = pixelLogo(parts);
  var s = scale || 8;
  var shadows = logo.layers.map(function (l) {
    return '<path fill="' + colors[l.tone + 'Shadow'] + '" transform="translate(' + logo.shadow + ' ' + logo.shadow + ')" d="' + l.d + '"/>';
  }).join('');
  var faces = logo.layers.map(function (l) {
    return '<path fill="' + colors[l.tone] + '" d="' + l.d + '"/>';
  }).join('');
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + logo.width + ' ' + logo.height + '"' +
    ' width="' + logo.width * s + '" height="' + logo.height * s + '" shape-rendering="crispEdges">' +
    shadows + faces + '</svg>\n';
}
