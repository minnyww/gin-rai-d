import { useMemo, useState } from 'react'
import { LayoutGroup, motion } from 'framer-motion'
import { Bookmark, RefreshCw, Search, X } from 'lucide-react'
import { toast } from 'sonner'
import { PlatformLogo } from '@/components/PlatformLogo'
import { PromoCard } from '@/components/PromoCard'
import { PromoDetailSheet } from '@/components/PromoDetailSheet'
import { SavedSheet } from '@/components/SavedSheet'
import { SeoSchema } from '@/components/SeoSchema'
import {
  usePromotions,
  useSavedIds,
  useToggleSaved,
} from '@/hooks/use-promos'
import {
  CATEGORIES,
  PLATFORMS,
  type PromoCategory,
  type PromoPlatform,
  type Promotion,
} from '@/types/promo'
import { cn } from '@/lib/utils'

export function HomePage() {
  const {
    data: allPromos = [],
    isLoading,
    isError,
    error,
    refetch,
  } = usePromotions()
  const { data: savedIds = [] } = useSavedIds()
  const toggleSaved = useToggleSaved()

  const [query, setQuery] = useState('')
  const [platform, setPlatform] = useState<PromoPlatform | 'ทั้งหมด'>('ทั้งหมด')
  const [category, setCategory] = useState<PromoCategory | 'ทั้งหมด'>('ทั้งหมด')
  const [selectedPromo, setSelectedPromo] = useState<Promotion | null>(null)
  const [savedOpen, setSavedOpen] = useState(false)

  const activePromos = useMemo(
    () => allPromos.filter((p) => p.active),
    [allPromos]
  )

  const savedPromos = useMemo(
    () =>
      savedIds
        .map((id) => activePromos.find((p) => p.id === id))
        .filter((p): p is Promotion => Boolean(p)),
    [savedIds, activePromos]
  )

  const filteredPromos = useMemo(() => {
    const q = query.trim().toLowerCase()
    return activePromos
      .filter((p) => {
        if (platform !== 'ทั้งหมด' && p.platform !== platform) return false
        if (category !== 'ทั้งหมด' && p.category !== category) return false
        if (!q) return true
        return (
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.platform.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.code && p.code.toLowerCase().includes(q))
        )
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured))
  }, [activePromos, platform, category, query])

  const handleToggleSave = (id: string) => {
    const wasSaved = savedIds.includes(id)
    toggleSaved.mutate(id, {
      onSuccess: () => {
        toast.success(
          wasSaved ? 'เอาออกจากที่บันทึกแล้ว' : 'บันทึกโปรไว้เปิดทีหลังแล้ว'
        )
      },
    })
  }

  const handleOpenLink = (promo: Promotion) => {
    window.open(promo.link, '_blank', 'noopener,noreferrer')
    toast.success(`กำลังเปิดโปรจาก ${promo.platform}`)
  }

  return (
    <div className="min-h-dvh bg-white pb-12">
      <SeoSchema promotions={allPromos} />

      {/* Clean Flat Header Surface */}
      <div className="bg-[#F3FAFA]">
        <div className="mx-auto max-w-5xl px-4 pt-4 pb-5 sm:px-6 sm:pt-5 sm:pb-6">
          <header className="flex items-center justify-between gap-3">
            <a
              href="#deals"
              className="text-lg font-extrabold tracking-tight text-ink hover:text-teal-deep transition-colors"
            >
              กินไรดี
            </a>

            <button
              type="button"
              onClick={() => setSavedOpen(true)}
              aria-label={`ที่บันทึกไว้ ${savedPromos.length} โปร`}
              className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-3 text-white shadow-[0_6px_18px_rgba(13,24,28,0.14)] transition-transform hover:bg-ink/90 active:scale-[0.97] cursor-pointer"
            >
              <Bookmark className="size-4 text-[#70EDF1]" />
              <span className="text-xs font-semibold">ที่บันทึก</span>
              {savedPromos.length > 0 && (
                <div className="hidden sm:flex -space-x-2">
                  {savedPromos.slice(0, 3).map((item) => (
                    <img
                      key={item.id}
                      src={item.imageUrl}
                      alt=""
                      className="size-5 rounded-full border border-ink object-cover bg-white"
                    />
                  ))}
                </div>
              )}
              <span className="inline-flex min-w-5 h-5 items-center justify-center rounded-full bg-white/15 px-1.5 text-[11px] font-bold tabular-nums">
                {savedPromos.length}
              </span>
            </button>
          </header>

          <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex flex-col gap-1.5 max-w-lg">
              <h1 className="text-[28px] sm:text-[42px] font-extrabold leading-[1.12] tracking-[-0.02em] text-ink">
                วันนี้จะสั่งอะไรกินดี?
              </h1>
              <p className="text-sm leading-relaxed text-muted-foreground">
                รวมโค้ดลดและโปรส่งฟรี
              </p>
            </div>

            <div className="w-full sm:w-80">
              <div className="relative">
                <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ค้นหาเมนู หรือชื่อแอป"
                  aria-label="ค้นหาโปรโมชั่นอาหาร"
                  className="h-11 w-full rounded-full bg-white pl-11 pr-10 text-sm text-ink placeholder:text-muted-foreground shadow-[0_2px_10px_rgba(13,24,28,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label="ล้างคำค้นหา"
                    className="absolute right-3 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-ink cursor-pointer"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main
        id="deals"
        className="mx-auto max-w-5xl px-4 pt-5 sm:px-6 sm:pt-6 flex flex-col gap-5"
      >
        {/* Platform Underline Filter Tabs with REAL Logos */}
        <LayoutGroup>
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar border-b border-border/80">
            {(['ทั้งหมด', ...PLATFORMS] as const).map((item) => {
              const active = platform === item
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setPlatform(item)}
                  className={cn(
                    'relative shrink-0 pb-3 text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
                    active ? 'text-ink' : 'text-muted-foreground hover:text-ink'
                  )}
                >
                  <span className="inline-flex items-center gap-1.5">
                    {item !== 'ทั้งหมด' && (
                      <PlatformLogo platform={item} className="size-4 rounded-full" />
                    )}
                    {item}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="platform-underline"
                      transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                      className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-full bg-ink"
                    />
                  )}
                </button>
              )
            })}
          </div>
        </LayoutGroup>

        {/* Category Filter Row */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar -mt-1.5">
          {(['ทั้งหมด', ...CATEGORIES] as const).map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  'shrink-0 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                  active
                    ? 'bg-ink text-white'
                    : 'bg-muted/70 text-muted-foreground hover:text-ink'
                )}
              >
                {cat}
              </button>
            )
          })}
        </div>

        {/* Section Heading */}
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-base sm:text-lg font-bold text-ink">
            โปรที่เปิดอยู่ตอนนี้
          </h2>
          {!isLoading && !isError && (
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {filteredPromos.length} รายการ
            </span>
          )}
        </div>

        {/* Loading / Error / Empty / Live Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-7">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="flex flex-col gap-2">
                <div className="aspect-[4/4.2] w-full rounded-[26px] bg-muted/70 animate-pulse" />
                <div className="h-4 w-3/4 rounded-md bg-muted/70 animate-pulse" />
                <div className="h-3 w-1/2 rounded-md bg-muted/60 animate-pulse" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-[26px] bg-destructive/8 p-8 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-bold text-ink">
              โหลดรายการโปรจาก GitHub ไม่สำเร็จ
            </p>
            <p className="text-xs text-muted-foreground max-w-sm">
              {error instanceof Error ? error.message : 'ลองกดโหลดใหม่อีกครั้ง'}
            </p>
            <button
              type="button"
              onClick={() => refetch()}
              className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-xs font-semibold text-white hover:bg-primary transition-colors cursor-pointer"
            >
              <RefreshCw className="size-3.5" />
              โหลดใหม่
            </button>
          </div>
        ) : filteredPromos.length === 0 ? (
          <div className="rounded-[26px] bg-skywash p-10 text-center flex flex-col items-center gap-3">
            <p className="text-base font-bold text-ink">
              ไม่เจอโปรที่ตรงกับคำค้นหาตอนนี้
            </p>
            <p className="text-sm text-muted-foreground max-w-xs">
              ลองเปลี่ยนชื่อแอปหรือล้างตัวกรอง เพื่อดูโปรโมชั่นอื่นที่ยังเปิดอยู่
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setPlatform('ทั้งหมด')
                setCategory('ทั้งหมด')
              }}
              className="rounded-full bg-ink px-5 py-2.5 text-xs font-semibold text-white hover:bg-primary transition-colors cursor-pointer"
            >
              ดูโปรทั้งหมด
            </button>
          </div>
        ) : (
          <section
            aria-label="รายการโปรโมชั่นอาหารเดลิเวอรี่"
            className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-7"
          >
            {filteredPromos.map((promo) => (
              <PromoCard
                key={promo.id}
                promo={promo}
                isSaved={savedIds.includes(promo.id)}
                onSelect={setSelectedPromo}
                onToggleSave={handleToggleSave}
                onOpenLink={handleOpenLink}
              />
            ))}
          </section>
        )}

        {/* Minimal Footer */}
        <footer className="mt-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t border-border/70 pt-6 text-xs text-muted-foreground">
          <p>
            กินไรดี โปรดตรวจสอบเงื่อนไขและราคาสุทธิอีกครั้งบนแอปปลายทางก่อนชำระเงิน
          </p>
        </footer>
      </main>

      <PromoDetailSheet
        promo={selectedPromo}
        isSaved={selectedPromo ? savedIds.includes(selectedPromo.id) : false}
        onClose={() => setSelectedPromo(null)}
        onToggleSave={handleToggleSave}
        onOpenLink={handleOpenLink}
      />

      <SavedSheet
        open={savedOpen}
        promos={savedPromos}
        onClose={() => setSavedOpen(false)}
        onSelect={setSelectedPromo}
        onToggleSave={handleToggleSave}
        onOpenLink={handleOpenLink}
      />
    </div>
  )
}
