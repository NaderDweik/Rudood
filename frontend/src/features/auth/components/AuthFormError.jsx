import { AlertTriangle } from 'lucide-react'

/** Form-level auth failure banner (network errors, unmapped API codes). */
export function AuthFormError({ message }) {
  if (!message) return null

  return (
    <p
      role="alert"
      className="flex items-start gap-2 border-2 border-clay-ink bg-clay-accent-soft px-3 py-2.5 text-sm font-bold text-clay-ink"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={2.5} aria-hidden />
      {message}
    </p>
  )
}
