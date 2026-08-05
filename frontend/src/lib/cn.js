import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind class names safely: clsx handles conditionals,
 * tailwind-merge resolves conflicts (last wins). Every clay component
 * runs its className through this so consumers can always override.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs))
}
