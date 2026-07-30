import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { type ExtensionsMap, generateKitExtension } from '../base'

export interface BaseKitOption extends ExtensionsMap {
  document: typeof Document
  paragraph: typeof Paragraph
  text: typeof Text
}

export const BaseKit = generateKitExtension<BaseKitOption>('BaseKit', {
  document: Document,
  paragraph: Paragraph,
  text: Text,
})
