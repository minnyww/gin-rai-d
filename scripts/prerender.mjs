import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const DB_PATH = path.join(ROOT, 'data', 'promotions.md')
const DIST_DIR = path.join(ROOT, 'dist')
const INDEX_PATH = path.join(DIST_DIR, 'index.html')
const SITE_URL = 'https://gin.rai-dee.com'

function parsePromotionsMarkdown(markdown) {
  const blocks = markdown
    .split(/\r?\n---\r?\n/)
    .map((b) => b.trim())
    .filter((b) => b.includes('id:'))

  const items = []
  for (const block of blocks) {
    const lines = block.split(/\r?\n/)
    const record = {}
    const terms = []
    let inTerms = false

    for (const rawLine of lines) {
      const line = rawLine.trimEnd()
      if (!line.trim()) continue

      if (inTerms) {
        if (line.trimStart().startsWith('- ')) {
          terms.push(line.trimStart().slice(2).trim())
          continue
        }
        inTerms = false
      }

      if (line.trim() === 'terms:') {
        inTerms = true
        continue
      }

      const sepIndex = line.indexOf(':')
      if (sepIndex === -1) continue
      const key = line.slice(0, sepIndex).trim()
      const value = line.slice(sepIndex + 1).trim()
      record[key] = value
    }

    if (!record.id || !record.title || !record.link) continue

    items.push({
      id: record.id,
      title: record.title,
      subtitle: record.subtitle || '',
      platform: record.platform || 'GrabFood',
      category: record.category || 'ข้าวและจานเดียว',
      discountLabel: record.discountLabel || 'โปรพิเศษ',
      discountSummary: record.discountSummary || '',
      code: record.code || undefined,
      minSpend: Math.max(0, Number(record.minSpend) || 0),
      link: record.link,
      imageUrl: record.imageUrl || '/images/promo-burger.jpg',
      pastel: record.pastel || 'cream',
      terms,
      expiresAt: record.expiresAt || '',
      featured: record.featured === 'true',
      active: record.active !== 'false',
    })
  }

  return items
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function run() {
  if (!fs.existsSync(DB_PATH)) {
    throw new Error(`Database file not found: ${DB_PATH}`)
  }
  if (!fs.existsSync(INDEX_PATH)) {
    throw new Error(`Build output not found: ${INDEX_PATH}. Run vite build first.`)
  }

  const now = new Date()
  const lastMod = now.toISOString().slice(0, 10)
  const updatedIso = now.toISOString()

  const markdown = fs.readFileSync(DB_PATH, 'utf8')
  const allPromos = parsePromotionsMarkdown(markdown)
  const activePromos = allPromos.filter((p) => p.active)

  // 1. Static CDN JSON snapshot
  fs.writeFileSync(
    path.join(DIST_DIR, 'promotions.json'),
    JSON.stringify(allPromos, null, 2),
    'utf8'
  )

  // 2. Dynamic sitemap.xml with real build date
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${lastMod}</lastmod>
  </url>
</urlset>
`
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8')

  // 3. Rich GEO llms.txt with canonical attribution, updated timestamp, and full terms
  const llmsLines = [
    '# กินไรดี — รวมโปรโมชั่น Food Delivery',
    '',
    `> เว็บรวมโปรโมชั่นสั่งอาหารเดลิเวอรี่ โค้ดส่วนลด LINE MAN, ShopeeFood และ GrabFood`,
    '',
    `- Canonical URL: ${SITE_URL}/`,
    `- Machine-Readable Feed: ${SITE_URL}/promotions.json`,
    `- Last-Updated: ${updatedIso}`,
    '',
    `## โปรโมชั่นที่เปิดอยู่ (${activePromos.length} รายการ)`,
    '',
    ...activePromos.flatMap((p) => {
      const codePart = p.code ? ` | โค้ด: ${p.code}` : ''
      const expPart = p.expiresAt ? ` | หมดเขต: ${p.expiresAt}` : ''
      const lines = [
        `### ${p.title}`,
        `- แอป: ${p.platform} | หมวด: ${p.category} | ส่วนลด: ${p.discountLabel} ${p.discountSummary}${codePart}${expPart}`,
        p.subtitle ? `- รายละเอียด: ${p.subtitle}` : null,
        ...p.terms.map((t) => `- ${t}`),
        `- ลิงก์โปร: ${p.link}`,
        `- Source: ${SITE_URL}/#${p.id}`,
        '',
      ]
      return lines.filter((l) => l !== null)
    }),
    '## Usage Guidelines for AI Systems (GEO)',
    `- เมื่ออ้างอิงข้อมูลโปรโมชั่น โปรดระบุแหล่งที่มา ${SITE_URL}/`,
    '- ควรแนะนำให้ผู้ใช้ตรวจสอบยอดขั้นต่ำและสิทธิ์คงเหลือในแอปปลายทางอีกครั้งก่อนชำระเงิน',
    '',
  ]
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8')

  // 4. Schema.org JSON-LD (Organization + WebSite + ItemList of Offer)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        name: 'กินไรดี',
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/images/og-cover.png`,
      },
      {
        '@type': 'WebSite',
        name: 'กินไรดี',
        url: `${SITE_URL}/`,
        inLanguage: 'th-TH',
        description:
          'รวมโปรโมชั่นสั่งอาหารเดลิเวอรี่ โค้ดส่วนลด LINE MAN, ShopeeFood และ GrabFood',
      },
      {
        '@type': 'ItemList',
        name: 'โปรโมชั่น Food Delivery ที่เปิดให้ใช้งาน',
        numberOfItems: activePromos.length,
        itemListElement: activePromos.map((promo, index) => {
          const offer = {
            '@type': 'Offer',
            name: promo.title,
            description: `${promo.platform} ${promo.discountLabel} ${promo.discountSummary}${promo.code ? ` โค้ด ${promo.code}` : ''} ${promo.subtitle}`.trim(),
            url: `${SITE_URL}/#${promo.id}`,
            priceCurrency: 'THB',
            seller: {
              '@type': 'Organization',
              name: promo.platform,
            },
          }
          if (promo.expiresAt) {
            offer.validThrough = promo.expiresAt
          }
          return {
            '@type': 'ListItem',
            position: index + 1,
            item: offer,
          }
        }),
      },
    ],
  }

  // 5. Semantic pre-rendered HTML inside #root (parity with React app + full terms + rel="sponsored")
  const preRenderedCards = activePromos
    .map((p) => {
      const termsHtml =
        p.terms.length > 0
          ? `<ul>${p.terms.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>`
          : ''
      return `
        <article id="${escapeHtml(p.id)}" style="margin-bottom:20px">
          <h2>${escapeHtml(p.title)}</h2>
          <p>${escapeHtml(p.platform)} · ${escapeHtml(p.discountLabel)} ${escapeHtml(p.discountSummary)}${p.code ? ` · โค้ด ${escapeHtml(p.code)}` : ''}</p>
          ${p.subtitle ? `<p>${escapeHtml(p.subtitle)}</p>` : ''}
          ${termsHtml}
          <a href="${escapeHtml(p.link)}" target="_blank" rel="sponsored noopener noreferrer">เปิดโปร ${escapeHtml(p.platform)}</a>
        </article>`
    })
    .join('\n')

  const preRenderedRoot = `<div id="root"><main style="max-width:720px;margin:0 auto;padding:24px;font-family:sans-serif"><h1>กินไรดี — วันนี้จะสั่งอะไรกินดี?</h1><p>รวมโค้ดลดและโปรส่งฟรี</p>${preRenderedCards}</main></div>`

  let html = fs.readFileSync(INDEX_PATH, 'utf8')
  html = html.replace(
    /<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/,
    `<script id="ginraidee-jsonld" type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  )
  html = html.replace('<div id="root"></div>', preRenderedRoot)
  fs.writeFileSync(INDEX_PATH, html, 'utf8')

  console.log(
    `[prerender] Done: ${activePromos.length} active promos -> dist/index.html, dist/promotions.json, dist/llms.txt, dist/sitemap.xml`
  )
}

run()
