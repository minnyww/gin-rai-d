import { Bookmark, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import { PlatformLogo } from '@/components/PlatformLogo'
import { PASTEL_CONFIG, type Promotion } from '@/types/promo'
import { cn, daysRemaining } from '@/lib/utils'

interface PromoCardProps {
  promo: Promotion
  isSaved: boolean
  priority?: boolean
  onSelect: (promo: Promotion) => void
  onToggleSave: (id: string) => void
}

const FALLBACK_IMAGE = '/images/promo-burger.jpg'

export function PromoCard({
  promo,
  isSaved,
  priority = false,
  onSelect,
  onToggleSave,
}: PromoCardProps) {
  const pastel = PASTEL_CONFIG[promo.pastel]
  const daysLeft = daysRemaining(promo.expiresAt)

  return (
    <article id={promo.id} className="group flex flex-col gap-2 scroll-mt-6">
      <div
        className={cn(
          'relative flex flex-col rounded-[26px] p-2.5 sm:p-3 transition-transform duration-200 group-hover:-translate-y-0.5',
          pastel.bg
        )}
      >
        <div className="relative z-20 flex items-center justify-between gap-2 mb-1">
          <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-ink">
            {promo.discountLabel}
          </span>

          <button
            type="button"
            aria-label={isSaved ? 'เอาออกจากที่บันทึก' : 'บันทึกโปรนี้'}
            onClick={() => onToggleSave(promo.id)}
            className={cn(
              'inline-flex size-8 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              isSaved
                ? 'bg-ink text-white'
                : 'bg-white text-ink/70 hover:text-ink'
            )}
          >
            <Bookmark
              className="size-4"
              fill={isSaved ? 'currentColor' : 'none'}
            />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelect(promo)}
          aria-label={`ดูรายละเอียด ${promo.title}`}
          className="relative z-10 mx-auto my-1 flex aspect-square w-full max-w-[180px] items-center justify-center overflow-hidden rounded-[20px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <img
            src={promo.imageUrl}
            alt={promo.title}
            width={180}
            height={180}
            loading={priority ? 'eager' : 'lazy'}
            fetchPriority={priority ? 'high' : 'auto'}
            onError={(e) => {
              const target = e.currentTarget
              if (!target.src.endsWith(FALLBACK_IMAGE)) {
                target.src = FALLBACK_IMAGE
              }
            }}
            className="size-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </button>

        {/* Bottom White Pill with real sponsored <a> link */}
        <div className="relative z-20 mt-1 flex items-center justify-between gap-1.5 rounded-full bg-white p-1 pl-2 shadow-[0_4px_14px_rgba(13,24,28,0.06)]">
          <div className="flex min-w-0 items-center gap-1.5">
            <PlatformLogo platform={promo.platform} className="size-4.5 rounded-full" />
            <span className="truncate text-[11px] font-semibold text-ink/90">
              {promo.platform}
            </span>
          </div>

          <a
            href={promo.link}
            target="_blank"
            rel="sponsored noopener noreferrer"
            onClick={() => toast.success(`กำลังเปิดโปรจาก ${promo.platform}`)}
            aria-label={`เปิดลิงก์โปร ${promo.title}`}
            className="inline-flex h-7 shrink-0 items-center justify-center gap-1 rounded-full bg-ink px-2 sm:px-2.5 text-[11px] font-semibold text-white transition-colors hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="hidden sm:inline">เปิด</span>
            <ExternalLink className="size-3.5 sm:size-3" />
          </a>
        </div>
      </div>

      <div className="flex items-start justify-between gap-2 px-1">
        <button
          type="button"
          onClick={() => onSelect(promo)}
          className="text-left min-w-0 cursor-pointer focus-visible:outline-none focus-visible:underline"
        >
          <h3 className="text-[13px] sm:text-[14px] font-bold leading-snug text-ink line-clamp-2 group-hover:text-teal-deep transition-colors">
            {promo.title}
          </h3>
          <p className="mt-0.5 text-[11px] sm:text-[12px] text-muted-foreground">
            {promo.code
              ? `โค้ด ${promo.code}`
              : promo.minSpend > 0
                ? `ขั้นต่ำ ${promo.minSpend}฿`
                : promo.discountSummary || 'แตะดูรายละเอียด'}
            {daysLeft !== null && daysLeft >= 0 ? ` · เหลือ ${daysLeft} วัน` : ''}
          </p>
        </button>
        <span className="shrink-0 text-[12px] sm:text-[13px] font-extrabold text-ink tabular-nums">
          {promo.discountSummary}
        </span>
      </div>
    </article>
  )
}
