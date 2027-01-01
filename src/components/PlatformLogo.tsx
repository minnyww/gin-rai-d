import { Store } from 'lucide-react'
import type { PromoPlatform } from '@/types/promo'
import { cn } from '@/lib/utils'

const LOGO_MAP: Partial<Record<PromoPlatform, string>> = {
  GrabFood: '/logos/grab.png',
  'LINE MAN': '/logos/lineman.png',
  ShopeeFood: '/logos/shopee.png',
  Robinhood: '/logos/robinhood.png',
}

interface PlatformLogoProps {
  platform: PromoPlatform
  className?: string
}

/**
 * Renders the real brand logo image for each food delivery platform.
 */
export function PlatformLogo({ platform, className }: PlatformLogoProps) {
  const src = LOGO_MAP[platform]

  if (!src) {
    return (
      <span
        aria-hidden
        className={cn(
          'inline-flex size-4 shrink-0 items-center justify-center rounded-md bg-primary text-white',
          className
        )}
      >
        <Store className="size-2.5" />
      </span>
    )
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={cn('size-4 shrink-0 rounded-md object-contain', className)}
    />
  )
}
