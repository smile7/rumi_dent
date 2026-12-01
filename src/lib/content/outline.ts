import { headingAnchor } from './anchors'
import type { RichTextValue } from './types'

/**
 * Breaks a long rich-text body into scannable pieces for an editorial layout (service pages),
 * using only the shape editors already write: `h2` chapters, short lines, bullet lists. Nothing is
 * dropped: every block ends up in exactly one piece, so edited content still renders in full.
 */
export type OutlinePiece =
  /** Consecutive paragraphs (and any other blocks: h3, images, callouts). */
  | { kind: 'prose'; value: RichTextValue }
  /** A short line right under the chapter heading, without end punctuation: a sub-title. */
  | { kind: 'kicker'; text: string }
  /** Bullets, with the paragraph ending in ":" right before them as the label. */
  | { kind: 'list'; label?: string; items: { key: string; value: RichTextValue }[] }
  /** A short closing sentence after a list or a run of paragraphs: shown as a pull quote. */
  | { kind: 'takeaway'; value: RichTextValue }

export type OutlineChapter = {
  /** The heading's anchor (`h-<blockKey>`), or a stable fallback for the untitled intro. */
  id: string
  title?: string
  pieces: OutlinePiece[]
}

export type RichTextOutline = {
  chapters: OutlineChapter[]
  /** Rough reading time, at ~200 words a minute, at least 1. */
  readingMinutes: number
}

type Block = {
  _type?: string
  _key?: string
  style?: string
  listItem?: string
  level?: number
  children?: { text?: unknown }[]
}

const KICKER_MAX = 70
const TAKEAWAY_MAX = 200
const WORDS_PER_MINUTE = 200

const asValue = (blocks: Block[]) => blocks as unknown as RichTextValue

const textOf = (block: Block) =>
  Array.isArray(block.children)
    ? block.children.map((child) => String(child.text ?? '')).join('')
    : ''

const isText = (block: Block) => block._type === 'block'
const isParagraph = (block: Block) =>
  isText(block) && !block.listItem && (block.style ?? 'normal') === 'normal'
const isBullet = (block: Block) => isText(block) && Boolean(block.listItem)
const isChapterHeading = (block: Block) => isText(block) && block.style === 'h2'

/** A list item rendered on its own: a plain paragraph, so no lone `<ul>` per item. */
function asParagraph(block: Block): Block {
  const paragraph: Block = { ...block, style: 'normal' }
  delete paragraph.listItem
  delete paragraph.level
  return paragraph
}

function piecesOf(blocks: Block[]): OutlinePiece[] {
  const pieces: OutlinePiece[] = []
  let prose: Block[] = []
  const flush = () => {
    if (prose.length > 0) pieces.push({ kind: 'prose', value: asValue(prose) })
    prose = []
  }

  blocks.forEach((block, index) => {
    const text = textOf(block).trim()
    if (index === 0 && isParagraph(block) && text.length <= KICKER_MAX && !/[.!?:;…]$/.test(text)) {
      pieces.push({ kind: 'kicker', text })
      return
    }
    if (isBullet(block)) {
      const last = pieces.at(-1)
      if (prose.length === 0 && last?.kind === 'list') {
        last.items.push({ key: block._key ?? String(index), value: asValue([asParagraph(block)]) })
        return
      }
      // "Our aim is to:" introduces the list: it becomes the list's label.
      const lead = prose.at(-1)
      const leadText = lead ? textOf(lead).trim() : ''
      const label = lead && isParagraph(lead) && leadText.endsWith(':') ? leadText : undefined
      if (label) prose.pop()
      flush()
      pieces.push({
        kind: 'list',
        ...(label ? { label: label.replace(/:$/, '') } : {}),
        items: [{ key: block._key ?? String(index), value: asValue([asParagraph(block)]) }],
      })
      return
    }
    prose.push(block)
  })

  // The chapter's closing line, when short and set apart (after a list or 2+ paragraphs).
  const tail = prose.at(-1)
  if (
    tail &&
    isParagraph(tail) &&
    textOf(tail).trim().length <= TAKEAWAY_MAX &&
    (prose.length === 1 ? pieces.at(-1)?.kind === 'list' : prose.length >= 3)
  ) {
    prose.pop()
    flush()
    pieces.push({ kind: 'takeaway', value: asValue([tail]) })
  } else {
    flush()
  }
  return pieces
}

export function outlineRichText(value: RichTextValue | undefined): RichTextOutline {
  const blocks = (value ?? []) as unknown as Block[]
  const groups: { heading?: Block; blocks: Block[] }[] = []
  for (const block of blocks) {
    if (isChapterHeading(block)) groups.push({ heading: block, blocks: [] })
    else if (groups.length === 0) groups.push({ blocks: [block] })
    else groups.at(-1)!.blocks.push(block)
  }

  const words = blocks.map(textOf).join(' ').split(/\s+/).filter(Boolean).length
  return {
    chapters: groups.map((group, index) => ({
      id: group.heading?._key ? headingAnchor(group.heading._key) : `chapter-${index + 1}`,
      ...(group.heading ? { title: textOf(group.heading).trim() } : {}),
      pieces: piecesOf(group.blocks),
    })),
    readingMinutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
  }
}
