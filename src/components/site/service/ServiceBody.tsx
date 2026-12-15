import { CheckIcon, PhoneIcon } from 'lucide-react'
import { getTranslations } from 'next-intl/server'

import { Container } from '@/components/primitives/Container'
import { Heading } from '@/components/primitives/Heading'
import { Prose } from '@/components/primitives/Prose'
import { Section } from '@/components/primitives/Section'
import { SectionCtas } from '@/components/sections/SectionCtas'
import type { SectionSiteContext } from '@/components/sections/types'
import type { Locale } from '@/config/i18n'
import { RichText, type OutlineChapter, type OutlinePiece } from '@/lib/content'
import { primaryPhone } from '@/lib/site/actions'
import { hoursRows } from '@/lib/site/footer'
import { cn } from '@/lib/utils'

const OPEN_QUOTE = '\u201C'
const twoDigits = (n: number) => String(n).padStart(2, '0')

/** Paragraph text inside cards and quotes: no prose margins. */
const flat = '[&_p]:m-0'

function Piece({ piece, lead }: { piece: OutlinePiece; lead: boolean }) {
  switch (piece.kind) {
    case 'kicker':
      return (
        <p className="font-display text-step-2 leading-snug text-pretty text-primary italic">
          {piece.text}
        </p>
      )
    case 'prose':
      return (
        <Prose
          className={cn(
            lead &&
              '[&>p:first-child]:text-step-1 [&>p:first-child]:leading-relaxed [&>p:first-child]:text-fg',
          )}
        >
          <RichText value={piece.value} headingOffset={1} />
        </Prose>
      )
    case 'list':
      return (
        <div>
          {piece.label ? <p className="eyebrow mb-5">{piece.label}</p> : null}
          <ul className="grid gap-3 sm:grid-cols-2">
            {piece.items.map((item) => (
              <li
                key={item.key}
                className="flex items-start gap-4 rounded-card border border-border/70 bg-surface p-5 text-step--1 leading-relaxed shadow-xs sm:odd:last:col-span-2"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 shrink-0 place-items-center rounded-pill bg-brand-100 text-primary"
                >
                  <CheckIcon className="size-4" strokeWidth={2.5} />
                </span>
                <div className={cn('pt-1 text-pretty', flat)}>
                  <RichText value={item.value} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )
    case 'takeaway':
      return (
        <div className="relative overflow-hidden rounded-[2rem] bg-tone-accent-bg px-7 pt-14 pb-8 text-tone-accent-fg sm:px-12 sm:ps-24 sm:pt-12">
          <span
            aria-hidden="true"
            className="absolute top-2 left-6 font-display text-[6rem] leading-none text-accent-400 sm:top-4 sm:left-8"
          >
            {OPEN_QUOTE}
          </span>
          <div
            aria-hidden="true"
            className="absolute -right-10 -bottom-12 size-40 rounded-pill border border-ink-900/10"
          />
          <div
            className={cn(
              'relative max-w-[36rem] font-display text-step-2 leading-snug text-balance italic',
              flat,
            )}
          >
            <RichText value={piece.value} />
          </div>
        </div>
      )
  }
}

function Chapter({
  chapter,
  number,
  first,
}: {
  chapter: OutlineChapter
  number: number | null
  first: boolean
}) {
  const titleId = `${chapter.id}-title`
  return (
    <section
      id={chapter.id}
      aria-labelledby={chapter.title ? titleId : undefined}
      className={cn('scroll-mt-28', !first && 'border-t border-border pt-14 md:pt-16')}
    >
      {chapter.title ? (
        <header className="mb-8 flex items-start gap-5 md:gap-8">
          {number !== null ? (
            <span
              aria-hidden="true"
              className="numeral-outline shrink-0 font-display text-[3rem] leading-[0.9] md:text-[4.5rem]"
            >
              {twoDigits(number)}
            </span>
          ) : null}
          <Heading as="h2" id={titleId} size="step-4" className="pt-1 text-balance">
            {chapter.title}
          </Heading>
        </header>
      ) : null}
      <div className="grid gap-8">
        {chapter.pieces.map((piece, index) => (
          <Piece key={index} piece={piece} lead={first && index === 0} />
        ))}
      </div>
    </section>
  )
}

type ServiceBodyProps = {
  chapters: OutlineChapter[]
  site: SectionSiteContext
  locale: Locale
}

/** The service text as numbered chapters, beside a sticky contents + booking column on desktop. */
export async function ServiceBody({ chapters, site, locale }: ServiceBodyProps) {
  const [t, tCta, tSections] = await Promise.all([
    getTranslations('Services'),
    getTranslations('BookingCta'),
    getTranslations('Sections'),
  ])
  const titled = chapters.filter((chapter) => chapter.title)
  const phone = primaryPhone(site)
  const hours = hoursRows(locale, site.openingHours).filter((row) => row.time)
  const ctas = await SectionCtas({
    ctas: [{ label: tCta('book'), action: 'booking', style: 'primary', link: null }],
    site,
    onDark: true,
  })
  // Titled chapters are numbered 01, 02, …; an untitled intro has no number.
  const numbers = chapters.map((chapter) => (chapter.title ? titled.indexOf(chapter) + 1 : null))

  return (
    <Section spacing="default">
      <Container width="wide">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <aside className="hidden lg:col-span-4 lg:block xl:col-span-3">
            <div className="sticky top-28 grid gap-6">
              {titled.length > 1 ? (
                <nav aria-labelledby="service-toc">
                  <p id="service-toc" className="eyebrow mb-4">
                    {t('tocHeading')}
                  </p>
                  <ol className="grid border-s border-border">
                    {titled.map((chapter, index) => (
                      <li key={chapter.id}>
                        <a
                          href={`#${chapter.id}`}
                          className="-ms-px flex min-h-11 items-baseline gap-3 border-s-2 border-transparent py-2 ps-4 text-step--1 leading-snug text-fg-muted transition-colors hover:border-primary hover:text-fg"
                        >
                          <span className="font-display text-primary italic tabular-nums">
                            {twoDigits(index + 1)}
                          </span>
                          {chapter.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
              <div
                data-tone="inverse"
                className="relative overflow-hidden rounded-[2rem] bg-tone-inverse-bg p-7 text-tone-inverse-fg [--color-focus:var(--color-focus-on-dark)]"
              >
                <div
                  aria-hidden="true"
                  className="absolute -top-10 -right-10 size-32 rounded-pill bg-accent-300/90"
                />
                <p className="relative font-display text-step-2 leading-tight">{t('askTitle')}</p>
                <p className="relative mt-3 text-step--1 leading-relaxed opacity-85">
                  {t('askText')}
                </p>
                {phone ? (
                  <a
                    href={phone.href}
                    className="mt-6 flex min-h-11 items-center gap-3 font-display text-step-2 tabular-nums"
                  >
                    <span
                      aria-hidden="true"
                      className="grid size-10 place-items-center rounded-pill bg-accent text-accent-fg"
                    >
                      <PhoneIcon className="size-4" />
                    </span>
                    {phone.display}
                  </a>
                ) : null}
                {hours.length > 0 ? (
                  <div className="mt-6 border-t border-current/15 pt-5 text-step--1">
                    <p className="eyebrow mb-3">{tSections('hoursLabel')}</p>
                    <dl className="grid gap-1">
                      {hours.map((row) => (
                        <div key={row.days} className="flex justify-between gap-4">
                          <dt className="font-semibold">{row.days}</dt>
                          <dd className="tabular-nums opacity-85">{row.time}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ) : null}
                <div className="mt-7">{ctas}</div>
              </div>
            </div>
          </aside>

          <div className="grid gap-14 md:gap-16 lg:col-span-8 lg:col-start-5 xl:col-span-8 xl:col-start-5">
            {chapters.map((chapter, index) => (
              <Chapter
                key={chapter.id}
                chapter={chapter}
                number={numbers[index] ?? null}
                first={index === 0}
              />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  )
}
