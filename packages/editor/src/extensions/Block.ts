import { Heading } from '@tiptap/extension-heading'
import { Blockquote } from '@tiptap/extension-blockquote'
import { ListKit } from '@tiptap/extension-list'
import { HorizontalRule } from '@tiptap/extension-horizontal-rule'
import { HardBreak } from '@tiptap/extension-hard-break'
import { Image } from '@tiptap/extension-image'
import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details'
import { Emoji } from '@tiptap/extension-emoji'
import { Mathematics } from '@tiptap/extension-mathematics'
import { Mention } from '@tiptap/extension-mention'
import { TableKit } from '@tiptap/extension-table'
import CodeBlock from '@tiptap/extension-code-block'
import type { ExtensionsMap } from './types'

export interface BlockOptions extends ExtensionsMap {
  heading: typeof Heading
  blockquote: typeof Blockquote
  listKit: typeof ListKit
  horizontalRule: typeof HorizontalRule
  hardBreak: typeof HardBreak
  image: typeof Image
  detail: typeof Details
  detailSummary: typeof DetailsSummary
  detailContent: typeof DetailsContent
  emoji: typeof Emoji
  math: typeof Mathematics
  mention: typeof Mention
  table: typeof TableKit
  codeBlock: typeof CodeBlock
}

// TODO mention 调整位置，应该算 inline，emoji 也应该算 inline
// TODO inline 包含 mark 和 inline node

export function buildBlockExtensionsMap(): ExtensionsMap {
  return {
    heading: Heading,
    blockquote: Blockquote,
    listKit: ListKit,
    horizontalRule: HorizontalRule,
    hardBreak: HardBreak,
    image: Image,
    detail: Details,
    detailSummary: DetailsSummary,
    detailContent: DetailsContent,
    emoji: Emoji,
    math: Mathematics,
    mention: Mention,
    table: TableKit,
    codeBlock: CodeBlock,
  }
}
