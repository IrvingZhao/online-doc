// 使用  text，document, paragraph，blockquote, bold

// 扩展
// 1. task-item 添加一个 可以增加 同步任务的配置，有一个 选择人 和 一个 时间

// 新增
// 1. mention 组件 打开的面板 需要根据 在不同的位置 有 不同的扩展（通知 和 添加任务）
// 2. comment1 mark

import { Editor, wrappingInputRule } from '@tiptap/core'
import { Collaboration, CollaborationMappablePosition } from '@tiptap/extension-collaboration'
import { CollaborationCaret } from '@tiptap/extension-collaboration-caret'
import { HocuspocusProvider } from '@hocuspocus/provider'
import * as Y from 'yjs'
import { Markdown } from '@tiptap/markdown'
import { all, createLowlight } from 'lowlight'
import { EditorState } from '@tiptap/pm/state'
import { initKit } from './kit'
import './style/notion/styles.css'
import 'katex/dist/katex.css'
import { CodeKit } from './component/code'
import { SkipBlockOnArrow } from './extension/SkipBlock'
import { Comment } from './component/comment'
import 'jsx-dom-runtime'
import 'highlight.js/styles/github.css'

export function createLowlightWithAll() {
  return createLowlight(all)
}

// class MapStorage implements ICommentStorage {
//   private map: Map<string, CommentData> = new Map()
//
//   private callbacks: any[] = []
//
//   private notify() {
//     setTimeout(() => {
//       this.callbacks.forEach((callback) => {
//         callback()
//       })
//     }, 10)
//   }
//
//   observe(callback: () => void): void {
//     this.callbacks.push(callback)
//   }
//
//   delete(id: string): void {
//     this.map.delete(id)
//     this.notify()
//   }
//
//   forEach(state: EditorState, callback: (data: CommentData) => void): void {
//     this.map.forEach((value) => {
//       return callback(value)
//     })
//   }
//
//   get(id: string): CommentData | undefined {
//     return this.map.get(id)
//   }
//
//   set(id: string, data: CommentData): void {
//     this.map.set(id, data)
//     this.notify()
//   }
//
//   unobserve(callback: () => void): void {
//     const delIndex = this.callbacks.findIndex((item) => item === callback)
//     this.callbacks.splice(delIndex, 1)
//   }
// }
//
// const storage = new MapStorage()

const ydoc = new Y.Doc()
const provider = new HocuspocusProvider({
  url: 'ws://127.0.0.1:3000',
  name: 'example-document', // 文档唯一标识，多人通过相同 name 进入同一房间
  document: ydoc,
})

provider.on('synced', () => {
  console.info('provider synced ===== ', provider.document)
})

const PALETTE = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']

function randomColor(seed: any) {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)]
}

const userName = `User-${Math.floor(Math.random() * 1000)}`
const userColor = randomColor(userName)

const editor = new Editor({
  extensions: [
    Collaboration.configure({
      document: provider.document,
      // field 是 Y.Doc 里的字段名，对应共享的 XmlFragment
      field: 'tiptap',
    }),
    // 协同光标：用户名 + 颜色通过 Awareness 广播
    CollaborationCaret.configure({
      provider,
      user: {
        name: userName,
        color: userColor,
      },
    }),
    Comment.configure({
      provider,
    }),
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

function sendComment() {
  setTimeout(() => {
    editor.commands.addComment('notify', { test: '123' })
  }, 20000)
}

console.info('send =====', sendComment)
