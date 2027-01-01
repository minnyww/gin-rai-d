import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'

const PORT = Number(process.env.PORT || 8080)
const DIST_DIR = path.resolve(import.meta.dirname, 'dist')

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.woff2': 'font/woff2',
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0]

  // Apply strict no-index & privacy headers for /admin routes
  const isAdmin = urlPath === '/admin' || urlPath.startsWith('/admin/')
  if (isAdmin) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive')
    res.setHeader('Referrer-Policy', 'no-referrer')
  }

  // Prevent path traversal
  const safePath = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.[/\\])+/, '')
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath)

  // Serve file if it exists and is not a directory
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath).toLowerCase()
    const contentType = MIME_TYPES[ext] || 'application/octet-stream'
    res.setHeader('Content-Type', contentType)

    if (
      urlPath.startsWith('/assets/') ||
      urlPath.startsWith('/images/') ||
      urlPath.startsWith('/logos/')
    ) {
      res.setHeader('Cache-Control', 'public, max-age=604800, immutable')
    } else if (
      ext === '.html' ||
      urlPath === '/promotions.json' ||
      urlPath === '/llms.txt'
    ) {
      res.setHeader('Cache-Control', 'no-cache, max-age=0, must-revalidate')
    }

    res.writeHead(200)
    fs.createReadStream(filePath).pipe(res)
    return
  }

  // SPA fallback to index.html
  const indexPath = path.join(DIST_DIR, 'index.html')
  if (fs.existsSync(indexPath)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8')
    res.setHeader('Cache-Control', 'no-cache')
    res.writeHead(200)
    fs.createReadStream(indexPath).pipe(res)
    return
  }

  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
  res.end('Not Found')
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`gin-rai-dee server listening on http://0.0.0.0:${PORT}`)
})
