import { CommandProps, Extension } from '@tiptap/core'
import { TextSelection } from '@tiptap/pm/state'
import { Node as PMNode, ResolvedPos } from '@tiptap/pm/model'

interface SkipBlockOnArrowOptions {
  skipTypes: string[]
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    skipBlockOnArrow: {
      jumpToVisualPrevBlock: () => ReturnType
      jumpToVisualNextBlock: () => ReturnType
    }
  }
}

export const SkipBlockOnArrow = Extension.create<SkipBlockOnArrowOptions>({
  name: 'skipBlockOnArrow',

  addOptions() {
    return {
      skipTypes: ['codeBlock'],
    }
  },

  addCommands() {
    const findTargetSkipNode = (state: any) => {
      const { $from } = state.selection
      for (let d = $from.depth; d > 0; d -= 1) {
        const node = $from.node(d)
        if (this.options.skipTypes.includes(node.type.name)) {
          return { node, depth: d }
        }
      }
      return null
    }

    // index - 1
    const getPrevNodeStart = ($pos: ResolvedPos, depth: number, index: number): number => {
      const parent = $pos.node(depth - 1)
      let start = $pos.start(depth - 1)
      for (let i = 0; i < index; i += 1) {
        start += parent.child(i).nodeSize
      }
      return start
    }

    // index
    const getNextNodeStart = ($pos: ResolvedPos, depth: number, index: number): number => {
      const parent = $pos.node(depth - 1)
      let start = $pos.start(depth - 1)
      for (let i = 0; i <= index; i += 1) {
        start += parent.child(i).nodeSize
      }
      return start
    }

    const getNodeStart = ($pos: ResolvedPos, depth: number, index: number): number => {
      const parent = $pos.node(depth - 1)
      let start = $pos.start(depth - 1)
      for (let i = 0; i < index; i += 1) {
        start += parent.child(i).nodeSize
      }
      return start
    }

    /**
     * 关键函数：根据视觉坐标找到目标位置
     * 解决 padding 导致的列位置偏移问题
     */
    const findPositionByVisualCoords = (
      editor: any,
      targetNodePos: number,
      currentCoords: { left: number; top: number },
      targetNode: PMNode,
    ): number | null => {
      try {
        const { view } = editor

        // 获取目标节点的 DOM
        const targetDom = view.nodeDOM(targetNodePos)
        if (!targetDom || !(targetDom instanceof HTMLElement)) {
          return null
        }

        const targetRect = targetDom.getBoundingClientRect()

        // 计算目标 block 内的相对 Y 坐标（避开 padding）
        // 使用目标 block 的顶部 + 一个小偏移量（比如行高的一半）
        const lineHeight = parseInt(getComputedStyle(targetDom).lineHeight, 10) || 20
        const relativeY = targetRect.top + lineHeight / 2

        // 使用相同的 X 坐标，但在目标 block 的垂直中心查找
        const coords = {
          left: currentCoords.left,
          top: relativeY,
        }

        const posResult = view.posAtCoords(coords)
        if (!posResult) return null

        // 验证找到的位置是否在目标节点范围内
        const resolvedPos = view.state.doc.resolve(posResult.pos)
        const nodeAtPos = resolvedPos.nodeAfter

        // 确保位置在目标节点内
        if (posResult.pos >= targetNodePos && posResult.pos <= targetNodePos + targetNode.nodeSize) {
          return posResult.pos
        }

        return null
      } catch (e) {
        console.warn('findPositionByVisualCoords error:', e)
        return null
      }
    }

    const jumpToBlock = (pos: 'prev' | 'next', { editor, state, dispatch }: CommandProps): boolean => {
      const { $from } = state.selection
      const { depth } = $from

      const parent = $from.node(depth - 1)
      const index = $from.index(depth - 1)

      if (index === 0 || index === parent.childCount - 1) return false

      const offset = pos === 'prev' ? -1 : 1
      const targetNode = parent.child(index + offset)
      let targetPos = getNodeStart($from, depth, index + offset)

      // 获取当前光标的屏幕坐标
      const currentCoords = editor.view.coordsAtPos(state.selection.from)

      if (currentCoords) {
        // 尝试用视觉坐标法找到准确位置
        const visualPos = findPositionByVisualCoords(editor, targetPos, currentCoords, targetNode)
        if (visualPos !== null) {
          targetPos = visualPos
        } else {
          // 回退到字符偏移法
          const currentColumn = $from.parentOffset
          const targetOffset = Math.min(currentColumn, targetNode.content.size)
          targetPos += targetOffset
        }
      }
      if (dispatch) {
        const tr = state.tr.setSelection(TextSelection.create(state.doc, targetPos))
        dispatch(tr.scrollIntoView())
      }
      return true
    }

    return {
      jumpToVisualPrevBlock: () => (props) => {
        return jumpToBlock('prev', props)
      },

      jumpToVisualNextBlock: () => (props) => {
        return jumpToBlock('next', props)
      },
    }
  },
})
