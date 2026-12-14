import { build } from 'esbuild'
import { cpSync, readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('..', import.meta.url)))
// The five local notes use headings, tables, lists, emphasis and HTTPS links.
// Escape text before adding markup so markup in the source stays inert.
function inline(t) {
  return t
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replace(
      /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a target="_blank" rel="noopener" href="$2">$1</a>',
    )
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
}
function note(name) {
  let h = '',
    table = false,
    list = false
  for (const raw of (readFileSync('src/' + name + '.md', 'utf8') + '\n').split(/\r?\n/)) {
    const line = raw.trim()
    if (table && !line.startsWith('|')) {
      h += '</table></div>'
      table = false
    }
    if (list && !line.startsWith('- ')) {
      h += '</ul>'
      list = false
    }
    if (!line || line.startsWith('# ')) continue
    if (line.startsWith('|')) {
      const parts = line
        .slice(1, -1)
        .split('|')
        .map((s) => s.trim())
      if (/^:?-+:?$/.test(parts[0])) continue
      const element = table ? 'td' : 'th'
      if (!table) h += '<div class="hscroll"><table>'
      table = true
      h +=
        '<tr>' +
        parts.map((p) => '<' + element + '>' + inline(p) + '</' + element + '>').join('') +
        '</tr>'
    } else if (line.startsWith('- ')) {
      if (!list) h += '<ul>'
      list = true
      h += '<li>' + inline(line.slice(2)) + '</li>'
    } else if (line.startsWith('## ')) h += '<h3>' + inline(line.slice(3)) + '</h3>'
    else if (line.startsWith('### ')) h += '<h4>' + inline(line.slice(4)) + '</h4>'
    else h += '<p>' + inline(line) + '</p>'
  }
  return h
}
mkdirSync('src/generated', { recursive: true })
const docs = [
  ['Can a robot feed the line?', 'robot-study'],
  ['From farm lot to doorstep', 'day-notes'],
  ['Power, labor and cost model', 'plant-notes'],
]
writeFileSync(
  'src/generated/readings.json',
  JSON.stringify(docs.map(([title, path]) => ({ title, html: note(path) }))),
)
writeFileSync('src/generated/promiseDocs.json', JSON.stringify(['pricechecks', 'clock24'].map(note)))
cpSync('public', 'dist', { recursive: true })
for (const file of [
  'index.html',
  'main.css',
  'pilot.html',
  'pilot.css',
  'technical.html',
  'economics.html',
  'robot-pricing.csv',
])
  copyFileSync('src/' + file, 'dist/' + file)
await build({
  entryPoints: { main: 'src/main.js', bundle: 'src/app.js', pilot: 'src/pilot.js' },
  outdir: 'dist',
  bundle: true,
  minify: true,
  target: ['es2022'],
  logLevel: 'info',
})
