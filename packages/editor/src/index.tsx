// 使用  text，document, paragraph，blockquote, bold

// 扩展
// 1. task-item 添加一个 可以增加 同步任务的配置，有一个 选择人 和 一个 时间

// 新增
// 1. mention 组件 打开的面板 需要根据 在不同的位置 有 不同的扩展（通知 和 添加任务）
// 2. comment mark

import { Editor } from '@tiptap/core'
import { StarterKit } from './extensions/startkit'

const editor = new Editor({
  extensions: [StarterKit],
})

editor.mount(document.getElementById('app')!)
