import { Heading } from '@tiptap/extension-heading'
import { Blockquote } from '@tiptap/extension-blockquote'
import { HorizontalRule } from '@tiptap/extension-horizontal-rule'
import { Details, DetailsContent, DetailsSummary } from '@tiptap/extension-details'
import { Image } from '@tiptap/extension-image'
import { Mathematics } from '@tiptap/extension-mathematics'
import { type ExtensionsMap, generateKitExtension } from '../base'

export interface BlockKitOption extends ExtensionsMap {
  heading: typeof Heading
  blockquote: typeof Blockquote
  horizontalRule: typeof HorizontalRule
  image: typeof Image
  detail: typeof Details
  detailSummary: typeof DetailsSummary
  detailContent: typeof DetailsContent
  mathematics: typeof Mathematics
}

// // 基础块， 标题、引用、横向分割线、图片、summary、数学公式

export const BlockKit = generateKitExtension<BlockKitOption>('BlockKit', {
  heading: Heading,
  blockquote: Blockquote,
  horizontalRule: HorizontalRule,
  image: Image,
  detail: Details,
  detailSummary: DetailsSummary,
  detailContent: DetailsContent,
  mathematics: Mathematics,
})
