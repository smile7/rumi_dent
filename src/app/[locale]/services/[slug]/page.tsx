import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { hasLocale } from 'next-intl'
import { getTranslations } from 'next-intl/server'

import { SectionRenderer } from '@/components/sections/SectionRenderer'
import { PageJsonLd } from '@/components/seo/JsonLd'
import { bookingCtaBand } from '@/components/site/booking-cta'
import { Breadcrumbs } from '@/components/site/Breadcrumbs'
import { SetPageTranslations } from '@/components/site/PageTranslations'
import { RelatedServices } from '@/components/site/service/RelatedServices'
import { ServiceBody } from '@/components/site/service/ServiceBody'
import { ServiceHero } from '@/components/site/service/ServiceHero'
import {
  getPageByKey,
  getServiceBySlug,
  getServices,
  getSiteSettings,
  getStaticParams,
  outlineRichText,
} from '@/lib/content'
import { buildMetadata } from '@/lib/seo/buildMetadata'
import { routing } from '@/i18n/routing'

export const dynamicParams = false

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  if (!hasLocale(routing.locales, params.locale)) return []
  return getStaticParams('service', params.locale)
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/services/[slug]'>): Promise<Metadata> {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) return {}
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug, locale),
    getSiteSettings(locale),
  ])
  if (!service || !settings) return {}
  return buildMetadata({
    locale,
    settings,
    translations: service.translations,
    title: service.title,
    description: service.teaser,
    seo: service.seo,
    image: service.image,
  })
}

export default async function ServicePage({ params }: PageProps<'/[locale]/services/[slug]'>) {
  const { locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const [service, settings, servicesPage, tCrumbs, tCta] = await Promise.all([
    getServiceBySlug(slug, locale),
    getSiteSettings(locale),
    getPageByKey('services', locale),
    getTranslations('Breadcrumbs'),
    getTranslations('BookingCta'),
  ])
  if (!service || !settings) notFound()

  const related = service.category
    ? (await getServices(locale, { category: service.category.id }))
        .filter((item) => item.id !== service.id)
        .slice(0, 6)
    : []
  // The long text, split into numbered chapters, short sub-titles, point lists and pull quotes.
  const outline = outlineRichText(service.body)
  const hasBody = outline.chapters.length > 0

  const cta = bookingCtaBand(settings, {
    heading: tCta('heading'),
    book: tCta('book'),
    call: tCta('call'),
  })

  return (
    <>
      <SetPageTranslations translations={service.translations} fallback="/services" />
      <ServiceHero
        service={service}
        site={settings}
        readingMinutes={hasBody ? outline.readingMinutes : null}
        breadcrumbs={
          <Breadcrumbs
            label={tCrumbs('label')}
            items={[
              { label: tCrumbs('home'), href: '/' },
              { label: servicesPage?.title ?? tCrumbs('services'), href: '/services' },
              { label: service.title },
            ]}
          />
        }
      />
      {hasBody ? <ServiceBody chapters={outline.chapters} site={settings} locale={locale} /> : null}
      <RelatedServices services={related} />
      <SectionRenderer sections={[cta]} locale={locale} site={settings} />
      <PageJsonLd
        locale={locale}
        settings={settings}
        name={service.title}
        description={service.seo.description || service.teaser}
        translations={service.translations}
        parents={[{ name: servicesPage?.title ?? tCrumbs('services'), href: '/services' }]}
        service={service}
        faq={null}
      />
    </>
  )
}
