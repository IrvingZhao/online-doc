import { Bold } from '@tiptap/extension-bold'
import { Italic } from '@tiptap/extension-italic'
import { Strike } from '@tiptap/extension-strike'
import { Subscript } from '@tiptap/extension-subscript'
import { Superscript } from '@tiptap/extension-superscript'
import { Link } from '@tiptap/extension-link'
import { Underline } from '@tiptap/extension-underline'
import { Highlight } from '@tiptap/extension-highlight'
import { TextStyleKit } from '@tiptap/extension-text-style'
import Code from '@tiptap/extension-code'
import type { ExtensionsMap } from './types'

export interface InlineOptions extends ExtensionsMap {
  bold: typeof Bold
  italic: typeof Italic
  strike: typeof Strike
  underline: typeof Underline
  subscript: typeof Subscript
  superscript: typeof Superscript
  link: typeof Link
  highlight: typeof Highlight
  textStyle: typeof TextStyleKit
  code: typeof Code
}

export function buildInlineExtensionMap(): ExtensionsMap {
  return {
    bold: Bold,
    italic: Italic,
    strike: Strike,
    underline: Underline,
    subscript: Subscript,
    superscript: Superscript,
    link: Link,
    highlight: Highlight,
    textStyle: TextStyleKit,
    code: Code,
  }
}

// TODO 代码和代码块 算 额外的内容 - code \ code-block

// TODO check ruby text
