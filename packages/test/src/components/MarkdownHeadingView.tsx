import React, { useState, useCallback } from 'react'
import { NodeViewWrapper } from '@tiptap/react'

/**
 * MarkdownHeadingView
 *
 * 职责：
 * 1. 把节点的 mdast attribute 解析出来，渲染成可编辑的标题 UI。
 * 2. 用户的输入通过 updateAttributes 写回节点 —— 这一步会触发 ProseMirror
 *    事务，事务被 y-prosemirror 捕获后自动变成 Yjs 更新，再经 Hocuspocus
 *    广播给所有协作者。也就是说，自定义组件的"写回"只要走对通道，协同就
 *    自动生效，无需任何额外代码。
 * 3. 提供一个"深度"切换（h1~h6），演示结构化属性的协同。
 */
export default function MarkdownHeadingView({ node, updateAttributes, selected }: any) {
  // 解析 mdast（attribute 是字符串，需 JSON 解析）
  const mdast = React.useMemo(() => {
    try {
      return JSON.parse(node.attrs.mdast)
    } catch {
      return { type: 'heading', depth: 1, children: [{ type: 'text', value: '' }] }
    }
  }, [node.attrs.mdast])

  const text = mdast.children?.[0]?.value ?? ''
  const depth = mdast.depth ?? 1

  // 本地受控输入，失焦时再 commit（避免每次按键都触发一次 PM 事务）
  const [draft, setDraft] = useState(text)
  React.useEffect(() => setDraft(text), [text])

  const commit = useCallback(() => {
    if (draft === text) return
    const nextMdast = {
      ...mdast,
      children: [{ type: 'text', value: draft }],
    }
    updateAttributes({
      mdast: JSON.stringify(nextMdast),
      plain: draft,
    })
  }, [draft, text, mdast, updateAttributes])

  const changeDepth = useCallback(
    (newDepth) => {
      const nextMdast = { ...mdast, depth: newDepth }
      updateAttributes({ mdast: JSON.stringify(nextMdast) })
    },
    [mdast, updateAttributes],
  )

  // 用对应层级的标签渲染，演示"mdast depth → 视觉"
  const Tag = `h${Math.min(6, Math.max(1, depth))}`

  console.info('markdown view ====')

  return (
    <NodeViewWrapper className={`md-heading-view${selected ? ' is-selected' : ''}`} data-type="markdown-heading">
      <div className="md-heading-bar">
        <select value={depth} onChange={(e) => changeDepth(Number(e.target.value))} contentEditable={false}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <option key={n} value={n}>
              H{n}
            </option>
          ))}
        </select>
        <span className="md-heading-tag">mdast:heading</span>
      </div>

      <Tag
        className="md-heading-text"
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => setDraft(e.currentTarget.textContent || '')}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          }
        }}
      >
        {text}
      </Tag>

      {/* 调试面板：展示当前节点的 mdast 状态，验证协同同步 */}
      <details className="md-heading-debug">
        <summary>mdast state</summary>
        <pre>{JSON.stringify(mdast, null, 2)}</pre>
      </details>
    </NodeViewWrapper>
  )
}
