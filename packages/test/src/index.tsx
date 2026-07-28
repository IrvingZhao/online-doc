import React from 'react'
import ReactDOM from 'react-dom/client'
import { Node, NodeConfig, Editor } from '@tiptap/core'
import App from './App'

ReactDOM.createRoot(document.getElementById('app')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

console.info('Editor ======= ', Editor)
