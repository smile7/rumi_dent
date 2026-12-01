import { ClockIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { ReactNode } from 'react'

import { Mascot } from '@/components/brand/Mascot'
import { RotatingSeal } from '@/components/brand/RotatingSeal'
import { Container } from '@/components/primitives/Container'
import { ContentIcon } from '@/components/primitives/ContentIcon'
import { ContentImage } from '@/components/primitives/ContentImage'
import { emphasize } from '@/components/primitives/Emphasis'
import { Heading } from '@/components/primitives/Heading'
import { Section } from '@/components/primitives/Section'
import { SectionCtas } from '@/components/sections/SectionCtas'
import type { SectionSiteContext } from '@/components/sections/types'
import type { Service } from '@/lib/content'

type ServiceHeroProps = {
  service: Service
  site: SectionSiteContext
  breadcrumbs: ReactNode
  readingMinutes: number | null
}

/** The service page's `h1` band: copy on the left, an arch composition filling the right half. */
export async function ServiceHero({
  service,
  site,
  breadcrumbs,
  readingMinutes,
}: ServiceHeroProps) {
  const [t, tCta] = await Promise.all([getTranslations('Services'), getTranslations('BookingCta')])
  const audience = service.category?.audience
  const forChildren = audience !== 'adults'
  const sealText = [site.brandName, site.address.city, site.tagline]
    .filter(Boolean)
    .join(' · ')
    .concat(' · ')
  const ctas = await SectionCtas({
    ctas: [{ label: tCta('book'), action: 'booking', style: 'primary', link: null }],
    site,
  })

  return (
    <Section as="div" tone="soft" spacing="none" className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 -left-24 size-72 rounded-pill border border-primary/10" />
      </div>
      <Container width="wide" className="relative pt-6 pb-14 md:pt-8 md:pb-20">
        {breadcrumbs}
        <div className="mt-6 grid items-center gap-12 lg:mt-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7">
            {audience === 'children' || audience === 'adults' ? (
              <p className="eyebrow mb-6">{t(audience)}</p>
            ) : null}
            <Heading as="h1" size="step-5" className="max-w-[14ch] text-balance">
              {emphasize(service.title)}
            </Heading>
            {service.teaser ? (
              <p className="mt-6 max-w-[34rem] text-step-1 leading-relaxed text-pretty text-fg-muted">
                {service.teaser}
              </p>
            ) : null}
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5">
              {ctas}
              {readingMinutes ? (
                <span className="inline-flex items-center gap-2 text-step--1 text-fg-muted">
                  <ClockIcon aria-hidden="true" className="size-4" />
                  {t('readingTime', { minutes: readingMinutes })}
                </span>
              ) : null}
            </div>
          </div>

          <div
            aria-hidden="true"
            className="relative mx-auto w-full max-w-[17rem] sm:max-w-md lg:col-span-5"
          >
            <div className="relative aspect-[5/6]">
              <div className="absolute inset-[4%] rounded-pill border border-dashed border-primary/30 motion-safe:animate-[spin_90s_linear_infinite]" />
              <div className="absolute top-[6%] right-[4%] aspect-square w-[24%] rounded-pill bg-accent-300" />
              <div className="shape-arch absolute inset-x-[14%] top-[16%] bottom-0 overflow-hidden bg-brand-200">
                {service.image ? (
                  <ContentImage
                    image={service.image}
                    sizes="(min-width: 1024px) 28vw, 80vw"
                    preload
                    className="size-full object-cover"
                  />
                ) : (
                  <>
                    <div className="shape-arch absolute inset-x-[16%] top-[14%] bottom-0 bg-neutral-0/55" />
                    <div className="absolute inset-x-0 top-[34%] grid place-items-center">
                      <span className="grid size-28 place-items-center rounded-pill bg-neutral-0 text-primary shadow-lg sm:size-32">
                        {service.icon ? (
                          <ContentIcon name={service.icon} className="size-12 sm:size-14" />
                        ) : null}
                      </span>
                    </div>
                  </>
                )}
              </div>
              <RotatingSeal
                text={sealText}
                pathId="service-seal-path"
                className="absolute top-[20%] left-0 aspect-square w-[26%] rounded-pill shadow-xl"
              />
              <Mascot
                name={forChildren ? 'wave' : 'shield'}
                sizes="10rem"
                className="motion-safe:animate-float absolute right-[2%] bottom-[2%] w-[30%] rotate-6 drop-shadow-xl"
              />
            </div>
          </div>
        </div>
      </Container>
    </Section>
  )
}
