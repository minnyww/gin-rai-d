import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input, Label, Textarea } from '@/components/ui/input'
import { useDialogEffects } from '@/hooks/use-dialog-effects'
import {
  CATEGORIES,
  PASTEL_CONFIG,
  PLATFORMS,
  PRESET_IMAGES,
  type PastelTone,
  type PromoCategory,
  type PromoFormInput,
  type PromoPlatform,
  type Promotion,
} from '@/types/promo'
import { cn, isValidHttpUrl } from '@/lib/utils'

const promoSchema = z.object({
  title: z.string().trim().min(2, 'กรอกชื่อโปรโมชั่นอย่างน้อย 2 ตัวอักษร'),
  subtitle: z.string().trim().min(2, 'กรอกคำอธิบายสั้น ๆ ของโปร'),
  discountLabel: z.string().trim().min(1, 'กรอกป้ายส่วนลด เช่น ลด 50%'),
  discountSummary: z.string().trim().min(1, 'กรอกสรุปสั้น ๆ เช่น สูงสุด 80฿'),
  link: z
    .string()
    .trim()
    .refine(isValidHttpUrl, 'ใส่ลิงก์ที่ขึ้นต้นด้วย https:// หรือ http://'),
  imageUrl: z.string().trim().min(1, 'เลือกรูปหรือใส่ URL รูปภาพ'),
})

interface AdminPromoFormSheetProps {
  open: boolean
  editing: Promotion | null
  onClose: () => void
  onSubmit: (data: PromoFormInput, editingId: string | null) => void
}

function defaultExpiry(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().slice(0, 10)
}

