import { describe, expect, it } from 'vitest'

import { outlineRichText } from './outline'
import type { RichTextValue } from './types'

let n = 0
const block = (text: string, style = 'normal', listItem?: 'bullet') => ({
  _type: 'block',
  _key: `k${++n}`,
  style,
  markDefs: [],
  children: [{ _type: 'span', _key: `s${n}`, text, marks: [] }],
  ...(listItem ? { listItem, level: 1 } : {}),
})
const value = (...blocks: unknown[]) => blocks as unknown as RichTextValue

describe('outlineRichText', () => {
  it('splits h2 chapters into kicker, prose, labelled list and takeaway', () => {
    const outline = outlineRichText(
      value(
        block('Intro paragraph before any heading.'),
        block('First visit', 'h2'),
        block('Small steps to big trust'),
        block('The first visit matters.'),
        block('During the visit:'),
        block('We show the room.', 'normal', 'bullet'),
        block('We explain each step.', 'normal', 'bullet'),
        block('Our aim is a calm child.'),
      ),
    )
    expect(outline.chapters).toHaveLength(2)
    expect(outline.chapters[0]).toMatchObject({ id: 'chapter-1' })
    expect(outline.chapters[0]!.title).toBeUndefined()
    const [kicker, prose, list, takeaway] = outline.chapters[1]!.pieces
    expect(outline.chapters[1]!.title).toBe('First visit')
    expect(outline.chapters[1]!.id).toMatch(/^h-k/)
    expect(kicker).toEqual({ kind: 'kicker', text: 'Small steps to big trust' })
    expect(prose?.kind).toBe('prose')
    expect(list).toMatchObject({ kind: 'list', label: 'During the visit' })
    expect(list?.kind === 'list' && list.items).toHaveLength(2)
    // List items render as plain paragraphs, not one-item lists.
    const item = list?.kind === 'list' ? (list.items[0]!.value[0] as { listItem?: string }) : {}
    expect(item.listItem).toBeUndefined()
    expect(takeaway?.kind).toBe('takeaway')
  })

  it('keeps every block when nothing matches a pattern', () => {
    const blocks = [block('One.'), block('Two.')]
    const outline = outlineRichText(value(...blocks))
    expect(outline.chapters[0]!.pieces).toEqual([{ kind: 'prose', value: blocks }])
    expect(outline.readingMinutes).toBe(1)
  })

  it('returns no chapters for an empty body', () => {
    expect(outlineRichText(undefined).chapters).toEqual([])
  })
})
