import { readFileSync } from 'node:fs';

const cover = readFileSync(new URL('./public/assets/fast/e7f7671069ed8379.webp', import.meta.url));
export default {
  base: './',
  esbuild: { jsx: 'automatic' },
  define: { __COVER__: JSON.stringify('data:image/webp;base64,' + cover.toString('base64')) },
  plugins: [{
    name: 'self-contained-cover',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const html = bundle['index.html'];
        const entry = Object.values(bundle).find(file => file.type === 'chunk' && file.isEntry);
        const css = Object.values(bundle).find(file => file.fileName.endsWith('.css'));
        if (!html || !entry || !css || entry.imports.length) this.error('Missing standalone entry');
        // Run after #root exists. The cover needs no external JS, CSS or image request.
        html.source = html.source.replace(/<script type="module"[^>]*><\/script>/, '')
          .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css.source + '</style>')
          .replace('</body>', () => '<script type="module">' + entry.code.replace(/<\/script/gi, '<\\/script') + '</script></body>');
      }
    }
  }]
};
