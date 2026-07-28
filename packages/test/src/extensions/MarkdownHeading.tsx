import { Node, mergeAttributes, InputRule } from '@tiptap/core'
import { ReactNodeViewRenderer } from '@tiptap/react'
import { NodeSelection, TextSelection } from 'prosemirror-state'
import MarkdownHeadingView from '../components/MarkdownHeadingView'

/**
 * MarkdownHeading 自定义节点
 *
 * 设计目标：
 * - 在 Tiptap 文档流中嵌入一个"标题组件"，其源数据是一个 Markdown AST 节点
 *   （遵循 mdast / CommonMark 风格），而不是普通富文本 heading。
 * - 节点 attribute 里存的是 mdast 节点 JSON，例如：
 *     { type: 'heading', depth: 2, children: [{ type: 'text', value: 'Hello' }] }
 * - 渲染时把 mdast 节点"投影"成编辑器里的可编辑内容；
 *   协同层由 Yjs 在更底层同步整个文档，本节点只负责把自身 attribute 的变更
 *   通过 updateAttributes 走 ProseMirror 事务，从而自动进入协同通道。
 *
 * 为什么要 atom: true？
 * - 让这个节点成为一个"不可分割"的自定义块，内部编辑完全由我们自己的 React
 *   组件接管，避免和外部富文本混合导致协同冲突面扩大。
 */
export const MarkdownHeading = Node.create({
  name: 'markdownHeading',
  group: 'block',
  atom: true,
  draggable: true,

  parseMarkdown(token, helper) {
    console.info('parse markdown =====', token, helper)
  },

  renderMarkdown(node, helpers, ctx) {
    // console.info('render markdown ======', node, helpers, ctx)
    // return 'ff'
    return `###123`
  },

  // 节点上携带的 attribute；mdast 是核心
  addAttributes() {
    return {
      // mdast 节点序列化后的 JSON 字符串（避免 ProseMirror 嵌套对象限制）
      mdast: {
        default: JSON.stringify({
          type: 'heading',
          depth: 1,
          children: [{ type: 'text', value: '' }],
        }),
        parseHTML: (el) => el.getAttribute('data-mdast'),
        renderHTML: (attrs) => ({ 'data-mdast': attrs.mdast }),
      },
      // 冗余存一份纯文本，便于搜索、目录等不解析 AST 的场景
      plain: {
        default: '',
        parseHTML: (el) => el.getAttribute('data-plain') || '',
        renderHTML: (attrs) => ({ 'data-plain': attrs.plain }),
      },
    }
  },

  parseHTML() {
    return [{ tag: 'div[data-type="markdown-heading"]' }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-type': 'markdown-heading',
        class: 'md-heading',
      }),
    ]
  },

  addNodeView() {
    return ReactNodeViewRenderer(MarkdownHeadingView)
  },

  addInputRules() {
    return [
      new InputRule({
        // ^ 表示行首
        // #{1,6} 表示 1~6 个 #
        // \s 表示空格
        find: /^(#{1,6})\s$/,
        handler: ({ state, range, match }) => {
          const { tr } = state
          const [fullMatch, hashes] = match
          const depth = hashes.length

          const start = range.from
          const end = range.to

          // 找到当前段落
          const $start = state.doc.resolve(start)
          const paragraphStart = $start.start($start.depth)
          const paragraphEnd = $start.end($start.depth)

          // 获取 # 后面的文本
          const textAfter = state.doc.textBetween(end, paragraphEnd, '\n')

          const mdast = {
            type: 'heading',
            depth,
            children: [{ type: 'text', value: textAfter }],
          }

          const node = this.type.create({
            mdast: JSON.stringify(mdast),
            plain: textAfter,
          })

          // ✅ 关键：先删除原段落，再插入新节点
          tr.delete(paragraphStart, paragraphEnd)
          tr.insert(paragraphStart, node)

          // ✅ 正确：用 TextSelection 而不是 NodeSelection
          // atom node 后插入光标
          tr.setSelection(TextSelection.create(tr.doc, paragraphStart + node.nodeSize))

          return tr
        },
      }),
    ]
  },
})
