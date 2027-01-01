import type { PromoPlatform } from '@/types/promo'
import { cn } from '@/lib/utils'

const LOGO_MAP: Record<PromoPlatform, string> = {
  GrabFood: '/logos/grab.jpg',
  'LINE MAN': '/logos/lineman.jpg',
  ShopeeFood: '/logos/shopee.jpg',
}

interface PlatformLogoProps {
  platform: PromoPlatform
  className?: string
}

/**
 * Renders the real official app icon for each food delivery platform.
 */
export function PlatformLogo({ platform, className }: PlatformLogoProps) {
  return (
    <img
      src={LOGO_MAP[platform]}
      alt=""
      aria-hidden="true"
      className={cn('size-4 shrink-0 rounded-md object-cover', className)}
    />
  )
}
