import {
  CATEGORIES,
  PLATFORMS,
  type PastelTone,
  type PromoCategory,
  type PromoPlatform,
  type Promotion,
} from '@/types/promo'

export const GITHUB_REPO_OWNER = 'minnyww'
export const GITHUB_REPO_NAME = 'gin-rai-d'
export const GITHUB_BRANCH = 'main'
export const GITHUB_DB_PATH = 'data/promotions.md'

export const RAW_DB_URL = `https://raw.githubusercontent.com/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/${GITHUB_BRANCH}/${GITHUB_DB_PATH}`
export const GITHUB_API_DB_URL = `https://api.github.com/repos/${GITHUB_REPO_OWNER}/${GITHUB_REPO_NAME}/contents/${GITHUB_DB_PATH}`

const TOKEN_STORAGE_KEY = 'ginraidee_github_token_v1'
const TOKEN_EXPIRY_KEY = 'ginraidee_session_exp_v1'
const SESSION_TTL_MS = 30 * 60 * 1000 // 30 minutes
const SAVED_KEY = 'ginraidee_saved_ids_v1'

const VALID_PASTELS: PastelTone[] = ['cream', 'pink', 'blue', 'mint']

export function parsePromotionsMarkdown(markdown: string): Promotion[] {
  const blocks = markdown
    .split(/\r?\n---\r?\n/)
    .map((b) => b.trim())
    .filter((b) => b.includes('id:'))

  const items: Promotion[] = []

  for (const block of blocks) {
    const lines = block.split(/\r?\n/)
    const record: Record<string, string> = {}
    const terms: string[] = []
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

    const platform = PLATFORMS.includes(record.platform as PromoPlatform)
      ? (record.platform as PromoPlatform)
      : 'GrabFood'
    const category = CATEGORIES.includes(record.category as PromoCategory)
      ? (record.category as PromoCategory)
      : 'ข้าวและจานเดียว'
    const pastel = VALID_PASTELS.includes(record.pastel as PastelTone)
      ? (record.pastel as PastelTone)
      : 'cream'

    items.push({
      id: record.id,
      title: record.title,
      subtitle: record.subtitle || '',
      platform,
      category,
      discountLabel: record.discountLabel || 'โปรพิเศษ',
      discountSummary: record.discountSummary || '',
      code: record.code || undefined,
      minSpend: Math.max(0, Number(record.minSpend) || 0),
      link: record.link,
      imageUrl: record.imageUrl || '/images/promo-burger.jpg',
      pastel,
      terms,
      expiresAt: record.expiresAt || '',
      featured: record.featured === 'true',
      active: record.active !== 'false',
    })
  }

  return items
}

export function serializePromotionsMarkdown(items: Promotion[]): string {
  const header = `# กินไรดี — ฐานข้อมูลโปรโมชั่น

ไฟล์นี้ใช้เป็นฐานข้อมูลจริงของเว็บกินไรดี แก้ไขผ่านหน้า \`/admin\` (เชื่อมต่อ GitHub Token) หรือแก้ไขบน GitHub โดยตรงได้ทันที`

  const blocks = items.map((item) => {
    const lines = [
      `id: ${item.id}`,
      `title: ${item.title.replace(/\r?\n/g, ' ').trim()}`,
      `subtitle: ${item.subtitle.replace(/\r?\n/g, ' ').trim()}`,
      `platform: ${item.platform}`,
      `category: ${item.category}`,
      `discountLabel: ${item.discountLabel.trim()}`,
      `discountSummary: ${item.discountSummary.trim()}`,
    ]

    if (item.code?.trim()) {
      lines.push(`code: ${item.code.trim()}`)
    }

    lines.push(
      `minSpend: ${Math.max(0, Number(item.minSpend) || 0)}`,
      `link: ${item.link.trim()}`,
      `imageUrl: ${item.imageUrl.trim()}`,
      `pastel: ${item.pastel}`,
      `expiresAt: ${item.expiresAt.trim()}`,
      `featured: ${item.featured ? 'true' : 'false'}`,
      `active: ${item.active ? 'true' : 'false'}`
    )

    if (item.terms.length > 0) {
      lines.push('terms:')
      for (const t of item.terms) {
        const clean = t.replace(/\r?\n/g, ' ').trim()
        if (clean) lines.push(`  - ${clean}`)
      }
    }

    return lines.join('\n')
  })

  return [header, ...blocks].join('\n\n---\n\n') + '\n'
}

function decodeBase64Utf8(b64: string): string {
  const binStr = atob(b64.replace(/\s/g, ''))
  const bytes = Uint8Array.from(binStr, (c) => c.charCodeAt(0))
  return new TextDecoder('utf-8').decode(bytes)
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let binStr = ''
  for (let i = 0; i < bytes.length; i += 1) {
    binStr += String.fromCharCode(bytes[i])
  }
  return btoa(binStr)
}

