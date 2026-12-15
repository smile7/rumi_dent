import { cn } from '@/lib/utils'

/** Circular, slowly turning seal: brand · city · tagline, repeated around a circle. */
export function RotatingSeal({
  text,
  className,
  pathId = 'seal-path',
}: {
  text: string
  className?: string
  /** Unique per page when the seal appears more than once. */
  pathId?: string
}) {
  return (
    <div aria-hidden="true" className={cn('grid place-items-center', className)}>
      <svg viewBox="0 0 200 200" className="animate-spin-slow col-start-1 row-start-1 size-full">
        <defs>
          <path id={pathId} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="99" className="fill-neutral-0" />
        <text className="fill-ink-900 font-body text-[15px] font-bold tracking-[0.32em] uppercase">
          <textPath href={`#${pathId}`} textLength="485">
            {text}
          </textPath>
        </text>
      </svg>
      <span className="col-start-1 row-start-1 grid size-[38%] place-items-center rounded-pill bg-accent">
        <svg viewBox="0 0 24 24" className="size-1/2 fill-none stroke-accent-fg" strokeWidth={1.6}>
          <path d="M7 3.5c-2.2 0-3.5 1.9-3.5 4.4 0 2.8 1.1 4.6 1.7 7.4.5 2.4.9 5.2 2.4 5.2 1.6 0 1.6-3.4 2.4-5.2.4-.9 1.1-.9 1.5 0 .8 1.8.8 5.2 2.4 5.2 1.5 0 1.9-2.8 2.4-5.2.6-2.8 1.7-4.6 1.7-7.4 0-2.5-1.3-4.4-3.5-4.4-1.9 0-2.8 1-5 1s-3.1-1-5-1Z" />
        </svg>
      </span>
    </div>
  )
}
