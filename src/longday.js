import { build as make } from './hub.js'
export function build(c) {
  c.wetLayout = true
  return make(c)
}
