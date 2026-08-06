// CodeBlockExtension.ts
import { CodeBlockLowlight, CodeBlockLowlightOptions } from '@tiptap/extension-code-block-lowlight'
import { NodeViewRendererProps, NodeViewRenderer, Editor, CommandProps } from '@tiptap/core'
import { createLowlightWithAll } from './highlight'

// 定义节点属性
export interface CodeBlockAttrs {
  language: string
  wordWrap: boolean
  folded: boolean
}

// 定义扩展选项
export interface CodeBlockExtendedOptions extends CodeBlockLowlightOptions {
  languages: string[]
  defaultLanguage: string
  defaultWordWrap: boolean
  /** 外部注入的 toolbar 渲染器，返回 NodeViewRenderer */
  toolbarRenderer?: NodeViewRenderer
}

// 命令类型声明
declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    codeBlockExtended: {
      setCodeBlockLanguage: (language: string, pos?: number) => ReturnType
      setCodeBlockWordWrap: (wordWrap: boolean, pos?: number) => ReturnType
      toggleCodeBlockFolded: (pos?: number) => ReturnType
      setCodeBlockFolded: (folded: boolean, pos?: number) => ReturnType
      insertCodeBlock: (attrs?: Partial<CodeBlockAttrs>) => ReturnType
    }
  }
}

// 扩展实现
export const CodeBlockExtended = CodeBlockLowlight.extend<CodeBlockExtendedOptions>({
  name: 'codeBlock',

  addOptions() {
    return {
      ...this.parent!(),
      languages: ['plaintext'],
      defaultLanguage: 'plaintext',
      defaultWordWrap: false,
      toolbarRenderer: undefined,
      lowlight: createLowlightWithAll(),
    }
  },

  addAttributes() {
    return {
      ...this.parent?.(),
      language: {
        default: this.options.defaultLanguage,
        parseHTML: (element) => element.getAttribute('data-language') || this.options.defaultLanguage,
        renderHTML: (attributes) => ({
          'data-language': attributes.language,
        }),
      },
      wordWrap: {
        default: this.options.defaultWordWrap,
        parseHTML: (element) => element.getAttribute('data-word-wrap') === 'true',
        renderHTML: (attributes) => ({
          'data-word-wrap': attributes.wordWrap.toString(),
        }),
      },
      folded: {
        default: false,
        parseHTML: (element) => element.getAttribute('data-folded') === 'true',
        renderHTML: (attributes) => ({
          'data-folded': attributes.folded.toString(),
        }),
      },
    }
  },

  addCommands() {
    const setAttribute = ({ tr, state, dispatch }: CommandProps, attr: string, value: any, pos?: number): boolean => {
      const position = pos ?? state.selection.from
      const node = tr.doc.nodeAt(position)
      if (!node || node.type !== this.type) return false

      if (dispatch) {
        tr.setNodeAttribute(position, attr, value)
      }
      return true
    }
    return {
      ...this.parent?.(),

      setCodeBlockLanguage: (language: string, pos?: number) => (props) => {
        return setAttribute(props, 'language', language, pos)
      },

      setCodeBlockWordWrap: (wordWrap: boolean, pos?: number) => (props) => {
        return setAttribute(props, 'wordWrap', wordWrap, pos)
      },

      toggleCodeBlockFolded: (pos?: number) => (props) => {
        const position = pos ?? props.state.selection.from
        const node = props.tr.doc.nodeAt(position)
        const { folded } = node?.attrs ?? {}
        return setAttribute(props, 'folded', !folded, pos)
      },

      setCodeBlockFolded: (folded: boolean, pos?: number) => (props) => {
        return setAttribute(props, 'folded', folded, pos)
      },

      insertCodeBlock:
        (attrs?: Partial<CodeBlockAttrs>) =>
        ({ commands, editor }) => {
          const defaultAttrs = {
            language: this.options.defaultLanguage,
            wordWrap: this.options.defaultWordWrap,
            folded: false,
          }

          return commands.insertContent({
            type: this.name,
            attrs: { ...defaultAttrs, ...attrs },
            content: [{ type: 'text', text: '' }],
          })
        },
    }
  },

  addKeyboardShortcuts() {
    const parentKeyUp = this.parent?.()

    const arrowKeyHandle = (editor: Editor, dir: 'up' | 'down'): boolean => {
      const { $from } = this.editor.state.selection
      // 当前光标所在的最内层 block（通常是 paragraph / heading 等）
      const blockNode = $from.node($from.depth)
      // block 类型名，例如 "paragraph"、"heading"、"blockquote"
      const blockType = blockNode.type.name
      if (blockType !== this.type.name) {
        return false
      }
      if (blockNode.attrs.folded) {
        // 调出
        if (dir === 'up') {
          return editor.commands.jumpToVisualPrevBlock()
        }
        if (dir === 'down') {
          return editor.commands.jumpToVisualNextBlock()
        }
      }

      return false
    }
    return {
      ...(parentKeyUp ?? {}),
      ArrowUp: (props) => {
        return arrowKeyHandle(props.editor, 'up')
      },
      ArrowDown: (props) => {
        return arrowKeyHandle(props.editor, 'down')
      },
    }
  },

  addNodeView() {
    const { toolbarRenderer } = this.options

    return (props: NodeViewRendererProps) => {
      const { getPos } = props
      const { folded, wordWrap, language } = props.node.attrs

      const toggleFoldHandle = () => {
        const pos = getPos()
        props.editor.commands.toggleCodeBlockFolded(pos)
      }

      const $toolbarContainer = (
        <div class={'code-block-toolbar'} data={{ language }} contentEditable={'false'}>
          <span>
            {language} - {String(wordWrap)} - {String(folded)}
          </span>
          <button onClick={toggleFoldHandle}>toggle</button>
        </div>
      ) as HTMLElement

      const $contentDOM = (
        <pre
          class={`code-block-content language-${language} ${folded ? 'code-block-content__folded' : ''}`}
          style={{ whiteSpace: wordWrap ? 'pre-wrap' : 'pre' }}
          contentEditable={'true'}
        ></pre>
      ) as HTMLElement

      const $dom = (
        <div class={'code-block-extended'} data={{ folded, wordWrap, language }}>
          {$toolbarContainer}
          {$contentDOM}
        </div>
      ) as HTMLElement

      const toolbarView = toolbarRenderer?.(props)
      if (toolbarView?.dom) {
        $toolbarContainer.appendChild(toolbarView.dom)
      }

      return {
        dom: $dom,
        contentDOM: $contentDOM,
        destroy() {
          toolbarView?.destroy?.()
          $toolbarContainer.replaceChildren()
          $contentDOM.replaceChildren()
        },
      }
    }
  },
})
