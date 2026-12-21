/*
  Syntax themes built from the site palette (see --text, --muted, --red, --ember in main.css).
  Shiki renders both at build time; CSS picks one from html[data-theme].
*/
const palettes = {
  dark: {
    bg: '#0b0b0d', fg: '#e9e7e2', soft: '#c8c6c1', muted: '#8b8b92', dim: '#55555c',
    red: '#ff2d3d', ember: '#ff7a45', gold: '#f2c14e', sage: '#9fd39a', sky: '#8fb8de'
  },
  light: {
    bg: '#f7f0df', fg: '#1c1612', soft: '#3a2f28', muted: '#5a5349', dim: '#8b8274',
    red: '#b3261e', ember: '#9d5d02', gold: '#895f02', sage: '#3f6f3a', sky: '#2f5f8a'
  }
};

function makeTheme(name, type, c) {
  return {
    name,
    type,
    colors: { 'editor.background': c.bg, 'editor.foreground': c.fg },
    settings: [
      { settings: { background: c.bg, foreground: c.fg } },
      { scope: ['comment', 'punctuation.definition.comment'], settings: { foreground: c.dim, fontStyle: 'italic' } },
      { scope: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression'], settings: { foreground: c.red } },
      { scope: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string'], settings: { foreground: c.ember } },
      { scope: ['constant.numeric', 'constant.language', 'constant.character', 'constant.other', 'support.constant'], settings: { foreground: c.gold } },
      { scope: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function'], settings: { foreground: c.fg, fontStyle: 'bold' } },
      { scope: ['entity.name.type', 'entity.name.class', 'support.type', 'support.class', 'entity.other.inherited-class'], settings: { foreground: c.sky } },
      { scope: ['variable', 'variable.other', 'variable.parameter', 'meta.definition.variable'], settings: { foreground: c.soft } },
      { scope: ['variable.other.property', 'meta.object-literal.key', 'support.type.property-name', 'entity.name.tag', 'entity.other.attribute-name'], settings: { foreground: c.sage } },
      { scope: ['keyword.operator', 'punctuation', 'meta.brace', 'punctuation.separator', 'punctuation.terminator'], settings: { foreground: c.muted } },
      { scope: ['variable.parameter.function.language.special', 'variable.language', 'support.variable'], settings: { foreground: c.red } },
      { scope: ['string.unquoted.argument.shell', 'constant.other.option', 'entity.name.command'], settings: { foreground: c.fg } },
      { scope: ['markup.heading', 'markup.bold'], settings: { foreground: c.fg, fontStyle: 'bold' } }
    ]
  };
}

export const codeThemeDark = makeTheme('lanzoni-dark', 'dark', palettes.dark);
export const codeThemeLight = makeTheme('lanzoni-light', 'light', palettes.light);

// Label shown in the code block's bar
const labels = { js: 'javascript', ts: 'typescript', sh: 'bash', shell: 'bash', ps1: 'powershell', plaintext: 'text', txt: 'text' };

/* Shiki transformer: wraps each highlighted <pre> in a frame with a language bar and a copy button.
   (Astro 7's default Markdown processor runs Shiki but not rehype plugins, so this lives here.) */
export const codeFrameTransformer = {
  name: 'lanzoni:code-frame',
  root(root) {
    const index = root.children.findIndex((node) => node.type === 'element' && node.tagName === 'pre');
    if (index < 0) return;
    const pre = root.children[index];
    const raw = String(this.options.lang || 'text');
    const lang = labels[raw] || raw;
    root.children[index] = {
      type: 'element',
      tagName: 'figure',
      properties: { className: ['code-block'], 'data-lang': lang },
      children: [
        {
          type: 'element', tagName: 'div', properties: { className: ['code-bar'] },
          children: [
            { type: 'element', tagName: 'span', properties: { className: ['code-lang'] }, children: [{ type: 'text', value: lang }] },
            {
              type: 'element', tagName: 'button',
              properties: { type: 'button', className: ['code-copy'], 'aria-label': 'copiar código', 'data-copy': '' },
              children: [{ type: 'element', tagName: 'span', properties: { 'aria-live': 'polite' }, children: [{ type: 'text', value: 'copiar' }] }]
            }
          ]
        },
        pre
      ]
    };
  }
};
