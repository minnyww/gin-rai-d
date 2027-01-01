import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr) return null
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim())
  if (match) {
    const [, y, m, d] = match
    const parsed = new Date(Number(y), Number(m) - 1, Number(d))
    return Number.isNaN(parsed.getTime()) ? null : parsed
  }
  const fallback = new Date(dateStr)
  return Number.isNaN(fallback.getTime()) ? null : fallback
}

export function formatThaiDate(dateStr: string): string {
  const date = parseLocalDate(dateStr)
  if (!date) return dateStr || 'ไม่มีวันหมดเขต'
  return new Intl.DateTimeFormat('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  }).format(date)
}

export function daysRemaining(dateStr: string): number | null {
  const end = parseLocalDate(dateStr)
  if (!end) return null
  end.setHours(23, 59, 59, 999)
  const diff = end.getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function isValidHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}
