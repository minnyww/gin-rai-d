export type PromoPlatform =
  | 'GrabFood'
  | 'LINE MAN'
  | 'ShopeeFood'
  | 'Robinhood'
  | 'ร้านตรง'

export type PromoCategory =
  | 'ข้าวและจานเดียว'
  | 'เบอร์เกอร์'
  | 'พิซซ่าและเส้น'
  | 'ของทอดทานเล่น'
  | 'กาแฟและขนม'

export type PastelTone = 'cream' | 'pink' | 'blue' | 'mint'

export interface Promotion {
  id: string
  title: string
  subtitle: string
  platform: PromoPlatform
  category: PromoCategory
  discountLabel: string
  discountSummary: string
  code?: string
  minSpend: number
  link: string
  imageUrl: string
  pastel: PastelTone
  terms: string[]
  expiresAt: string
  featured: boolean
  active: boolean
}

export type PromoFormInput = Omit<Promotion, 'id'>

export const PLATFORMS: PromoPlatform[] = [
  'GrabFood',
  'LINE MAN',
  'ShopeeFood',
  'Robinhood',
  'ร้านตรง',
]

export const CATEGORIES: PromoCategory[] = [
  'ข้าวและจานเดียว',
  'เบอร์เกอร์',
  'พิซซ่าและเส้น',
  'ของทอดทานเล่น',
  'กาแฟและขนม',
]

export const PASTEL_CONFIG: Record<
  PastelTone,
  { bg: string; label: string; dot: string }
> = {
  cream: { bg: 'bg-[#FBF0DA]', label: 'ครีมเนย', dot: '#E8C589' },
  pink: { bg: 'bg-[#FCE9E7]', label: 'ชมพูพีช', dot: '#E7AFA8' },
  blue: { bg: 'bg-[#E6F0F8]', label: 'ฟ้าพาสเทล', dot: '#9CC0DC' },
  mint: { bg: 'bg-[#E2F4EA]', label: 'มิ้นต์อ่อน', dot: '#8BC9A8' },
}

export const PRESET_IMAGES: Array<{
  url: string
  label: string
  pastel: PastelTone
}> = [
  { url: '/images/promo-burger.jpg', label: 'เบอร์เกอร์', pastel: 'cream' },
  { url: '/images/promo-pizza.jpg', label: 'พิซซ่า', pastel: 'pink' },
  { url: '/images/promo-chicken.jpg', label: 'ไก่ทอด/ทานเล่น', pastel: 'blue' },
  {
    url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=640&q=80',
    label: 'มัทฉะ/ขนม',
    pastel: 'mint',
  },
  {
    url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=640&q=80',
    label: 'ข้าว/ปิ้งย่าง',
    pastel: 'cream',
  },
  {
    url: 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=640&q=80',
    label: 'ราเมน/ก๋วยเตี๋ยว',
    pastel: 'pink',
  },
]
