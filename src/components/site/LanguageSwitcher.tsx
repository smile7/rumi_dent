'use client'

import { ChevronDownIcon } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useLocale, useTranslations } from 'next-intl'

import { Button } from '@/components/ui/button'
import { Menu, MenuLinkItem, MenuList, MenuPopup, MenuTrigger } from '@/components/ui/menu'
import { localeMeta, locales } from '@/config/i18n'
import { Link, usePathname } from '@/i18n/navigation'
import type { Href, PageTranslations } from '@/lib/i18n/translations'
import { cn } from '@/lib/utils'

import { LocaleFlag } from './LocaleFlag'
import { usePageTranslations } from './PageTranslations'

export type LanguageSwitcherProps = {
  /** CMS pages: the published translations. Omit on static routes (every locale exists). */
  translations?: PageTranslations
  /** Where a locale without a translation goes, e.g. the services index. */
  fallback?: Href
  className?: string
}

export function LanguageSwitcher({
  translations,
  fallback = '/',
  className,
}: LanguageSwitcherProps) {
  const t = useTranslations('LanguageSwitcher')
  const currentLocale = useLocale()
  const pathname = usePathname()
  const params = useParams()
  const page = usePageTranslations()
  const pageTranslations = translations ?? page?.translations
  const pageFallback = translations ? fallback : (page?.fallback ?? fallback)
  const route = currentRoute(pathname, params)
  const cmsParent = cmsParents[pathname]
  const current = localeMeta[currentLocale]

  return (
    <nav aria-label={t('label')} className={className}>
      <Menu>
        <MenuTrigger
          render={<Button variant="outline" size="sm" className="min-h-11 gap-1.5 px-2.5 tabular-nums" />}
          aria-label={t('triggerLabel', { language: current.label })}
        >
          <LocaleFlag locale={currentLocale} />
          <span aria-hidden="true">{current.short}</span>
          <ChevronDownIcon aria-hidden="true" className="size-4 text-fg-muted" />
        </MenuTrigger>
        <MenuPopup>
          <MenuList>
            {locales.map((locale) => {
              const meta = localeMeta[locale]
              const isCurrent = locale === currentLocale
              let translated: Href | undefined
              if (pageTranslations) translated = pageTranslations[locale]
              else if (cmsParent && !isCurrent) translated = cmsParent
              else translated = route
              const missing = translated === undefined
              return (
                <MenuLinkItem
                  key={locale}
                  label={meta.label}
                  closeOnClick
                  render={
                    <Link
                      href={translated ?? pageFallback}
                      locale={locale}
                      hrefLang={meta.hreflang}
                      lang={meta.hreflang}
                      aria-current={isCurrent ? 'true' : undefined}
                    />
                  }
                  className={cn(isCurrent && 'bg-muted')}
                >
                  <LocaleFlag locale={locale} />
                  <span>{meta.label}</span>
                  {missing ? (
                    <span className="sr-only" lang={localeMeta[currentLocale].hreflang}>
                      {t('missingTranslation')}
                    </span>
                  ) : null}
                </MenuLinkItem>
              )
            })}
          </MenuList>
        </MenuPopup>
      </Menu>
    </nav>
  )
}

const cmsParents: Partial<Record<string, Href>> = {
  '/[slug]': '/',
  '/services/[slug]': '/services',
  '/blog/[slug]': '/blog',
  '/blog/page/[n]': '/blog',
  '/legal/[slug]': '/',
}

const DYNAMIC_SEGMENT = /\[([^\]]+)\]/g

/**
 * On static routes the internal pathname + current params describe the page in every locale.
 * Unknown URLs (404) can match a dynamic pattern like `/[slug]` without its param; those return
 * `undefined`, so the link goes to the fallback.
 */
function currentRoute(pathname: string, params: ReturnType<typeof useParams>): Href | undefined {
  const names = Array.from(pathname.matchAll(DYNAMIC_SEGMENT), (match) => match[1])
  if (names.some((name) => name === undefined || params[name] === undefined)) return undefined
  // @ts-expect-error -- `pathname` and `params` come from the same matched route, so they always
  // fit together; next-intl can only check that pairing for literal pathnames.
  return { pathname, params }
}