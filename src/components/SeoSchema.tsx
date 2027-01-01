import { useEffect } from 'react'
import type { Promotion } from '@/types/promo'

const SITE_URL = 'https://gin.rai-dee.com'

interface SeoSchemaProps {
  promotions: Promotion[]
}

export function SeoSchema({ promotions }: SeoSchemaProps) {
  useEffect(() => {
    const activePromos = promotions.filter((p) => p.active)

    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          name: 'กินไรดี',
          url: `${SITE_URL}/`,
          logo: `${SITE_URL}/images/og-cover.png`,
        },
        {
          '@type': 'WebSite',
          name: 'กินไรดี',
          url: `${SITE_URL}/`,
          inLanguage: 'th-TH',
          description:
            'รวมโปรโมชั่นสั่งอาหารเดลิเวอรี่ โค้ดส่วนลด LINE MAN, ShopeeFood และ GrabFood',
        },
        {
          '@type': 'ItemList',
          name: 'โปรโมชั่น Food Delivery ที่เปิดให้ใช้งาน',
          numberOfItems: activePromos.length,
          itemListElement: activePromos.map((promo, index) => {
            const offer: Record<string, unknown> = {
              '@type': 'Offer',
              name: promo.title,
              description: `${promo.platform} ${promo.discountLabel} ${promo.discountSummary}${promo.code ? ` โค้ด ${promo.code}` : ''} ${promo.subtitle}`.trim(),
              url: `${SITE_URL}/#${promo.id}`,
              priceCurrency: 'THB',
              seller: {
                '@type': 'Organization',
                name: promo.platform,
              },
            }
            if (promo.expiresAt) {
              offer.validThrough = promo.expiresAt
            }
            return {
              '@type': 'ListItem',
              position: index + 1,
              item: offer,
            }
          }),
        },
      ],
    }

    const scriptId = 'ginraidee-jsonld'
    let script = document.getElementById(scriptId) as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = scriptId
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(schema)
  }, [promotions])

  return null
}
