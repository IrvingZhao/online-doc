import { UndoRedo, Dropcursor, Gapcursor, Focus, Selection, TrailingNode } from '@tiptap/extensions'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import type { ExtensionsMap } from './types'

export interface BaseOption extends ExtensionsMap {
  document: typeof Document
  paragraph: typeof Paragraph
  text: typeof Text
  undoRedo: typeof UndoRedo
  dropCursor: typeof Dropcursor
  gapCursor: typeof Gapcursor
  focus: typeof Focus
  selection: typeof Selection
  trailingNode: typeof TrailingNode
}

export function buildBaseExtensionMap(): ExtensionsMap {
  return {
    document: Document,
    paragraph: Paragraph,
    text: Text,
    undoRedo: UndoRedo,
    dropCursor: Dropcursor,
    gapCursor: Gapcursor,
    focus: Focus,
    selection: Selection,
    trailingNode: TrailingNode,
  }
}
