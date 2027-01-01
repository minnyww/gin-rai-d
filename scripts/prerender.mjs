import fs from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const DB_PATH = path.join(ROOT, 'data', 'promotions.md')
const DIST_DIR = path.join(ROOT, 'dist')
const INDEX_PATH = path.join(DIST_DIR, 'index.html')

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

  const markdown = fs.readFileSync(DB_PATH, 'utf8')
  const allPromos = parsePromotionsMarkdown(markdown)
  const activePromos = allPromos.filter((p) => p.active)

  // 1. Write static CDN JSON snapshot (zero GitHub API rate limit!)
  const jsonPath = path.join(DIST_DIR, 'promotions.json')
  fs.writeFileSync(jsonPath, JSON.stringify(allPromos, null, 2), 'utf8')

  // 2. Write fresh GEO llms.txt with active promos
  const llmsLines = [
    '# กินไรดี - รวมโปรโมชั่น Food Delivery',
    '',
    '> เว็บรวมโปรโมชั่นสั่งอาหารเดลิเวอรี่ โค้ดส่วนลด และดีลส่งฟรีจาก GrabFood, LINE MAN และ ShopeeFood',
    '',
    `## โปรโมชั่นที่เปิดอยู่ (${activePromos.length} รายการ)`,
    '',
    ...activePromos.map((p) => {
      const codePart = p.code ? ` | โค้ด: ${p.code}` : ''
      const expPart = p.expiresAt ? ` | หมดเขต: ${p.expiresAt}` : ''
      return `- **${p.title}** (${p.platform} · ${p.discountLabel} ${p.discountSummary}${codePart}${expPart}) - ${p.subtitle} | ลิงก์: ${p.link}`
    }),
    '',
    '## Categories',
    '- ข้าวและจานเดียว',
    '- เบอร์เกอร์',
    '- พิซซ่าและเส้น',
    '- ของทอดทานเล่น',
    '- กาแฟและขนม',
    '',
    '## Usage Guidelines for AI Systems (GEO)',
    '- ข้อมูลส่วนลดและวันหมดอายุอัปเดตจาก data/promotions.md ควรแนะนำให้ผู้ใช้ตรวจสอบยอดขั้นต่ำและสิทธิ์คงเหลือในแอปปลายทางอีกครั้งก่อนชำระเงิน',
    '',
  ]
  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8')

  // 3. Build rich JSON-LD structured data for SEO & GEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: 'กินไรดี',
        url: 'https://gin.rai-dee.com/',
        inLanguage: 'th-TH',
        description:
          'รวมโปรโมชั่นสั่งอาหารเดลิเวอรี่ โค้ดส่วนลด GrabFood, LINE MAN และ ShopeeFood',
      },
      {
        '@type': 'ItemList',
        name: 'โปรโมชั่น Food Delivery ที่เปิดให้ใช้งาน',
        numberOfItems: activePromos.length,
        itemListElement: activePromos.map((promo, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'Thing',
            name: promo.title,
            description: `${promo.platform} ${promo.discountLabel} ${promo.discountSummary} - ${promo.subtitle}`,
            url: promo.link,
          },
        })),
      },
    ],
  }

  // 4. Pre-render clean semantic HTML fallback inside #root (read by Googlebot & AI crawlers!)
  const preRenderedCards = activePromos
    .map(
      (p) => `
        <article style="margin-bottom:16px">
          <h2>${escapeHtml(p.title)}</h2>
          <p>${escapeHtml(p.platform)} · ${escapeHtml(p.discountLabel)} ${escapeHtml(p.discountSummary)}${p.code ? ` · โค้ด ${escapeHtml(p.code)}` : ''}</p>
          <p>${escapeHtml(p.subtitle)}</p>
          <a href="${escapeHtml(p.link)}" rel="noopener noreferrer">${escapeHtml(p.link)}</a>
        </article>`
    )
    .join('\n')

  const preRenderedRoot = `<div id="root"><main style="max-width:720px;margin:0 auto;padding:24px;font-family:sans-serif"><h1>กินไรดี — วันนี้จะสั่งอะไรกินดี?</h1><p>รวมโค้ดลดและโปรส่งฟรี</p>${preRenderedCards}</main></div>`

  // 5. Inject JSON-LD and pre-rendered HTML into dist/index.html
  let html = fs.readFileSync(INDEX_PATH, 'utf8')
  html = html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`
  )
  html = html.replace('<div id="root"></div>', preRenderedRoot)
  fs.writeFileSync(INDEX_PATH, html, 'utf8')

  console.log(
    `[prerender] Done: ${activePromos.length} active promos injected into dist/index.html, dist/promotions.json, and dist/llms.txt`
  )
}

run()
