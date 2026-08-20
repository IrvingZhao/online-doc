//

// 基础的
// 文本 标记 done
// 文本样式 done
// 基础块， 标题、引用、横向分割线、图片、summary、数学公式 done
//
// 列表、任务列表（任务项扩展人员和时间）、添加（List Keymap）、List Keymap
//
// 代码块（扩展高亮）（补充语法扩展插件）
// mention（扩展人员选择，点击跳转等能力）
// 参照 emoji 能力 添加 自定义 emoji 字体（延后）
//
// 基础插件  UniqueId、PlaceHolder、Character Count、Table of Content，Typography， Paste Handler（付费），Invisible Characters

//   undoRedo: typeof UndoRedo
//   dropCursor: typeof Dropcursor
//   gapCursor: typeof Gapcursor
//   focus: typeof Focus
//   selection: typeof Selection
//   trailingNode: typeof TrailingNode

// ================

// Drag Handle、
// Menu，Bubble Menu，Floating Menu

// 文件能力  File Handler

// Pages，word 能力，Tracked Changes（word 审阅能力，付费）
// 历史记录能力Version 和 Snapshot compare（付费）
// 导入导出能力

// 协同能力

// ================================

// mention、emoji、Mathematics、UniqueID（锚点）
// 表格
//

// ==================================
// 文档嵌套？

// Placeholder，Character Count，

// Floating Menu：在空行上自动浮出工具栏 。
// Bubble Menu：选中文字后弹出悬浮工具栏，常用于行内格式化

import { Extension } from '@tiptap/core'
import { HardBreak } from '@tiptap/extension-hard-break'
import { TableKit } from '@tiptap/extension-table'

import { BaseKit, BaseKitOption } from './BaseKit'
import { BlockKit, BlockKitOption } from './BlockKit'
import { TextMarkKit, TextMarkKitOption } from './TextMarkKit'
import { TextStyleKit, TextStyleKitOption } from './TextStyleKit'
import { ExtensionOptions } from '../base'
import { ListKit, ListKitOption } from './ListKit'

export interface InitKitOption
  extends
    ExtensionOptions<BaseKitOption>,
    ExtensionOptions<BlockKitOption>,
    ExtensionOptions<TextMarkKitOption>,
    ExtensionOptions<TextStyleKitOption>,
    ExtensionOptions<ListKitOption> {}

export const initKit = Extension.create<InitKitOption>({
  name: 'initKit',
  addExtensions() {
    return [
      BaseKit.configure(this.options),
      BlockKit.configure(this.options),
      TextMarkKit.configure(this.options),
      TextStyleKit.configure(this.options),
      ListKit.configure(this.options),
      HardBreak,
      TableKit,
    ]
  },
})
