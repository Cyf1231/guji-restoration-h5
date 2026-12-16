import { readFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url));
const images = JSON.parse(read('./src/fastImages.json'));
const embedded = {};
function include(name, path, mime) {
  embedded[name] = 'data:image/' + mime + ';base64,' + read('./public/assets/' + path).toString('base64');
}
for (const [name, file] of Object.entries(images)) include(name, 'fast/' + file, 'webp');
include('silk/linen-texture.png', 'silk/linen-texture.png', 'png');
include('jian-du/01临时加固 原始状态.jpg', 'jian-du/01临时加固 原始状态.jpg', 'jpeg');

export default {
  base: './',
  esbuild: { jsx: 'automatic' },
  define: { __H5_IMAGES__: JSON.stringify(embedded) },
};
