import { BarChart3, Boxes, MessageSquare, Settings, ShoppingBag, Users } from 'lucide-react'

// `key` maps to the `nav.<key>` translation string.
export const primaryNav = [
  { to: '/inbox', key: 'inbox', icon: MessageSquare, end: true },
  { to: '/orders', key: 'orders', icon: ShoppingBag },
  { to: '/catalog', key: 'stock', icon: Boxes },
  { to: '/customers', key: 'customers', icon: Users },
  { to: '/analytics', key: 'analytics', icon: BarChart3 },
  { to: '/settings', key: 'settings', icon: Settings },
]

/** @deprecated Settings lives in primaryNav — kept for AppHeader page-title lookup. */
export const settingsNav = { to: '/settings', key: 'settings', icon: Settings }
