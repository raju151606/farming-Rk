import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { parseArgs } from 'node:util'

const { values } = parseArgs({
  options: { host: { type: 'string' }, port: { type: 'string' }, strictPort: { type: 'boolean' } }
})
const root = resolve('dist')
const host = values.host ?? process.env.SITE_HOST ?? '127.0.0.1'
const port = Number(values.port ?? process.env.SITE_PORT ?? 3000)
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8' }

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end()
    return
  }
  try {
    const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
    const file = resolve(root, '.' + (path.endsWith('/') ? path + 'index.html' : path))
    const type = mime[extname(file)]
    if (!file.startsWith(root + sep) || !type) {
      response.writeHead(404).end()
      return
    }
    const body = await readFile(file)
    response.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length })
    response.end(request.method === 'HEAD' ? undefined : body)
  } catch (error) {
    response.writeHead(error instanceof URIError ? 400 : error.code === 'ENOENT' ? 404 : 500).end()
  }
})
server.listen(port, host, () => console.log(`Research site running at http://${host}:${server.address().port}`))
