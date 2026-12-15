import { defineRouting } from 'next-intl/routing'

import { defaultLocale, locales } from '@/config/i18n'

import { pathnames } from './pathnames'

export const routing = defineRouting({
  locales,
  defaultLocale,
  localePrefix: 'always',
  // Unprefixed paths (e.g. `/`) always use `defaultLocale`; ignore Accept-Language and NEXT_LOCALE.
  localeDetection: false,
  // hreflang alternates come from page metadata, which knows when a CMS translation is missing.
  alternateLinks: false,
  pathnames,
})
