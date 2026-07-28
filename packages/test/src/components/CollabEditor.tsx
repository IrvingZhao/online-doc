import React, { useEffect, useMemo } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCaret from '@tiptap/extension-collaboration-caret'
import document from '@tiptap/extension-document'
import paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import { Markdown } from '@tiptap/markdown'

import { useHocuspocusProvider } from '@hocuspocus/provider-react'
import { MarkdownHeading } from '../extensions/MarkdownHeading'

/**
 * CollabEditor
 *
 * 关键协同配置都在这里：
 * 1. 从 HocuspocusRoom 上下文拿到 provider（由外层 HocuspocusProviderWebsocketComponent
 *    + HocuspocusRoom 注入）。provider.document 就是共享的 Y.Doc。
 * 2. 把 provider.document 喂给 Collaboration 扩展 —— 这就是"编辑器状态接入 Yjs"的
 *    唯一桥梁，之后所有 PM 事务都会自动变成 Yjs 更新。
 * 3. 把 provider 本身喂给 CollaborationCaret，用于广播光标/选区（Awareness 协议）。
 *
 * 重要：StarterKit 里的 history 必须关掉，改用 Yjs 的 UndoManager，否则会出现
 * "我撤回我的操作却把别人的操作撤回了"的经典协同 Bug。
 */
export default function CollabEditor({ userName, userColor, docName }) {
  // 从 HocuspocusRoom 拿 provider；hooks 必须在 Room 内使用
  const provider = useHocuspocusProvider()

  const editor = useEditor({
    // 关键：必须用 memo，避免每次渲染重建编辑器、断开协同
    extensions: useMemo(
      () => [
        StarterKit.configure({
          // 协同下必须禁用自带 history
          history: false,
        }),
        // Markdown,
        // Text,
        // document,
        // paragraph,
        // 自定义 markdown AST 标题组件
        // MarkdownHeading,
        // 协同：把编辑器状态挂到 Y.Doc 上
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
      ],
      [provider, userName, userColor],
    ),
    // 协同场景下 content 由 Y.Doc 决定，不要在这里硬编码初始值；
    // 若文档为空（首次创建），y-prosemirror 会自动从空 fragment 开始。
    content: null,
    editorProps: {
      attributes: {
        class: 'tiptap-editor',
        'data-doc': docName,
      },
    },
  })

  // 连接状态日志，方便调试
  useEffect(() => {
    const onSync = () => console.log(`[collab] synced: ${docName}`)
    const onStatus = ({ status }) => console.log(`[collab] status: ${status} (${docName})`)
    provider.on('synced', onSync)
    provider.on('status', onStatus)
    return () => {
      provider.off('synced', onSync)
      provider.off('status', onStatus)
    }
  }, [provider, docName])

  return (
    <div className="editor-shell">
      <div className="editor-header">
        <span className="doc-name">{docName}</span>
        <span className="user-chip" style={{ background: userColor }}>
          {userName}
        </span>
      </div>
      <EditorContent editor={editor} />
    </div>
  )
}
