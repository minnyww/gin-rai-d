import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Bookmark, ExternalLink, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useDialogEffects } from '@/hooks/use-dialog-effects'
import { PASTEL_CONFIG, type Promotion } from '@/types/promo'
import { cn } from '@/lib/utils'

interface SavedSheetProps {
  open: boolean
  promos: Promotion[]
  onClose: () => void
  onSelect: (promo: Promotion) => void
  onToggleSave: (id: string) => void
  onOpenLink: (promo: Promotion) => void
}

const FALLBACK_IMAGE = '/images/promo-burger.jpg'

/**
 * Matches the right phone screen in the style reference:
 * Flat turquoise geometric header + crisp white promo list underneath.
 */
export function SavedSheet({
  open,
  promos,
  onClose,
  onSelect,
  onToggleSave,
  onOpenLink,
}: SavedSheetProps) {
  useDialogEffects(open, onClose)

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="saved-sheet-title"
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
            className="relative z-10 flex max-h-[88dvh] w-full max-w-[460px] flex-col overflow-hidden rounded-t-[30px] bg-white shadow-2xl sm:rounded-[30px]"
          >
            {/* Flat Turquoise Geometric Header */}
            <div className="relative overflow-hidden bg-primary px-6 pt-5 pb-6 text-white">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/15"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -left-8 bottom-0 size-24 rounded-full bg-white/10"
              />

              <div className="relative z-10 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="กลับหน้าแรก"
                  className="inline-flex size-9 items-center justify-center rounded-full bg-white text-ink cursor-pointer"
                >
                  <ArrowLeft className="size-4" />
                </button>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold">
                  เก็บในเครื่องนี้
                </span>
              </div>

              <div className="relative z-10 mt-5 flex flex-col gap-1">
                <span className="text-xs text-white/85">รายการที่คุณเก็บไว้</span>
                <h2
                  id="saved-sheet-title"
                  className="text-2xl font-extrabold tracking-tight"
                >
                  บันทึกไว้ {promos.length} โปร
                </h2>
              </div>

              <div className="relative z-10 mt-4 flex gap-2">
                {[0, 1, 2, 3].map((step) => (
                  <span
                    key={step}
                    className={cn(
                      'h-1.5 flex-1 rounded-full',
                      step < Math.min(promos.length, 4)
                        ? 'bg-white'
                        : 'bg-white/30'
                    )}
                  />
                ))}
              </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-5">
              {promos.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
                  <div className="inline-flex size-14 items-center justify-center rounded-full bg-skywash text-primary">
                    <Bookmark className="size-6" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-bold text-ink">
                      ยังไม่มีโปรที่บันทึกไว้
                    </p>
                    <p className="text-xs text-muted-foreground max-w-[240px]">
                      กดไอคอนบุ๊กมาร์กบนการ์ดโปรที่อยากสั่งไว้ แล้วกลับมาเปิดจากตรงนี้ได้เลย
                    </p>
                  </div>
                  <Button variant="ink" size="sm" onClick={onClose}>
                    กลับไปเลือกโปร
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {promos.map((promo) => (
                    <div
                      key={promo.id}
                      className="flex items-center gap-3 rounded-2xl border border-border/80 bg-white p-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onClose()
                          onSelect(promo)
                        }}
                        className={cn(
                          'size-14 shrink-0 overflow-hidden rounded-2xl cursor-pointer',
                          PASTEL_CONFIG[promo.pastel].bg
                        )}
                      >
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
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onClose()
                          onSelect(promo)
                        }}
                        className="flex min-w-0 flex-1 flex-col text-left cursor-pointer"
                      >
                        <span className="truncate text-sm font-bold text-ink">
                          {promo.title}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {promo.platform} · {promo.discountLabel}
                        </span>
                      </button>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <a
                          href={promo.link}
                          target="_blank"
                          rel="sponsored noopener noreferrer"
                          onClick={() => onOpenLink(promo)}
                          aria-label={`เปิดลิงก์ ${promo.title}`}
                          className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-white hover:bg-teal-deep"
                        >
                          <ExternalLink className="size-4" />
                        </a>
                        <button
                          type="button"
                          onClick={() => onToggleSave(promo.id)}
                          aria-label={`ลบ ${promo.title}`}
                          className="inline-flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-destructive/15 hover:text-destructive cursor-pointer"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
