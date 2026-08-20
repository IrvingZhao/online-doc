import { Markdown, MarkdownExtensionOptions, MarkdownExtensionStorage } from '@tiptap/markdown'
import { Extension } from '@tiptap/core'
import { StreamWriter } from './StreamWriter'

// appendMarkdown

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    appendMarkdownContent: {
      streamWrite(cb: (writer: StreamWriter) => void): ReturnType
      streamWrite(cb: (writer: StreamWriter) => void, start: number, end: number): ReturnType
    }
  }
}

export const MarkdownAppendable = Markdown.extend<MarkdownExtensionOptions, MarkdownExtensionStorage>({
  name: 'AppendMarkdownContent',
  onBeforeCreate(props) {
    this.parent?.(props)
  },
  addCommands() {
    const { manager } = this.storage
    return {
      streamWrite(cb: (writer: StreamWriter) => void, start?: number, end?: number) {
        return ({ tr, editor }) => {
          // 如果传开始了
          let range
          if (start && end) {
            // 直接用
            range = {
              start,
              end,
            }
          } else {
            const { from, to } = tr.selection
            range = { start: from, end: to }
          }
          const writer = new StreamWriter(range, editor, manager)
          cb(writer)
          return true
        }
      },
    }
  },
})
