import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bookmark,
  Check,
  Clock,
  Copy,
  ExternalLink,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import { PlatformLogo } from '@/components/PlatformLogo'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useDialogEffects } from '@/hooks/use-dialog-effects'
import { PASTEL_CONFIG, type Promotion } from '@/types/promo'
import { cn, daysRemaining, formatThaiDate } from '@/lib/utils'

interface PromoDetailSheetProps {
  promo: Promotion | null
  isSaved: boolean
  onClose: () => void
  onToggleSave: (id: string) => void
  onOpenLink: (promo: Promotion) => void
}

const FALLBACK_IMAGE = '/images/promo-burger.jpg'

export function PromoDetailSheet({
  promo,
  isSaved,
  onClose,
  onToggleSave,
  onOpenLink,
}: PromoDetailSheetProps) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useDialogEffects(Boolean(promo), onClose)

  useEffect(() => {
    setCopied(false)
    if (timerRef.current) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [promo?.id])

  const handleCopyCode = async () => {
    if (!promo?.code) return
    try {
      await navigator.clipboard.writeText(promo.code)
      setCopied(true)
      toast.success(`คัดลอกโค้ด ${promo.code} แล้ว`)
      if (timerRef.current) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('คัดลอกไม่ได้ ลองกดค้างที่โค้ดแล้วคัดลอกเอง')
    }
  }

  return (
    <AnimatePresence>
      {promo && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="promo-detail-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/45"
          />

          <motion.div
            initial={{ opacity: 0, y: 64, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 64, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[30px] bg-white shadow-2xl sm:rounded-[30px]"
          >
            <div className="flex-1 overflow-y-auto no-scrollbar">
              <div
                className={cn(
                  'relative flex flex-col items-center px-5 pt-4 pb-6',
                  PASTEL_CONFIG[promo.pastel].bg
                )}
              >
                <div className="flex w-full items-center justify-between gap-2 mb-2">
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="ปิดหน้าต่าง"
                    className="inline-flex size-9 items-center justify-center rounded-full bg-white text-ink hover:bg-white/90 transition-colors cursor-pointer"
                  >
                    <X className="size-4" />
                  </button>

                  <div className="inline-flex items-center gap-2 rounded-full bg-white py-1 pl-1.5 pr-3">
                    <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary text-white">
                      <Clock className="size-3.5" />
                    </span>
                    <div className="flex flex-col leading-tight">
                      <span className="text-[11px] font-bold text-ink">
                        {(() => {
                          const d = daysRemaining(promo.expiresAt)
                          if (d === null) return 'ไม่จำกัดวัน'
                          if (d < 0) return 'หมดเขตแล้ว'
                          if (d === 0) return 'วันสุดท้าย'
                          return `เหลือ ${d} วัน`
                        })()}
                      </span>
                      {promo.expiresAt && (
                        <span className="text-[10px] text-muted-foreground">
                          ถึง {formatThaiDate(promo.expiresAt)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="size-48 sm:size-56 overflow-hidden rounded-[24px]">
                  <img
                    src={promo.imageUrl}
                    alt={promo.title}
                    onError={(e) => {
                      const target = e.currentTarget
                      if (!target.src.endsWith(FALLBACK_IMAGE)) {
                        target.src = FALLBACK_IMAGE
                      }
                    }}
                    className="size-full object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-5 p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="muted" className="pl-1.5">
                        <PlatformLogo platform={promo.platform} className="size-4 rounded-full" />
                        {promo.platform}
                      </Badge>
                      <Badge variant="secondary">{promo.category}</Badge>
                    </div>
                    <h2
                      id="promo-detail-title"
                      className="text-xl font-bold leading-snug text-ink"
                    >
                      {promo.title}
                    </h2>
                  </div>

                  <div className="flex shrink-0 flex-col items-end">
                    <span className="text-lg font-extrabold text-teal-deep">
                      {promo.discountLabel}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {promo.discountSummary}
                    </span>
                  </div>
                </div>

                {promo.subtitle && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {promo.subtitle}
                  </p>
                )}

                {promo.code && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-dashed border-primary/50 bg-skywash px-4 py-3">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        โค้ดส่วนลด
                      </span>
                      <span className="font-mono text-base font-extrabold tracking-wider text-ink">
                        {promo.code}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      variant={copied ? 'ink' : 'default'}
                      onClick={handleCopyCode}
                    >
                      {copied ? (
                        <>
                          <Check data-icon="inline-start" className="size-3.5" />
                          คัดลอกแล้ว
                        </>
                      ) : (
                        <>
                          <Copy data-icon="inline-start" className="size-3.5" />
                          คัดลอกโค้ด
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {(promo.minSpend > 0 || promo.expiresAt) && (
                  <div className="grid grid-cols-2 gap-3">
                    {promo.minSpend > 0 && (
                      <div className="rounded-2xl bg-muted/70 px-4 py-3">
                        <div className="text-[11px] text-muted-foreground">ยอดขั้นต่ำ</div>
                        <div className="text-sm font-bold text-ink">
                          {promo.minSpend.toLocaleString('th-TH')} บาท
                        </div>
                      </div>
                    )}
                    {promo.expiresAt && (
                      <div className="rounded-2xl bg-muted/70 px-4 py-3">
                        <div className="text-[11px] text-muted-foreground">หมดเขต</div>
                        <div className="text-sm font-bold text-ink">
                          {formatThaiDate(promo.expiresAt)}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {promo.terms.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <h3 className="text-sm font-bold text-ink">
                      เงื่อนไขก่อนสั่ง
                    </h3>
                    <ul className="flex flex-col gap-2">
                      {promo.terms.map((term, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground"
                        >
                          <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                          <span>{term}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 border-t border-border/70 bg-white px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <button
                type="button"
                onClick={() => onToggleSave(promo.id)}
                aria-label={isSaved ? 'เอาออกจากที่บันทึก' : 'บันทึกโปรนี้'}
                className={cn(
                  'inline-flex size-12 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer',
                  isSaved
                    ? 'border-ink bg-ink text-white'
                    : 'border-border bg-white text-ink hover:bg-muted'
                )}
              >
                <Bookmark
                  className="size-5"
                  fill={isSaved ? 'currentColor' : 'none'}
                />
              </button>

              <a
                href={promo.link}
                target="_blank"
                rel="sponsored noopener noreferrer"
                onClick={() => onOpenLink(promo)}
                className="inline-flex h-13 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-ink px-7 text-base font-semibold text-white transition-all duration-200 hover:bg-ink/90 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>เปิดลิงก์โปรโมชั่น</span>
                <ExternalLink className="size-4" />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
