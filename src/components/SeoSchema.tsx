import { useEffect } from 'react'
import type { Promotion } from '@/types/promo'

interface SeoSchemaProps {
  promotions: Promotion[]
}

export function SeoSchema({ promotions }: SeoSchemaProps) {
  useEffect(() => {
    const activePromos = promotions.filter((p) => p.active)
    const origin =
      typeof window !== 'undefined'
        ? window.location.origin
        : 'https://gin-rai-d.web.app'

    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          name: 'กินไรดี',
          url: origin,
          inLanguage: 'th-TH',
          description:
            'รวมโปรโมชั่นสั่งอาหารเดลิเวอรี่ โค้ดส่วนลด GrabFood, LINE MAN, ShopeeFood, Robinhood และร้านตรง กดเปิดลิงก์โปรได้ทันที',
        },
        {
          '@type': 'ItemList',
          name: 'โปรโมชั่น Food Delivery ที่เปิดให้ใช้งาน',
          numberOfItems: activePromos.length,
          itemListElement: activePromos.map((promo, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'Thing',
              name: promo.title,
              description: `${promo.platform} ${promo.discountLabel} ${promo.discountSummary} - ${promo.subtitle}`,
              url: promo.link,
            },
          })),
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