export function AdminPromoFormSheet({
  open,
  editing,
  onClose,
  onSubmit,
}: AdminPromoFormSheetProps) {
  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [platform, setPlatform] = useState<PromoPlatform>('GrabFood')
  const [category, setCategory] = useState<PromoCategory>('เบอร์เกอร์')
  const [discountLabel, setDiscountLabel] = useState('')
  const [discountSummary, setDiscountSummary] = useState('')
  const [code, setCode] = useState('')
  const [minSpend, setMinSpend] = useState('0')
  const [link, setLink] = useState('')
  const [imageUrl, setImageUrl] = useState(PRESET_IMAGES[0].url)
  const [pastel, setPastel] = useState<PastelTone>('cream')
  const [termsText, setTermsText] = useState('')
  const [expiresAt, setExpiresAt] = useState(defaultExpiry())
  const [featured, setFeatured] = useState(false)
  const [active, setActive] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useDialogEffects(open, onClose)

  useEffect(() => {
    if (!open) return
    setError(null)
    if (editing) {
      setTitle(editing.title)
      setSubtitle(editing.subtitle)
      setPlatform(editing.platform)
      setCategory(editing.category)
      setDiscountLabel(editing.discountLabel)
      setDiscountSummary(editing.discountSummary)
      setCode(editing.code || '')
      setMinSpend(String(editing.minSpend))
      setLink(editing.link)
      setImageUrl(editing.imageUrl)
      setPastel(editing.pastel)
      setTermsText(editing.terms.join('\n'))
      setExpiresAt(editing.expiresAt || defaultExpiry())
      setFeatured(editing.featured)
      setActive(editing.active)
    } else {
      setTitle('')
      setSubtitle('')
      setPlatform('GrabFood')
      setCategory('ข้าวและจานเดียว')
      setDiscountLabel('ลด 50%')
      setDiscountSummary('สูงสุด 80฿')
      setCode('')
      setMinSpend('0')
      setLink('https://food.grab.com/th/th/')
      setImageUrl(PRESET_IMAGES[0].url)
      setPastel('cream')
      setTermsText('กดเปิดลิงก์เพื่อตรวจสอบเงื่อนไขล่าสุดในแอปก่อนชำระเงิน')
      setExpiresAt(defaultExpiry())
      setFeatured(false)
      setActive(true)
    }
  }, [open, editing])

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const result = promoSchema.safeParse({
      title,
      subtitle,
      discountLabel,
      discountSummary,
      link,
      imageUrl,
    })

    if (!result.success) {
      setError(result.error.issues[0]?.message || 'กรอกข้อมูลให้ครบถ้วน')
      return
    }

    const parsedMin = Math.max(0, Number(minSpend) || 0)
    const terms = termsText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    onSubmit(
      {
        title: title.trim(),
        subtitle: subtitle.trim(),
        platform,
        category,
        discountLabel: discountLabel.trim(),
        discountSummary: discountSummary.trim(),
        code: code.trim() || undefined,
        minSpend: parsedMin,
        link: link.trim(),
        imageUrl: imageUrl.trim(),
        pastel,
        terms,
        expiresAt,
        featured,
        active,
      },
      editing?.id ?? null
    )
    onClose()
  }

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-form-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-ink/45 backdrop-blur-[2px]"
          />

          <motion.form
            onSubmit={handleSave}
            initial={{ opacity: 0, y: 70, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 70, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-[30px] bg-white shadow-2xl sm:rounded-[30px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border/80 px-6 py-4">
              <h2 id="admin-form-title" className="text-lg font-bold text-ink">
                {editing ? 'แก้ไขโปรโมชั่น' : 'เพิ่มโปรโมชั่นใหม่'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="ปิดฟอร์ม"
                className="inline-flex size-9 items-center justify-center rounded-full bg-muted text-ink hover:bg-muted/80 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
              {error && (
                <div className="rounded-2xl bg-destructive/10 px-4 py-2.5 text-xs font-semibold text-destructive">
                  {error}
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="promo-title">ชื่อโปรโมชั่น</Label>
                <Input
                  id="promo-title"
                  placeholder="เช่น เซ็ตเบอร์เกอร์ลด 50% มื้อเที่ยง"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="promo-subtitle">คำอธิบายสั้น ๆ</Label>
                <Textarea
                  id="promo-subtitle"
                  placeholder="บอกสั้น ๆ ว่าคุ้มยังไง เหมาะกับมื้อไหน"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="min-h-18"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="promo-platform">แอป / แพลตฟอร์ม</Label>
                  <select
                    id="promo-platform"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value as PromoPlatform)}
                    className="h-11 rounded-2xl border border-input bg-white px-3.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {PLATFORMS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="promo-category">หมวดอาหาร</Label>
                  <select
                    id="promo-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value as PromoCategory)}
                    className="h-11 rounded-2xl border border-input bg-white px-3.5 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="promo-discount">ป้ายส่วนลด (บนการ์ด)</Label>
                  <Input
                    id="promo-discount"
                    placeholder="เช่น ลด 50%"
                    value={discountLabel}
                    onChange={(e) => setDiscountLabel(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="promo-summary">สรุปความคุ้ม</Label>
                  <Input
                    id="promo-summary"
                    placeholder="เช่น สูงสุด 80฿"
                    value={discountSummary}
                    onChange={(e) => setDiscountSummary(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="promo-code">โค้ด (ถ้ามี)</Label>
                  <Input
                    id="promo-code"
                    placeholder="LUNCH50"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="promo-min">ขั้นต่ำ (บาท)</Label>
                  <Input
                    id="promo-min"
                    type="number"
                    min="0"
                    value={minSpend}
                    onChange={(e) => setMinSpend(e.target.value)}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="promo-exp">หมดเขต</Label>
                  <Input
                    id="promo-exp"
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="promo-link">ลิงก์โปรโมชั่น (กดแล้วจะเปิดหน้านี้)</Label>
                <Input
                  id="promo-link"
                  type="url"
                  placeholder="https://..."
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                />
              </div>

              {/* Pastel Tone Picker */}
              <div className="flex flex-col gap-2">
                <Label>สีพื้นหลังการ์ด</Label>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.keys(PASTEL_CONFIG) as PastelTone[]).map((tone) => {
                    const cfg = PASTEL_CONFIG[tone]
                    const selected = pastel === tone
                    return (
                      <button
                        key={tone}
                        type="button"
                        onClick={() => setPastel(tone)}
                        className={cn(
                          'flex items-center justify-center gap-1.5 rounded-2xl border-2 px-2 py-2.5 text-xs font-semibold transition-all cursor-pointer',
                          cfg.bg,
                          selected
                            ? 'border-ink text-ink'
                            : 'border-transparent text-ink/75 hover:border-ink/25'
                        )}
                      >
                        <span
                          className="size-2.5 rounded-full"
                          style={{ backgroundColor: cfg.dot }}
                        />
                        <span className="truncate">{cfg.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Preset Image Picker */}
              <div className="flex flex-col gap-2">
                <Label>เลือกรูปอาหารตัวอย่าง หรือใส่ URL ด้านล่าง</Label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PRESET_IMAGES.map((img) => {
                    const selected = imageUrl === img.url
                    return (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => {
                          setImageUrl(img.url)
                          setPastel(img.pastel)
                        }}
                        className={cn(
                          'overflow-hidden rounded-2xl border-2 aspect-square cursor-pointer transition-all',
                          PASTEL_CONFIG[img.pastel].bg,
                          selected
                            ? 'border-ink ring-2 ring-primary/30'
                            : 'border-transparent opacity-80 hover:opacity-100'
                        )}
                        title={img.label}
                      >
                        <img
                          src={img.url}
                          alt={img.label}
                          className="size-full object-cover"
                        />
                      </button>
                    )
                  })}
                </div>
                <Input
                  placeholder="หรือวาง URL รูปภาพของคุณเอง"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="promo-terms">เงื่อนไขเพิ่มเติม (บรรทัดละ 1 ข้อ)</Label>
                <Textarea
                  id="promo-terms"
                  placeholder="เช่น ใช้ได้กับร้านที่ร่วมรายการ"
                  value={termsText}
                  onChange={(e) => setTermsText(e.target.value)}
                />
              </div>

              {/* Active / Featured Switches */}
              <div className="flex flex-wrap gap-3 pt-1">
                <label className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-4 py-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={(e) => setActive(e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  เปิดแสดงบนหน้าเว็บ
                </label>

                <label className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/40 px-4 py-2 text-xs font-semibold text-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="size-4 accent-primary"
                  />
                  ปักหมุดเป็นโปรแนะนำ
                </label>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2 border-t border-border/80 bg-white px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Button type="button" variant="ghost" onClick={onClose}>
                ยกเลิก
              </Button>
              <Button type="submit" variant="ink">
                {editing ? 'บันทึกการแก้ไข' : 'ลงโปรโมชั่น'}
              </Button>
            </div>
          </motion.form>
        </div>
      )}
    </AnimatePresence>
  )
}
