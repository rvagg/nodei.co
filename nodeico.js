import fs from 'fs'
import bole from 'bole'
import createServer from './nodeico-fastify.js'
import { pathToFileURL } from 'node:url'

// True when Node was started with this file, also on Windows and through symlinks.
function isMainModule () {
  try {
    return import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href
  } catch {
    return false
  }
}

// Setup logging
const isDev = (/^dev/i).test(process.env.NODE_ENV)

bole.output({
  level: isDev ? 'debug' : 'info',
  stream: process.stdout
})

if (process.env.LOG_FILE) {
  console.log(`Starting logging to ${process.env.LOG_FILE}`)
  bole.output({
    level: 'debug',
    stream: fs.createWriteStream(process.env.LOG_FILE)
  })
}

const log = bole('server')
const port = process.env.PORT || 3000
const host = process.env.HOST || 'localhost'

if (isMainModule()) {
  const server = createServer()

  server.listen({ port, host }, (err) => {
    if (err) {
      log.error(err)
      throw err
    }

    log.info(`Server started on ${host}:${port}`)
    console.log()
    console.log(`>> Running: http://${host}:${port}`)
    console.log()
  })
}
