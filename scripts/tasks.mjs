import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { mkdirSync } from 'node:fs'
const root = fileURLToPath(new URL('../src/', import.meta.url))
const jobs = {
  test: [
    'pilot-test',
    'clock24-test',
    'pledge-test',
    'portfolio-test',
    'plant-test',
    'day-test',
    'verify',
    'validate-v2',
    'test',
    'ui-test',
  ],
  data: ['study', 'portfolio-test save', 'pledge-test save'],
  geometry: ['export', 'exportcell', 'sigexport', 'checkglb'],
}
const group = jobs[process.argv[2]]
if (!group) throw new Error('Choose test, data or geometry')
mkdirSync(root + 'assets', { recursive: true })
for (const task of group) {
  const [name, ...args] = task.split(' ')
  console.log('\n› ' + name)
  const r = spawnSync(process.execPath, [name + '.mjs', ...args], { cwd: root, stdio: 'inherit' })
  if (r.error) throw r.error
  if (r.status !== 0) process.exit(r.status || 1)
}
