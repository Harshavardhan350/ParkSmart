// Run both servers from the project folder for the class demo.
const path = require('node:path')
process.chdir(path.join(__dirname, 'express'))
const createApp = require('./express/server')
async function start() {
  const app = await createApp()
  const { createServer } = await import('./vue/node_modules/vite/dist/node/index.js')
  const vite = await createServer({ root: path.join(__dirname, 'vue') })
  app.listen(process.env.PORT || 3000, () => {
    console.log(app.locals.close ? 'Connected to MongoDB' : 'Practice mode. Data resets on restart.')
  })
  await vite.listen()
  vite.printUrls()
}
start().catch(() => {
  console.error('Check installed packages, database access and ports 3000 and 5173.')
  process.exit(1)
})
