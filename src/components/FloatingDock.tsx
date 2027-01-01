import { motion } from 'framer-motion'
import { Bookmark } from 'lucide-react'
import type { Promotion } from '@/types/promo'

interface FloatingDockProps {
  savedPromos: Promotion[]
  onOpenSaved: () => void
}

/**
 * Matches the dark ink floating bottom pill bar in the style reference:
 * focused cleanly on the saved promos tray with overlapping food thumbnails.
 */
export function FloatingDock({ savedPromos, onOpenSaved }: FloatingDockProps) {
  const thumbs = savedPromos.slice(0, 3)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-[390px] -translate-x-1/2 pb-[env(safe-area-inset-bottom)]"
    >
      <button
        type="button"
        onClick={onOpenSaved}
        className="flex h-14 w-full items-center gap-3 rounded-full bg-ink px-2.5 pr-3 text-white shadow-[0_12px_30px_rgba(13,24,28,0.26)] transition-transform active:scale-[0.98] cursor-pointer"
      >
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-white">
          <Bookmark className="size-4" />
        </span>

        <span className="flex flex-col text-left leading-tight min-w-0">
          <span className="text-[13px] font-bold truncate">ที่บันทึกไว้</span>
          <span className="text-[10px] text-white/65 truncate">
            {savedPromos.length > 0 ? 'กดเปิดดูทั้งหมด' : 'กดบุ๊กมาร์กบนการ์ดเพื่อเก็บ'}
          </span>
        </span>

        <div className="ml-auto flex items-center shrink-0">
          {thumbs.length > 0 && (
            <div className="flex -space-x-2.5 mr-2">
              {thumbs.map((item) => (
                <img
                  key={item.id}
                  src={item.imageUrl}
                  alt=""
                  className="size-7 rounded-full border-2 border-ink object-cover bg-white"
                />
              ))}
            </div>
          )}
          <span className="inline-flex min-w-7 h-7 items-center justify-center rounded-full bg-white/15 px-2 text-xs font-bold tabular-nums">
            {savedPromos.length}
          </span>
        </div>
      </button>
    </motion.div>
  )
}
