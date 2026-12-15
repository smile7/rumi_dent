'use client'

import { useId } from 'react'

import type { Locale } from '@/config/i18n'
import { cn } from '@/lib/utils'

type LocaleFlagProps = {
  locale: Locale
  className?: string
}

/** Decorative flag for the language switcher (`aria-hidden` on the SVG). */
export function LocaleFlag({ locale, className }: LocaleFlagProps) {
  const clipId = useId()
  return (
    <span
      className={cn('inline-grid size-5 shrink-0 overflow-hidden rounded-full ring-1 ring-border', className)}
      aria-hidden="true"
    >
      {locale === 'bg' ? <BulgariaFlag /> : <UnitedKingdomFlag clipId={clipId} />}
    </span>
  )
}

function BulgariaFlag() {
  return (
    <svg viewBox="0 0 20 15" className="size-full">
      <rect width="20" height="5" y="0" fill="#fff" />
      <rect width="20" height="5" y="5" fill="#00966e" />
      <rect width="20" height="5" y="10" fill="#d62612" />
    </svg>
  )
}

function UnitedKingdomFlag({ clipId }: { clipId: string }) {
  return (
    <svg viewBox="0 0 60 30" className="size-full">
      <clipPath id={clipId}>
        <path d="M0 0v30h60V0z" />
      </clipPath>
      <g clipPath={`url(#${clipId})`}>
        <path d="M0 0v30h60V0z" fill="#012169" />
        <path d="M0 0 60 30M60 0 0 30" stroke="#fff" strokeWidth="6" />
        <path
          d="M0 0 60 30M60 0 0 30"
          stroke="#c8102e"
          strokeWidth="4"
          clipPath={`url(#${clipId})`}
        />
        <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
        <path d="M30 0v30M0 15h60" stroke="#c8102e" strokeWidth="6" />
      </g>
    </svg>
  )
}