import { context } from 'esbuild'
const port = Number(process.env.PORT || 4173)
const ctx = await context({
  stdin: { contents: '', loader: 'js' },
  write: false,
  outfile: 'dist/.server.js',
})
const local = await ctx.serve({ servedir: 'dist', host: '127.0.0.1', port })
console.log('Fluer is running at http://127.0.0.1:' + local.port + '/')
for (const sig of ['SIGINT', 'SIGTERM'])
  process.once(sig, async () => {
    await ctx.dispose()
    process.exit(0)
  })
