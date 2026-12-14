// Bundle the same entry as a self-contained document for file:// playback.
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { build } from 'vite'

const read = (path) => readFile(path, 'utf8')
const uri = async (path, mime) =>
  'data:' + mime + ';base64,' + (await readFile(path)).toString('base64')
const result = await build({
  configFile: false,
  publicDir: false,
  build: { write: false, lib: { entry: 'src/main.ts', name: 'Pudding', formats: ['iife'] } },
})
const js = result[0].output.find((file) => file.type === 'chunk' && file.isEntry).code
const images = {}
for (const season of ['spring', 'summer', 'autumn', 'winter']) {
  images[season] = await uri('public/' + season + '.jpg', 'image/jpeg')
}
const licenses = await Promise.all(
  ['LICENSE', 'public/OFL.txt', 'node_modules/three/LICENSE'].map(read),
)
const css = (await read('src/style.css'))
  .replace('/title.ttf', await uri('public/title.ttf', 'font/ttf'))
  .replace('/spring.jpg', images.spring)
const html = (await read('index.html'))
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module"[^>]*><\/script>/, () =>
    [
      '<script type="application/json" id="landscapes">' + JSON.stringify(images) + '</script>',
      '<script>' + js.replace(/<\/script/gi, '<\\/script') + '</script>',
      '<pre hidden>' +
        licenses.join('\n\n').replaceAll('&', '&amp;').replaceAll('<', '&lt;') +
        '</pre>',
    ].join('\n'),
  )
if (!html.includes('id="landscapes"') || !html.includes('data:font/ttf'))
  throw Error('Offline asset injection failed')
await mkdir('output', { recursive: true })
await writeFile('output/小布丁的一生.html', html)
