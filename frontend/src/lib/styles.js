/**
 * Shared class fragments used across the clay library.
 * We use `outline` (not ring/box-shadow) for focus so it never clobbers
 * the neumorphic box-shadows on our surfaces.
 */
export const focusRing =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay-accent'

export const focusWithin =
  'focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-clay-accent'
