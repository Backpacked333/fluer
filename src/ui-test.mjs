// Exercise the built templates and their state transitions entirely in memory.
// No page, remote resources, network, WebGL or browser process is used.
import { JSDOM } from 'jsdom'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const errors = []
function fixture(file, script) {
  const read = (f) => readFileSync('../dist/' + f, 'utf8')
  const doc = new JSDOM(read(file), { runScripts: 'outside-only' })
  const w = doc.window
  w.addEventListener('error', (e) => errors.push(e.error || e.message))
  w.HTMLCanvasElement.prototype.getContext = () => null
  w.ResizeObserver = class {
    observe() {}
  }
  w.HTMLElement.prototype.scrollIntoView = () => {}
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
  w.eval(read(script))
  const q = (s) => {
    let el = w.document.querySelector(s)
    assert(el, 'Missing ' + s)
    return el
  }
  return { q, click: (s) => q(s).click(), w }
}
{
  const { q, click, w } = fixture('index.html', 'main.js')
  const result = () => q('#presult').textContent
  assert.match(result(), /−\$4\.29/)
  assert(q('a[href="pilot.html"]'))
  click('[data-variant="2"]')
  assert.match(result(), /\$7\.15/)
  click('[data-act="changeRoses"]')
  assert.match(result(), /\$1\.97/)
  click('#custom')
  assert.match(result(), /\$7\.15/)
  click('[data-sheet="1"]')
  assert.match(result(), /10,522/)
  click('[data-variant="2"]')
  assert.match(result(), /114/)
  click('[data-sheet="2"]')
  assert.match(result(), /blind/i)
  click('[data-act="nav1"]')
  click('[data-preset="3"]')
  assert.match(q('#result').textContent, /5,138/)
  assert.match(q('#journey').textContent, /22:33/)
  click('[data-act="nav2"]')
  assert.match(q('#result').textContent, /\$2\.47M/)
  click('[data-mode="1"]')
  assert.match(q('#result').textContent, /−\$10\.03M/)
  click('[data-act="screen"]')
  assert.match(q('#modal').textContent, /128/)
  click('#close')
  click('[data-act="nav3"]')
  assert.match(q('.reader').textContent, /robot/i)
  click('#logo')
  assert.match(q('.offerhero').textContent, /\$50/)
  w.close()
}
{
  const { q, click, w } = fixture('pilot.html', 'pilot.js')
  w.confirm = () => true
  assert.match(q('#gates').textContent, /Insufficient/)
  click('#load')
  assert.match(q('#origin').textContent, /example|synthetic/i)
  assert.match(q('#gates').textContent, /Fail/)
  click('#reset')
  assert.match(q('#gates').textContent, /Insufficient/)
  w.close()
}
assert.deepEqual(errors, [])
console.log('Passed in-memory template and interaction tests')