export async function fetchPublicPromotions(): Promise<Promotion[]> {
  const token = getGitHubToken()
  if (token) {
    try {
      const { promotions } = await fetchAdminPromotionsWithSha(token)
      return promotions
    } catch {
      // Fallback to static CDN snapshot if token is expired/invalid
    }
  }

  // Primary: build-time pre-rendered static JSON on Edge CDN (zero API limit, 0ms DB cost)
  const staticRes = await fetch(`/promotions.json?t=${Math.floor(Date.now() / 30000)}`, {
    cache: 'no-store',
  })
  if (staticRes.ok) {
    const contentType = staticRes.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      return (await staticRes.json()) as Promotion[]
    }
  }

  // Fallback: raw.githubusercontent.com
  const rawRes = await fetch(
    `${RAW_DB_URL}?t=${Math.floor(Date.now() / 60000)}`,
    { cache: 'no-store' }
  )
  if (rawRes.ok) {
    return parsePromotionsMarkdown(await rawRes.text())
  }

  // Last fallback: GitHub Contents API raw mode
  const apiRes = await fetch(`${GITHUB_API_DB_URL}?ref=${GITHUB_BRANCH}`, {
    cache: 'no-store',
    headers: {
      Accept: 'application/vnd.github.raw+json',
    },
  })
  if (!apiRes.ok) {
    throw new Error(`โหลดข้อมูลไม่สำเร็จ (HTTP ${apiRes.status})`)
  }
  return parsePromotionsMarkdown(await apiRes.text())
}

export async function fetchAdminPromotionsWithSha(
  token: string
): Promise<{ promotions: Promotion[]; sha: string; markdown: string }> {
  const res = await fetch(`${GITHUB_API_DB_URL}?ref=${GITHUB_BRANCH}`, {
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
    },
  })

  if (res.status === 401 || res.status === 403) {
    throw new Error('GitHub Token ไม่ถูกต้องหรือไม่มีสิทธิ์อ่าน/เขียน repo นี้')
  }
  if (!res.ok) {
    throw new Error(`อ่านไฟล์ ${GITHUB_DB_PATH} ไม่สำเร็จ (HTTP ${res.status})`)
  }

  const json = (await res.json()) as { content: string; sha: string }
  const markdown = decodeBase64Utf8(json.content)
  return {
    promotions: parsePromotionsMarkdown(markdown),
    sha: json.sha,
    markdown,
  }
}

export async function commitPromotionsToGitHub({
  token,
  promotions,
  sha,
  message,
}: {
  token: string
  promotions: Promotion[]
  sha: string
  message: string
}): Promise<{ sha: string; promotions: Promotion[] }> {
  const markdown = serializePromotionsMarkdown(promotions)
  const res = await fetch(GITHUB_API_DB_URL, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      content: encodeBase64Utf8(markdown),
      sha,
      branch: GITHUB_BRANCH,
    }),
  })

  if (res.status === 401 || res.status === 403) {
    throw new Error('GitHub Token ไม่มีสิทธิ์เขียนไฟล์ (ต้องเปิด Contents: Read and write)')
  }
  if (res.status === 409) {
    throw new Error('ไฟล์บน GitHub ถูกแก้ไขจากที่อื่น กดโหลดข้อมูลล่าสุดแล้วลองใหม่')
  }
  if (!res.ok) {
    throw new Error(`บันทึกลง GitHub ไม่สำเร็จ (HTTP ${res.status})`)
  }

  const data = (await res.json()) as { content: { sha: string } }
  return {
    sha: data.content.sha,
    promotions,
  }
}

export function getGitHubToken(): string {
  if (typeof window === 'undefined') return ''
  const exp = Number(window.sessionStorage.getItem(TOKEN_EXPIRY_KEY) || 0)
  if (!exp || Date.now() > exp) {
    clearGitHubToken()
    return ''
  }
  return window.sessionStorage.getItem(TOKEN_STORAGE_KEY) || ''
}

export function touchAdminSession(): void {
  if (typeof window === 'undefined') return
  if (window.sessionStorage.getItem(TOKEN_STORAGE_KEY)) {
    window.sessionStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + SESSION_TTL_MS))
  }
}

export function saveGitHubToken(token: string): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.setItem(TOKEN_STORAGE_KEY, token.trim())
  window.sessionStorage.setItem(TOKEN_EXPIRY_KEY, String(Date.now() + SESSION_TTL_MS))
}

export function clearGitHubToken(): void {
  if (typeof window === 'undefined') return
  window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
  window.sessionStorage.removeItem(TOKEN_EXPIRY_KEY)
}

export function loadSavedIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(SAVED_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function toggleSavedId(id: string): string[] {
  const current = loadSavedIds()
  const exists = current.includes(id)
  const next = exists ? current.filter((x) => x !== id) : [id, ...current]
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(SAVED_KEY, JSON.stringify(next))
  }
  return next
}
