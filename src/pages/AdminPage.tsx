import { useEffect, useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { AdminPromoFormSheet } from '@/components/AdminPromoFormSheet'
import { PlatformLogo } from '@/components/PlatformLogo'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ADMIN_DB_QUERY_KEY,
  useAdminPromotions,
  useCommitPromotions,
} from '@/hooks/use-promos'
import {
  GITHUB_DB_PATH,
  GITHUB_REPO_NAME,
  GITHUB_REPO_OWNER,
  clearGitHubToken,
  getGitHubToken,
  saveGitHubToken,
  serializePromotionsMarkdown,
  touchAdminSession,
} from '@/lib/markdown-db'
import {
  PASTEL_CONFIG,
  PLATFORMS,
  type PromoFormInput,
  type PromoPlatform,
  type Promotion,
} from '@/types/promo'
import { cn, formatThaiDate } from '@/lib/utils'

export function AdminPage() {
  const queryClient = useQueryClient()
  const [token, setToken] = useState(() => getGitHubToken())
  const [tokenInput, setTokenInput] = useState('')

  // Enforce noindex, nofollow & private title on /admin
  useEffect(() => {
    const prevTitle = document.title
    document.title = 'Admin'

    let robotsMeta = document.querySelector('meta[name="robots"]')
    const prevRobots = robotsMeta?.getAttribute('content') || 'index, follow'
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta')
      robotsMeta.setAttribute('name', 'robots')
      document.head.appendChild(robotsMeta)
    }
    robotsMeta.setAttribute('content', 'noindex, nofollow, noarchive')

    return () => {
      document.title = prevTitle
      robotsMeta?.setAttribute('content', prevRobots)
    }
  }, [])

  // Idle session expiration check (30 min TTL)
  useEffect(() => {
    if (!token) return
    const handleActivity = () => touchAdminSession()
    const interval = window.setInterval(() => {
      if (!getGitHubToken()) {
        queryClient.removeQueries({ queryKey: ADMIN_DB_QUERY_KEY })
        setToken('')
        toast.error('เซสชันหมดอายุ กรุณาเชื่อมต่อใหม่อีกครั้ง')
      }
    }, 30_000)

    window.addEventListener('pointerdown', handleActivity)
    window.addEventListener('keydown', handleActivity)
    return () => {
      window.clearInterval(interval)
      window.removeEventListener('pointerdown', handleActivity)
      window.removeEventListener('keydown', handleActivity)
    }
  }, [token, queryClient])

  const {
    data: dbState,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useAdminPromotions(token)
  const commitMutation = useCommitPromotions(token)

  const promotions = dbState?.promotions ?? []
  const sha = dbState?.sha ?? ''

  const [query, setQuery] = useState('')
  const [platformFilter, setPlatformFilter] = useState<PromoPlatform | 'ทั้งหมด'>(
    'ทั้งหมด'
  )
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editing, setEditing] = useState<Promotion | null>(null)

  const stats = useMemo(() => {
    const activeCount = promotions.filter((p) => p.active).length
    const hiddenCount = promotions.length - activeCount
    return {
      total: promotions.length,
      active: activeCount,
      hidden: hiddenCount,
    }
  }, [promotions])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return promotions.filter((p) => {
      if (platformFilter !== 'ทั้งหมด' && p.platform !== platformFilter) {
        return false
      }
      if (!q) return true
      return (
        p.title.toLowerCase().includes(q) ||
        p.platform.toLowerCase().includes(q) ||
        (p.code && p.code.toLowerCase().includes(q))
      )
    })
  }, [promotions, query, platformFilter])

  const handleConnectToken = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = tokenInput.trim()
    if (!clean) return
    saveGitHubToken(clean)
    setToken(clean)
    setTokenInput('')
  }

  const handleLogout = () => {
    clearGitHubToken()
    queryClient.removeQueries({ queryKey: ADMIN_DB_QUERY_KEY })
    setToken('')
    toast.success('ออกจากระบบแอดมินแล้ว')
  }

  const commitChange = (nextPromos: Promotion[], message: string, successText: string) => {
    if (!sha) {
      toast.error('ยังโหลดข้อมูลไฟล์จาก GitHub ไม่เสร็จ ลองกดโหลดใหม่')
      return
    }
    commitMutation.mutate(
      { promotions: nextPromos, sha, message },
      {
        onSuccess: () => toast.success(successText),
        onError: (err) =>
          toast.error(err instanceof Error ? err.message : 'บันทึกลง GitHub ไม่สำเร็จ'),
      }
    )
  }

  const handleSubmitForm = (data: PromoFormInput, editingId: string | null) => {
    if (editingId) {
      const next = promotions.map((item) =>
        item.id === editingId ? { ...data, id: editingId } : item
      )
      commitChange(next, `update promo: ${data.title}`, 'บันทึกการแก้ไขลง GitHub แล้ว')
    } else {
      const newItem: Promotion = {
        ...data,
        id: `promo-${Date.now()}`,
      }
      commitChange([newItem, ...promotions], `add promo: ${data.title}`, 'เพิ่มโปรใหม่ลง GitHub แล้ว')
    }
  }

  const handleToggleActive = (promo: Promotion) => {
    const next = promotions.map((item) =>
      item.id === promo.id ? { ...item, active: !item.active } : item
    )
    commitChange(
      next,
      `${promo.active ? 'hide' : 'show'} promo: ${promo.title}`,
      promo.active ? 'ซ่อนโปรบน GitHub แล้ว' : 'เปิดแสดงโปรบน GitHub แล้ว'
    )
  }

  const handleDelete = (promo: Promotion) => {
    if (!window.confirm(`ต้องการลบโปร "${promo.title}" ออกจาก ${GITHUB_DB_PATH} ใช่ไหม?`)) return
    const next = promotions.filter((item) => item.id !== promo.id)
    commitChange(next, `delete promo: ${promo.title}`, 'ลบโปรออกจาก GitHub แล้ว')
  }

  const handleDownloadMarkdown = () => {
    const md = serializePromotionsMarkdown(promotions)
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'promotions.md'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('ดาวน์โหลดไฟล์ promotions.md แล้ว')
  }

  if (!token) {
    return (
      <div className="min-h-dvh bg-[#F3FAFA] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-[420px] rounded-[30px] bg-white p-7 shadow-[0_14px_38px_rgba(13,24,28,0.08)]"
        >
          <div className="flex items-center justify-between mb-6">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-ink"
            >
              <ArrowLeft className="size-4" />
              กลับหน้าแรก
            </Link>
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-ink text-white">
              <KeyRound className="size-4" />
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-ink">
            หลังบ้านกินไรดี
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">
            เชื่อมต่อด้วย GitHub Personal Access Token เพื่อเพิ่ม แก้ไข หรือลบโปรลงไฟล์{' '}
            <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-ink">
              {GITHUB_DB_PATH}
            </code>{' '}
            โดยตรง
          </p>

          <form onSubmit={handleConnectToken} className="mt-6 flex flex-col gap-3">
            <Input
              type="password"
              placeholder="github_pat_... หรือ ghp_..."
              value={tokenInput}
              onChange={(e) => setTokenInput(e.target.value)}
              autoFocus
            />
            <Button type="submit" variant="ink" size="lg" className="w-full">
              <KeyRound data-icon="inline-start" className="size-4" />
              เชื่อมต่อ GitHub
            </Button>
          </form>

          <div className="mt-5 rounded-2xl bg-[#F3FAFA] px-4 py-3 text-xs text-muted-foreground leading-relaxed">
            ใช้สิทธิ์ Fine-grained Token เฉพาะ repo{' '}
            <strong className="text-ink">
              {GITHUB_REPO_OWNER}/{GITHUB_REPO_NAME}
            </strong>{' '}
            (Contents: Read and write) Token จะถูกเก็บใน sessionStorage ของเบราว์เซอร์เท่านั้น ไม่ถูกฝังในโค้ดเว็บ
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-[#F6FAFB] pb-16">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/"
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/20 transition-colors"
              aria-label="กลับหน้าผู้ใช้"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold truncate">
                หลังบ้านกินไรดี
              </h1>
              <p className="text-[11px] text-white/65 truncate">
                DB: {GITHUB_REPO_OWNER}/{GITHUB_REPO_NAME}/{GITHUB_DB_PATH}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              size="sm"
              variant="default"
              disabled={!sha || commitMutation.isPending}
              onClick={() => {
                setEditing(null)
                setSheetOpen(true)
              }}
            >
              <Plus data-icon="inline-start" className="size-4" />
              เพิ่มโปรใหม่
            </Button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="ออกจากระบบ"
              className="inline-flex size-9 items-center justify-center rounded-full bg-white/12 text-white hover:bg-white/20 cursor-pointer"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 pt-6 sm:px-6 flex flex-col gap-6">
        {isError && (
          <div className="rounded-2xl bg-destructive/10 px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-xs font-semibold text-destructive">
              {error instanceof Error ? error.message : 'เชื่อมต่อ GitHub ไม่สำเร็จ'}
            </p>
            <Button size="sm" variant="outline" onClick={handleLogout}>
              เปลี่ยน Token
            </Button>
          </div>
        )}

        {/* KPI Cards */}
        <section className="grid grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-[24px] bg-[#FBF0DA] p-4 sm:p-5">
            <div className="text-xs font-semibold text-ink/70">โปรทั้งหมด</div>
            <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
              {stats.total.toLocaleString('th-TH')}
            </div>
          </div>
          <div className="rounded-[24px] bg-[#E2F4EA] p-4 sm:p-5">
            <div className="text-xs font-semibold text-ink/70">เปิดแสดงอยู่</div>
            <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
              {stats.active.toLocaleString('th-TH')}
            </div>
          </div>
          <div className="rounded-[24px] bg-[#E6F0F8] p-4 sm:p-5">
            <div className="text-xs font-semibold text-ink/70">ซ่อนไว้</div>
            <div className="mt-1 text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
              {stats.hidden.toLocaleString('th-TH')}
            </div>
          </div>
        </section>

        {/* Controls */}
        <section className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="ค้นหาชื่อโปร โค้ด หรือชื่อแอป..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch()}
                disabled={isFetching}
              >
                <RefreshCw
                  data-icon="inline-start"
                  className={cn('size-3.5', isFetching && 'animate-spin')}
                />
                โหลดล่าสุด
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadMarkdown}>
                <Download data-icon="inline-start" className="size-3.5" />
                ดาวน์โหลด .md
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {(['ทั้งหมด', ...PLATFORMS] as const).map((plat) => {
              const active = platformFilter === plat
              return (
                <button
                  key={plat}
                  type="button"
                  onClick={() => setPlatformFilter(plat)}
                  className={cn(
                    'inline-flex items-center gap-1.5 shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'bg-ink text-white'
                      : 'bg-white text-muted-foreground border border-border hover:text-ink'
                  )}
                >
                  {plat !== 'ทั้งหมด' && (
                    <PlatformLogo platform={plat} className="size-3.5 rounded-full" />
                  )}
                  {plat}
                </button>
              )
            })}
          </div>
        </section>

        {/* Promo List */}
        <section className="flex flex-col gap-3">
          {isLoading ? (
            <div className="rounded-[24px] bg-white p-10 text-center text-sm text-muted-foreground">
              กำลังอ่าน {GITHUB_DB_PATH} จาก GitHub...
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-[24px] border border-dashed border-border bg-white p-10 text-center">
              <p className="text-sm font-bold text-ink">ไม่พบโปรโมชั่นที่ตรงเงื่อนไข</p>
              <p className="mt-1 text-xs text-muted-foreground">
                ลองล้างคำค้นหา หรือกดปุ่มเพิ่มโปรใหม่เพื่อบันทึกลง GitHub
              </p>
            </div>
          ) : (
            filtered.map((promo) => (
              <div
                key={promo.id}
                className={cn(
                  'flex flex-col sm:flex-row sm:items-center gap-4 rounded-[24px] bg-white p-3.5 border border-border/80 transition-opacity',
                  !promo.active && 'opacity-65'
                )}
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  <div
                    className={cn(
                      'size-16 shrink-0 overflow-hidden rounded-2xl',
                      PASTEL_CONFIG[promo.pastel].bg
                    )}
                  >
                    <img
                      src={promo.imageUrl}
                      alt={promo.title}
                      className="size-full object-cover"
                    />
                  </div>

                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <Badge variant="muted" className="pl-1.5">
                        <PlatformLogo platform={promo.platform} className="size-3.5 rounded-full" />
                        {promo.platform}
                      </Badge>
                      <Badge variant="secondary">{promo.discountLabel}</Badge>
                      {promo.code && (
                        <Badge variant="outline" className="font-mono text-[11px]">
                          {promo.code}
                        </Badge>
                      )}
                      {!promo.active && (
                        <Badge variant="destructive">ซ่อนอยู่</Badge>
                      )}
                    </div>

                    <h2 className="text-sm sm:text-base font-bold text-ink truncate">
                      {promo.title}
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      หมดเขต {formatThaiDate(promo.expiresAt)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                  <button
                    type="button"
                    disabled={commitMutation.isPending}
                    onClick={() => handleToggleActive(promo)}
                    title={promo.active ? 'ซ่อนชั่วคราว' : 'เปิดแสดงผล'}
                    className="inline-flex size-9 items-center justify-center rounded-full bg-muted text-ink hover:bg-muted/70 cursor-pointer disabled:opacity-50"
                  >
                    {promo.active ? (
                      <Eye className="size-4" />
                    ) : (
                      <EyeOff className="size-4" />
                    )}
                  </button>
                  <a
                    href={promo.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="ทดสอบเปิดลิงก์"
                    className="inline-flex size-9 items-center justify-center rounded-full bg-secondary text-ink hover:bg-accent"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                  <button
                    type="button"
                    disabled={commitMutation.isPending}
                    onClick={() => {
                      setEditing(promo)
                      setSheetOpen(true)
                    }}
                    title="แก้ไขโปร"
                    className="inline-flex size-9 items-center justify-center rounded-full bg-primary/15 text-teal-deep hover:bg-primary/25 cursor-pointer disabled:opacity-50"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    disabled={commitMutation.isPending}
                    onClick={() => handleDelete(promo)}
                    title="ลบโปร"
                    className="inline-flex size-9 items-center justify-center rounded-full bg-destructive/12 text-destructive hover:bg-destructive/20 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </main>

      <AdminPromoFormSheet
        open={sheetOpen}
        editing={editing}
        onClose={() => setSheetOpen(false)}
        onSubmit={handleSubmitForm}
      />
    </div>
  )
}
