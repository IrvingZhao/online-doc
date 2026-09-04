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
import { EditorState, TextSelection } from '@tiptap/pm/state'
import { Slice } from '@tiptap/pm/model'
import { CodeKit } from '@online-doc/extension-code'
import { SkipBlockOnArrow } from '@online-doc/extension-skipblock'
import { Comment } from '@online-doc/extension-comment'
import { MarkdownAppendable } from '@online-doc/extension-markdown-stream-writer'

import { initKit } from './kit'
import './style/notion/styles.css'
import 'katex/dist/katex.css'

import 'highlight.js/styles/github.css'

export function createLowlightWithAll() {
  return createLowlight(all)
}

// const ydoc = new Y.Doc()
// const provider = new HocuspocusProvider({
//   url: 'ws://127.0.0.1:3000',
//   name: 'example-document', // 文档唯一标识，多人通过相同 name 进入同一房间
//   document: ydoc,
// })
//
// provider.on('synced', () => {
//   console.info('provider synced ===== ', provider.document)
// })

const PALETTE = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']

function randomColor(seed: any) {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)]
}

const userName = `User-${Math.floor(Math.random() * 1000)}`
const userColor = randomColor(userName)

const editor = new Editor({
  extensions: [
    // Collaboration.configure({
    //   document: provider.document,
    //   // field 是 Y.Doc 里的字段名，对应共享的 XmlFragment
    //   field: 'tiptap',
    // }),
    // // 协同光标：用户名 + 颜色通过 Awareness 广播
    // CollaborationCaret.configure({
    //   provider,
    //   user: {
    //     name: userName,
    //     color: userColor,
    //   },
    // }),
    Comment.configure({
      // provider,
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
    // Markdown,
    MarkdownAppendable.configure({ markedOptions: { gfm: true } }),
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

// const contentStr = '# hello \n *123* \n- 123 \n* 123\n'
// // const contentStr = '* 123 \n* 456 \n\t* 777'
//
// const res = editor.markdown?.instance.lexer(contentStr, editor.markdown.instance.defaults)
//
// console.info(res)
//
// const contentArray = ['*44', '  * 123\n\n', '*123*', '**444**']
//
// let endPos = 1
// let prevLast
//
// for (let i = 0; i < contentArray.length; i += 1) {
//   const str = contentArray[i]
//   const data = editor.markdown?.parse(str)
//   const { tr } = editor.state
//   const node = editor.schema.nodeFromJSON(data)
//   tr.insert(endPos, node.content)
//   endPos += node.content.size
//   const sel = TextSelection.near(tr.doc.resolve(endPos))
//
//   editor.view.dispatch(tr)
//   endPos = sel.from
//   console.info(sel.from, sel.to, endPos)
//   // if (prevLast?.type === data!.content![0].type) {
//   //   const { tr } = editor.state
//   //   tr.insert(endPos, editor.schema.nodeFromJSON(data.content[0]))
//   //   editor.view.dispatch(tr)
//   //   // editor.commands.insertContent(data.content[0].content)
//   //   console.info('insert content ===== ', str, data.content[0].content)
//   // } else {
//   //   // editor.commands.insertContent(data!.content!)
//   //   const { tr } = editor.state
//   //   // editor.schema.markFromJSON
//   //   const node = editor.schema.nodeFromJSON(data)
//   //   // Slic
//   //   tr.replace(endPos, endPos, Slice.fromJSON(editor.schema, data))
//   //
//   //   console.log('node:', node)
//   //   console.log('nodeSize:', node.nodeSize) // 如果是 0，就是这里的问题
//   //   console.log('isText:', node.isText)
//   //   console.log('type:', node.type.name)
//   //   editor.view.dispatch(tr)
//   //   console.info('end pos ======', endPos, tr.mapping.map(endPos))
//   // }
//   // console.info('latext ===== ', editor.markdown?.instance.lexer(str, editor.markdown.instance.defaults))
//   // prevLast = data!.content![data!.content!.length - 1]
//   // // editor.commands.insertContent(data?.content)
//   // // TODO 内容断开 怎么写  *123   123*
//   //
//   // //   pos =
//   //
//   // // 使用 tr.insert 插入到绝对末尾，避免受光标上下文影响
//   // // const tr = editor.state.tr.insert(endPos, data.content)
//   // // editor.view.dispatch(tr)
//   // endPos = editor.state.doc.content.size
// }

// let data = editor.markdown?.parse(contentStr)
// console.info(data)
//
// editor.commands.insertContent(data.content)
//
// let dat = editor.markdown?.parse('- 444')
// editor.commands.insertContent(d1)

// editor.commands.insertContent(data)
//
// console.info(data, editor.markdown?.serialize(data?.content[2]))

// function sendComment() {
//   setTimeout(() => {
//     editor.commands.addComment('notify', { test: '123' })
//   }, 20000)
// }
//
// console.info('send =====', sendComment)
//
// console.info('editor ===== ', editor.state.doc.content.size)
//
// const a = editor.markdown?.parse('# hello')
// console.info('==== ', a?.content[0])
// editor.commands.insertContentAt(1, a?.content ?? null)
//
// console.info('====== ', editor.state.doc.content.size)
//
// editor.commands.insertContentAt(6, a?.content ?? null)
//
// console.info('====== ', editor.state.doc.content.size)

const markdownContent =
  '# markdown_syntax_complete\n' +
  '\n' +
  '# Markdown 语法完整示例\n' +
  '## 表格\n' +
  '\n' +
  '|序号|名称|描述|\n' +
  '| ----| -----| -----|\n' +
  '|1|项目A|描述A|\n' +
  '|2|项目B|描述B|\n' +
  '|3|项目C|描述C|\n' +
  '\n' +
  '\n' +
  '## 基础文本格式\n' +
  '\n' +
  '### 标题层级\n' +
  '\n' +
  '# 一级标题\n' +
  '\n' +
  '## 二级标题\n' +
  '\n' +
  '### 三级标题\n' +
  '\n' +
  '#### 四级标题\n' +
  '\n' +
  '##### 五级标题\n' +
  '\n' +
  '###### 六级标题\n' +
  '\n' +
  '### 文本强调\n' +
  '\n' +
  '*斜体文本* 或 *斜体文本*\n' +
  '**粗体文本** 或 **粗体文本**\n' +
  '***粗斜体文本*** 或 ***粗斜体文本***\n' +
  '~~删除线文本~~\n' +
  '上标：X<sup>2</sup>\n' +
  '下标：H<sub>2</sub>O\n' +
  '\n' +
  '### 段落与换行\n' +
  '\n' +
  '这是第一段文本。\n' +
  '\n' +
  '这是第二段文本，中间有一个空行。\n' +
  '\n' +
  '强制换行使用两个空格加回车\n' +
  '这是同一段的下一行。\n' +
  '\n' +
  '## 列表\n' +
  '\n' +
  '### 无序列表\n' +
  '\n' +
  '- 第一项\n' +
  '- 第二项\n' +
  '  - 子项\n' +
  '  - 另一个子项\n' +
  '- 第三项\n' +
  '\n' +
  '### 有序列表\n' +
  '\n' +
  '1. 第一项\n' +
  '2. 第二项\n' +
  '3. 第三项\n' +
  '   1. 子项\n' +
  '   2. 另一个子项\n' +
  '\n' +
  '### 任务列表\n' +
  '\n' +
  '- [X] 已完成任务\n' +
  '- [ ] 未完成任务\n' +
  '- [ ] 另一个未完成任务\n' +
  '\n' +
  '### 定义列表\n' +
  '\n' +
  '术语 1\n' +
  ': 定义 1\n' +
  '\n' +
  '术语 2\n' +
  ': 定义 2\n' +
  '\n' +
  '## 链接与图片\n' +
  '\n' +
  '### 链接\n' +
  '\n' +
  '[百度](https://www.baidu.com)\n' +
  '[[./other-file|相对链接]]\n' +
  '[锚点链接](#基础文本格式)\n' +
  '\n' +
  '### 图片\n' +
  '\n' +
  '![Logo](https://example.com/logo.png "Logo Title")\n' +
  '![本地图片](./image.jpg)\n' +
  '\n' +
  '## 代码\n' +
  '\n' +
  '### 行内代码\n' +
  '\n' +
  '使用 `console.log()` 方法输出信息。\n' +
  '\n' +
  '### 代码块\n' +
  '\n' +
  '```javascript\n' +
  'function hello() {\n' +
  '  console.log("Hello, World!");\n' +
  '}\n' +
  '```\n' +
  '\n' +
  '```\n' +
  'def hello():\n' +
  '    print("Hello, World!")\n' +
  '```\n' +
  '\n' +
  '## 表格\n' +
  '\n' +
  '|序号|名称|描述|\n' +
  '| ----| -----| -----|\n' +
  '|1|项目A|描述A|\n' +
  '|2|项目B|描述B|\n' +
  '|3|项目C|描述C|\n' +
  '\n' +
  '对齐方式：\n' +
  '\n' +
  '|左对齐|居中对齐|右对齐|\n' +
  '| :-----| :------: | -----: |\n' +
  '|内容|内容|内容|\n' +
  '\n' +
  '## 引用\n' +
  '\n' +
  '> 这是一个引用块\n' +
  '>\n' +
  '> 可以跨越多行\n' +
  '\n' +
  '> 引用中的列表：\n' +
  '>\n' +
  '> - 第一项\n' +
  '> - 第二项\n' +
  '\n' +
  // '## 分隔线\n' +
  // '\n' +
  // '---\n' +
  // '\n' +
  // '---\n' +
  // '\n' +
  // '---\n' +
  // '\n' +
  // '## 脚注\n' +
  // '\n' +
  // '这是一个带有脚注的句子[^1]。\n' +
  // '\n' +
  // '[^1]: 这是脚注内容。\n' +
  // '\n' +
  // '## Emoji\n' +
  // '\n' +
  // ':smile: :heart: :thumbsup: :sparkles:\n' +
  // '\n' +
  // '## 数学公式\n' +
  // '\n' +
  // '### 行内公式\n' +
  // '\n' +
  // '这是行内公式 $E = mc^2$ 的示例。\n' +
  // '\n' +
  // '### 块级公式\n' +
  // '\n' +
  // '$$\n' +
  // '\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}\n' +
  // '$$\n' +
  // '\n' +
  // '### 多行公式\n' +
  // '\n' +
  // '$$\n' +
  // '\\begin{aligned}\n' +
  // 'x &= y + z \\\\\n' +
  // '&= 5 + 3 \\\\\n' +
  // '&= 8\n' +
  // '\\end{aligned}\n' +
  // '$$\n' +
  // '\n' +
  // '### 矩阵\n' +
  // '\n' +
  // '$$\n' +
  // '\\begin{pmatrix}\n' +
  // 'a & b \\\\\n' +
  // 'c & d\n' +
  // '\\end{pmatrix}\n' +
  // '$$\n' +
  // '\n' +
  // '## Mermaid 图表\n' +
  // '\n' +
  // '### 流程图\n' +
  // '\n' +
  // '```mermaid\n' +
  // 'graph TD\n' +
  // '    A[开始] --> B[决策]\n' +
  // '    B -->|是| C[操作1]\n' +
  // '    B -->|否| D[操作2]\n' +
  // '    C --> E[结束]\n' +
  // '    D --> E\n' +
  // '```\n' +
  // '\n' +
  // '### 时序图\n' +
  // '\n' +
  // '```mermaid\n' +
  // 'sequenceDiagram\n' +
  // '    participant 用户\n' +
  // '    participant 系统\n' +
  // '    用户->>系统: 登录请求\n' +
  // '    系统->>用户: 登录成功\n' +
  // '```\n' +
  // '\n' +
  // '### 类图\n' +
  // '\n' +
  // '```mermaid\n' +
  // 'classDiagram\n' +
  // '    Animal <|-- Duck\n' +
  // '    Animal <|-- Fish\n' +
  // '    Animal: +int age\n' +
  // '    Animal: +String gender\n' +
  // '    Animal: +isMammal()\n' +
  // '    class Duck{\n' +
  // '      +String beakColor\n' +
  // '      +swim()\n' +
  // '      +quack()\n' +
  // '    }\n' +
  // '    class Fish{\n' +
  // '      -int sizeInFeet\n' +
  // '      -canEat()\n' +
  // '    }\n' +
  // '```\n' +
  // '\n' +
  // '### 甘特图\n' +
  // '\n' +
  // '```mermaid\n' +
  // 'gantt\n' +
  // '    title 项目进度图\n' +
  // '    dateFormat  YYYY-MM-DD\n' +
  // '    section 第一阶段\n' +
  // '    任务1 :done, des1, 2024-01-06, 2024-01-08\n' +
  // '    任务2 :active, des2, 2024-01-09, 3d\n' +
  // '    section 第二阶段\n' +
  // '    任务3 : des3, after des2, 5d\n' +
  // '```\n' +
  // '\n' +
  // '## 其他元素\n' +
  // '\n' +
  // '### Details 折叠块\n' +
  // '\n' +
  // '<div>\n' +
  // '<details>\n' +
  // '<summary>点击查看详细内容</summary>\n' +
  // '</div>\n' +
  // '\n' +
  // '这是折叠块内的内容。\n' +
  // '可以包含任何 Markdown 元素。\n' +
  // '\n' +
  // '- 列表项1\n' +
  // '- 列表项2\n' +
  // '\n' +
  // '<div>\n' +
  // '</details>\n' +
  // '</div>\n' +
  // '\n' +
  // '### 警示块 (GitHub Alerts)\n' +
  // '\n' +
  // '> [!NOTE]\n' +
  // '> 这是一个注释信息。\n' +
  // '\n' +
  // '> [!TIP]\n' +
  // '> 这是一个提示信息。\n' +
  // '\n' +
  // '> [!WARNING]\n' +
  // '> 这是一个警告信息。\n' +
  // '\n' +
  // '> [!CAUTION]\n' +
  // '> 这是一个危险警告。\n' +
  // '\n' +
  // '> [!IMPORTANT]\n' +
  // '> 这是一个重要信息。\n' +
  // '\n' +
  // '### YAML Front Matter\n' +
  // '\n' +
  // '---\n' +
  // '\n' +
  // 'title: 文档标题\n' +
  // 'author: 作者姓名\n' +
  // 'date: 2024-01-01\n' +
  // 'tags: [markdown, example]\n' +
  // '\n' +
  // '---\n' +
  ''

// const markdownContent =
//   '### 文本强调\n' +
//   '\n' +
//   '*斜体文本* 或 *斜体文本*\n' +
//   '**粗体文本** 或 **粗体文本**\n' +
//   '***粗斜体文本*** 或 ***粗斜体文本***\n' +
//   '~~删除线文本~~\n' +
//   '上标：X<sup>2</sup>\n' +
//   '下标：H<sub>2</sub>O'

let start = 0

function loopWrite(writer: any) {
  if (start >= markdownContent.length) {
    return
  }
  // eslint-disable-next-line no-bitwise
  let rangeEnd = start + ~~(Math.random() * 10 + 10)
  if (rangeEnd > markdownContent.length) {
    rangeEnd = markdownContent.length
  }
  const writeContent = markdownContent.substring(start, rangeEnd)
  start = rangeEnd
  writer.write(writeContent)
  setTimeout(
    () => {
      loopWrite(writer)
    },
    Math.random() * 40 + 200,
  )
}

function runStep() {
  editor.commands.streamWrite((writer) => {
    loopWrite(writer)
  })
}
console.info('run ===== ', runStep)
