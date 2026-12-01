import { ArrowUpRightIcon } from 'lucide-react'
import NextLink from 'next/link'
import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/primitives/Container'
import { ContentIcon } from '@/components/primitives/ContentIcon'
import { emphasize } from '@/components/primitives/Emphasis'
import { Heading } from '@/components/primitives/Heading'
import { Section } from '@/components/primitives/Section'
import { Link } from '@/i18n/navigation'
import type { ServiceSummary } from '@/lib/content'
import { cn } from '@/lib/utils'

/** The playful tints of the home page's service cards (decorative only, never under text). */
const tints = ['bg-brand-100', 'bg-accent-100', 'bg-sky-100', 'bg-blush-200'] as const

type RelatedServicesProps = { services: ServiceSummary[] }

/** "More services": arch-window cards on the soft (pale teal) band. */
export async function RelatedServices({ services }: RelatedServicesProps) {
  if (services.length === 0) return null
  const t = await getTranslations('Services')
  return (
    <Section tone="soft" labelledBy="related-services">
      <Container width="wide">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Heading as="h2" size="step-4" id="related-services">
            {emphasize(t('relatedHeading'))}
          </Heading>
          <Link
            href="/services"
            className="inline-flex min-h-11 items-center gap-2 font-semibold underline decoration-current/30 underline-offset-[6px] hover:decoration-current"
          >
            {t('allServices')}
            <ArrowUpRightIcon aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((item, index) => (
            <li key={item.id}>
              <NextLink
                href={item.href}
                className="group/card relative flex h-full min-h-11 items-start gap-5 rounded-[2rem] border border-border/60 bg-surface p-5 shadow-sm transition-[box-shadow,transform] duration-(--duration-base) ease-standard hover:-translate-y-1 hover:shadow-lg sm:p-6"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'shape-arch grid h-20 w-16 shrink-0 place-items-end justify-center pb-4 text-primary',
                    tints[index % tints.length],
                  )}
                >
                  {item.icon ? <ContentIcon name={item.icon} className="size-6" /> : null}
                </span>
                <span className="grid gap-2 pe-8">
                  <span className="font-display text-step-1 leading-snug text-balance">
                    {item.title}
                  </span>
                  {item.teaser ? (
                    <span className="line-clamp-3 text-step--1 leading-relaxed text-fg-muted">
                      {item.teaser}
                    </span>
                  ) : null}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute top-5 right-5 grid size-9 place-items-center rounded-pill bg-brand-50 text-primary transition-transform duration-(--duration-base) ease-emphasized group-hover/card:rotate-45"
                >
                  <ArrowUpRightIcon className="size-4" />
                </span>
              </NextLink>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  )
}
