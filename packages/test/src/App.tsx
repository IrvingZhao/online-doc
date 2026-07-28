import React, { useState } from 'react'
import { HocuspocusProviderWebsocketComponent, HocuspocusRoom } from '@hocuspocus/provider-react'
import CollabEditor from './components/CollabEditor'

/**
 * App 入口
 *
 * 协同架构分层（自顶向下）：
 *
 *   ┌──────────────────────────────────────────────────────────────┐
 *   │  HocuspocusProviderWebsocketComponent                        │
 *   │  → 维护一条共享 WebSocket 到 Hocuspocus 服务端               │
 *   │  → 多个 Room 复用同一条连接（multiplexing）                  │
 *   ├──────────────────────────────────────────────────────────────┤
 *   │  HocuspocusRoom (name = 文档 ID)                             │
 *   │  → 为当前文档创建 Y.Doc + Provider                          │
 *   │  → 注入到子组件的 useHocuspocusProvider() hook              │
 *   ├──────────────────────────────────────────────────────────────┤
 *   │  CollabEditor                                                │
 *   │  → useEditor + Collaboration 扩展绑定 provider.document     │
 *   │  → 自定义 MarkdownHeading 节点读写 mdast 属性              │
 *   └──────────────────────────────────────────────────────────────┘
 *
 * 测试多用户：浏览器开两个标签页，用不同 userName 即可看到光标互显。
 */
const HOCOCUSPUS_URL = 'ws://127.0.0.1:3000'

const PALETTE = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6']

function randomColor(seed: any) {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)]
}

export default function App() {
  const [docName] = useState(() => new URLSearchParams(window.location.search).get('doc') || 'demo-doc')
  const [userName, setUserName] = useState(() => `User-${Math.floor(Math.random() * 1000)}`)
  const [userColor] = useState(() => randomColor(userName))

  return (
    <div className="app">
      <header className="app-header">
        <h1>Tiptap + Hocuspocus · Markdown Heading Demo</h1>
        <div className="user-controls">
          <label>
            用户名
            <input value={userName} onChange={(e) => setUserName(e.target.value)} />
          </label>
          <span className="user-chip" style={{ background: userColor }}>
            {userName}
          </span>
        </div>
      </header>

      {/* 共享 WebSocket：整个应用共用一条连接 */}
      <HocuspocusProviderWebsocketComponent url={HOCOCUSPUS_URL}>
        {/* 每个文档一个 Room；切换文档只需换 name */}
        <HocuspocusRoom
          name={docName}
          // 可选：自托管认证时在这里传 JWT
          // token={async () => await fetchJwt()}
          onSynced={() => console.log(`[room] synced: ${docName}`)}
          onConnect={() => console.log(`[room] connected: ${docName}`)}
          onDisconnect={() => console.log(`[room] disconnected: ${docName}`)}
        >
          <CollabEditor userName={userName} userColor={userColor} docName={docName} />
        </HocuspocusRoom>
      </HocuspocusProviderWebsocketComponent>

      <footer className="app-footer">
        <p>打开两个标签页，使用不同用户名，即可看到实时协同光标与 Markdown 标题节点的同步效果。</p>
      </footer>
    </div>
  )
}
