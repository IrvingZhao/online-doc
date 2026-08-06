// 使用  text，document, paragraph，blockquote, bold

// 扩展
// 1. task-item 添加一个 可以增加 同步任务的配置，有一个 选择人 和 一个 时间

// 新增
// 1. mention 组件 打开的面板 需要根据 在不同的位置 有 不同的扩展（通知 和 添加任务）
// 2. comment mark

import { Editor, wrappingInputRule } from '@tiptap/core'
import { Markdown } from '@tiptap/markdown'
import { all, createLowlight } from 'lowlight'
import { initKit } from './kit'
import './style/notion/styles.css'
import 'katex/dist/katex.css'
import { CodeKit } from './component/code'
import { SkipBlockOnArrow } from './extension/SkipBlock'
import 'jsx-dom-runtime'
import 'highlight.js/styles/github.css'

export function createLowlightWithAll() {
  return createLowlight(all)
}

const editor = new Editor({
  extensions: [
    CodeKit.configure({
      lowlight: createLowlightWithAll(),
      toolbarRenderer: (props) => {
        const { getPos } = props
        const { folded, wordWrap, language } = props.node.attrs
        const toggleFoldHandle = () => {
          const pos = getPos()
          props.editor.commands.toggleCodeBlockFolded(pos)
        }
        return {
          dom: (
            <>
              <span>
                {language} - {String(wordWrap)} - {String(folded)}
              </span>
              <button onClick={toggleFoldHandle}>toggle</button>
            </>
          ) as HTMLElement,
        }
      },
    }),
    SkipBlockOnArrow.configure({
      skipTypes: ['codeBlock'],
    }),
    Markdown,
    initKit.configure({
      taskItem: {
        nested: true,
      },
      blockquote: {
        extend: {
          addInputRules() {
            let result = this.parent?.()
            if (!result) {
              result = []
            }
            result.push(
              wrappingInputRule({
                find: /^\s*》\s$/,
                type: this.type,
              }),
            )
            return result
          },
        },
      },
    }),
  ],
})

editor.mount(document.getElementById('app')!)

console.info('editor is ===== ', editor)
