import { Bold } from '@tiptap/extension-bold'
import { Italic } from '@tiptap/extension-italic'
import { Underline } from '@tiptap/extension-underline'
import { Strike } from '@tiptap/extension-strike'
import { Superscript } from '@tiptap/extension-superscript'
import { Subscript } from '@tiptap/extension-subscript'
import { Link } from '@tiptap/extension-link'
import { Highlight } from '@tiptap/extension-highlight'
import { type ExtensionsMap, generateKitExtension } from '../base'

export interface TextMarkKitOption extends ExtensionsMap {
  bold: typeof Bold
  italic: typeof Italic
  underline: typeof Underline
  strike: typeof Strike
  superscript: typeof Superscript
  subscript: typeof Subscript
  link: typeof Link
  highlight: typeof Highlight
}

export const TextMarkKit = generateKitExtension<TextMarkKitOption>('TextMarkKit', {
  bold: Bold,
  italic: Italic,
  underline: Underline,
  strike: Strike,
  superscript: Superscript,
  subscript: Subscript,
  link: Link,
  highlight: Highlight,
})
