import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'
import { ar, enUS } from 'date-fns/locale'

export function formatMessageTime(iso, lang = 'ar') {
  const locale = lang === 'ar' ? ar : enUS
  return formatDistanceToNow(new Date(iso), { addSuffix: true, locale })
}

export function formatMessageDay(iso, lang = 'ar') {
  const date = new Date(iso)
  const locale = lang === 'ar' ? ar : enUS
  if (isToday(date)) return { kind: 'today' }
  if (isYesterday(date)) return { kind: 'yesterday' }
  return { kind: 'date', label: format(date, 'd MMM yyyy', { locale }) }
}
