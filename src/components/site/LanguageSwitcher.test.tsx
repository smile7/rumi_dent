import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { renderWithIntl } from '@/test/intl'

import { LanguageSwitcher } from './LanguageSwitcher'
import { PageTranslationsProvider, SetPageTranslations } from './PageTranslations'

const route = vi.hoisted(() => ({
  pathname: '/bg',
  params: { locale: 'bg' } as Record<string, string>,
}))

vi.mock('next/navigation', async (importOriginal) => ({
  ...(await importOriginal<Record<string, unknown>>()),
  usePathname: () => route.pathname,
  useParams: () => route.params,
}))

beforeEach(() => {
  route.pathname = '/bg'
  route.params = { locale: 'bg' }
})

function openMenu() {
  const nav = screen.getByRole('navigation', { name: 'Език' })
  const trigger = within(nav).getByRole('button', { name: /Текущ език: Български/ })
  fireEvent.click(trigger)
}

async function items() {
  openMenu()
  await waitFor(() => {
    expect(screen.getAllByRole('menuitem')).toHaveLength(2)
  })
  return {
    bg: screen.getByRole('menuitem', { name: /Български/ }),
    en: screen.getByRole('menuitem', { name: /English/ }),
  }
}

describe('LanguageSwitcher', () => {
  it('renders one link per locale with native labels, hreflang and lang', async () => {
    renderWithIntl(<LanguageSwitcher />)
    const { bg, en } = await items()
    expect(screen.getAllByRole('menuitem')).toHaveLength(2)
    expect(bg).toHaveAttribute('hreflang', 'bg')
    expect(bg).toHaveAttribute('lang', 'bg')
    expect(en).toHaveAttribute('hreflang', 'en')
    expect(en).toHaveAttribute('lang', 'en')
  })

  it('marks only the current locale with aria-current', async () => {
    renderWithIntl(<LanguageSwitcher />)
    const { bg, en } = await items()
    expect(bg).toHaveAttribute('aria-current', 'true')
    expect(en).not.toHaveAttribute('aria-current')
  })

  it('keeps the page on static routes: /bg/uslugi switches to /en/services', async () => {
    route.pathname = '/bg/uslugi'
    renderWithIntl(<LanguageSwitcher />)
    const { bg, en } = await items()
    expect(bg).toHaveAttribute('href', '/bg/uslugi')
    expect(en).toHaveAttribute('href', '/en/services')
  })

  it('falls back to home on an unknown URL instead of throwing (404 via the catch-all)', async () => {
    route.pathname = '/bg/nqma-takava'
    route.params = { locale: 'bg', rest: 'nqma-takava' }
    renderWithIntl(<LanguageSwitcher />)
    const { bg, en } = await items()
    expect(bg).toHaveAttribute('href', '/bg')
    expect(en).toHaveAttribute('href', '/en')
  })

  it('fills dynamic params from the page translations (blog page 2 exists in both locales)', async () => {
    route.pathname = '/bg/blog/stranica/2'
    route.params = { locale: 'bg', n: '2' }
    const page2 = { pathname: '/blog/page/[n]', params: { n: '2' } } as const
    renderWithIntl(
      <PageTranslationsProvider>
        <LanguageSwitcher />
        <SetPageTranslations translations={{ bg: page2, en: page2 }} fallback="/blog" />
      </PageTranslationsProvider>,
    )
    expect((await items()).en).toHaveAttribute('href', '/en/blog/page/2')
  })

  it('links a blog list page to the other locale’s blog until its page count is known', async () => {
    route.pathname = '/blog/page/[n]'
    route.params = { locale: 'bg', n: '2' }
    renderWithIntl(
      <PageTranslationsProvider>
        <LanguageSwitcher />
      </PageTranslationsProvider>,
    )
    const { bg, en } = await items()
    expect(bg).toHaveAttribute('href', '/bg/blog/stranica/2')
    expect(en).toHaveAttribute('href', '/en/blog')
  })

  it('uses the translated slug of a CMS page', async () => {
    route.pathname = '/bg/uslugi/detska-stomatologiya'
    renderWithIntl(
      <LanguageSwitcher
        translations={{
          bg: { pathname: '/services/[slug]', params: { slug: 'detska-stomatologiya' } },
          en: { pathname: '/services/[slug]', params: { slug: 'paediatric-dentistry' } },
        }}
      />,
    )
    expect((await items()).en).toHaveAttribute('href', '/en/services/paediatric-dentistry')
    expect(screen.queryByText(/не е преведена/)).not.toBeInTheDocument()
  })

  it('links a missing translation to the fallback and says so', async () => {
    route.pathname = '/bg/blog/parva-vizita'
    renderWithIntl(
      <LanguageSwitcher
        translations={{ bg: { pathname: '/blog/[slug]', params: { slug: 'parva-vizita' } } }}
        fallback="/blog"
      />,
    )
    const { en } = await items()
    expect(en).toHaveAttribute('href', '/en/blog')
    const note = within(en).getByText(/не е преведена/)
    expect(note).toHaveAttribute('lang', 'bg')
    expect(note).toHaveClass('sr-only')
  })

  describe('in the header, with translations published by the page', () => {
    const bgService = {
      pathname: '/services/[slug]',
      params: { slug: 'profilaktichen-pregled' },
    } as const

    beforeEach(() => {
      route.pathname = '/bg/uslugi/profilaktichen-pregled'
      route.params = { locale: 'bg', slug: 'profilaktichen-pregled' }
    })

    it('links other locales to the parent page until the page reports its translations', async () => {
      renderWithIntl(
        <PageTranslationsProvider>
          <LanguageSwitcher />
        </PageTranslationsProvider>,
      )
      const { bg, en } = await items()
      expect(bg).toHaveAttribute('href', '/bg/uslugi/profilaktichen-pregled')
      expect(en).toHaveAttribute('href', '/en/services')
    })

    it('maps a service to its English slug', async () => {
      renderWithIntl(
        <PageTranslationsProvider>
          <LanguageSwitcher />
          <SetPageTranslations
            translations={{
              bg: bgService,
              en: { pathname: '/services/[slug]', params: { slug: 'check-up' } },
            }}
            fallback="/services"
          />
        </PageTranslationsProvider>,
      )
      expect((await items()).en).toHaveAttribute('href', '/en/services/check-up')
      expect(screen.queryByText(/не е преведена/)).not.toBeInTheDocument()
    })

    it('sends a BG-only service to /en/services and says so', async () => {
      renderWithIntl(
        <PageTranslationsProvider>
          <LanguageSwitcher />
          <SetPageTranslations translations={{ bg: bgService }} fallback="/services" />
        </PageTranslationsProvider>,
      )
      const { en } = await items()
      expect(en).toHaveAttribute('href', '/en/services')
      expect(within(en).getByText(/не е преведена/)).toHaveClass('sr-only')
    })
  })

  it('uses the English UI strings on English pages', async () => {
    route.pathname = '/en'
    route.params = { locale: 'en' }
    renderWithIntl(<LanguageSwitcher />, 'en')
    expect(screen.getByRole('navigation', { name: 'Language' })).toBeInTheDocument()
    const nav = screen.getByRole('navigation', { name: 'Language' })
    fireEvent.click(within(nav).getByRole('button', { name: /Current language: English/ }))
    expect(await screen.findByRole('menuitem', { name: 'English' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })
})