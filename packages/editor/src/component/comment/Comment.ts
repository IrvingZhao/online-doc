import { Extension } from '@tiptap/core'
import { Plugin, PluginKey, TextSelection } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { ySyncPluginKey } from '@tiptap/y-tiptap'
import { CommentContent, CommentStatus, CommentPosition, CommentData, CommentExtensionOption, CommentExtensionStorage, CommentManager } from './types'
import { CommentDataManager } from './CommentManager'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    comment: {
      addComment: (commentId: string, content?: CommentContent, status?: CommentStatus, position?: CommentPosition) => ReturnType
      updateComment: (commentId: string, content: CommentContent) => ReturnType
      deleteComment: (commentId: string) => ReturnType
      updateCommentStatus: (commentId: string, status: CommentStatus) => ReturnType
    }
  }
  interface Editor {
    comment: CommentManager
  }
  interface Storage {
    manager: CommentExtensionStorage
  }
  interface EditorEvents {
    // comment 的 事件
    'comment:click': { commentId?: string }
    // TODO comment change 位置 和 数据变动，包含 id 、position、content
    // TODO 位置变动事件
    'comment:move': Pick<CommentData, 'id' | 'position'>[]
    // TODO 数据变动
    'comment:change': Pick<CommentData, 'id' | 'content'>[]
  }
}

const COMMENT_PLUGIN_KEY = new PluginKey('COMMENT_PLUGIN')

export const Comment = Extension.create<CommentExtensionOption, CommentExtensionStorage>({
  name: 'Comment',
  addCommands() {
    const { storage } = this
    return {
      addComment(commentId: string, content?: CommentContent, status?: CommentStatus) {
        return ({ state, dispatch, tr }) => {
          const { from, to } = tr.selection
          if (from >= to) {
            return false
          }
          const { doc } = state
          const $from = doc.resolve(from)
          const $to = doc.resolve(to)
          const textSelection = TextSelection.between($from, $to)

          const commentData: CommentData = {
            id: commentId,
            position: { begin: textSelection.from, end: textSelection.to },
            status: status ?? {},
            content: content ?? {},
          }
          if (dispatch) {
            storage.manager.add(commentData, state)
          }
          return true
        }
      },
      updateComment(commentId: string, content: CommentContent) {
        return ({ dispatch }) => {
          // 更新数据
          if (dispatch) {
            return storage.manager.updateContent(commentId, content)
          }
          return true
        }
      },
      deleteComment(commentId: string) {
        return ({ dispatch }) => {
          if (dispatch) {
            return storage.manager.remove(commentId)
          }
          return true
        }
      },
      updateCommentStatus(commentId: string, status: CommentStatus) {
        return ({ dispatch }) => {
          if (dispatch) {
            return storage.manager.updateStatus(commentId, status)
          }
          return true
        }
      },
    }
  },
  onBeforeCreate() {
    if (this.editor.comment) {
      console.error('[comment]: There is already a `comment` property on the editor instance. This might lead to unexpected behavior.')
      return
    }
    const { provider } = this.options
    this.storage.manager = new CommentDataManager(this.editor, COMMENT_PLUGIN_KEY, provider)
    this.editor.comment = this.storage.manager
    console.info('manager is ==== ', this.storage.manager)
  },
  addProseMirrorPlugins() {
    const { classPrefix } = this.options
    const { manager } = this.storage
    const { editor } = this

    function buildDecoration(data: CommentData): Decoration {
      const prefix = classPrefix ?? 'comment'

      const statusClass = Object.entries(data.status)
        .map(([key, value]) => {
          if (typeof value === 'boolean') {
            return value ? `${prefix}-status-${key}` : ''
          }
          return value ? `${prefix}-status-${key}-${value}` : ''
        })
        .join(' ')

      return Decoration.inline(
        data.position.begin,
        data.position.end,
        {
          class: `${prefix}-mark ${statusClass}`,
          'data-comment-id': data.id,
        },
        {
          id: data.id,
          status: data.status,
        },
      )
    }

    return [
      new Plugin<DecorationSet>({
        key: COMMENT_PLUGIN_KEY,
        props: {
          handleClick(view, pos) {
            const decorationSet = this.getState(view.state)?.find(pos, pos)
            const clickDirection = decorationSet?.reduce(
              (prev, cur) => {
                if (prev && prev.from > cur.from) {
                  return prev
                }
                return cur
              },
              undefined as Decoration | undefined,
            )
            editor.emit('comment:click', { commentId: clickDirection?.spec.id })
          },
          decorations(state) {
            return this.getState(state)
          },
        },
        state: {
          init() {
            console.info('state init ===============')
            return DecorationSet.empty
          },
          apply(tr, decorationSet, _, newState) {
            if (!tr.docChanged && !tr.getMeta(COMMENT_PLUGIN_KEY)) {
              return decorationSet
            }
            let result = decorationSet.map(tr.mapping, tr.doc, {
              onRemove(spec) {
                // 需要区分，tr 是云端的，还是本地的
                manager.remove(spec.id, !tr.getMeta(ySyncPluginKey))
              },
            })

            // console.info('change range ===== ', tr.changedRange())
            // console.info(tr.doc.content.findDiffStart(tr.before.content))
            // console.info(tr.doc.content.findDiffEnd(tr.before.content))

            // 数据集
            const allDataMap = manager.clone(newState)

            // 计算需要删除的 decoration，allDataMap中，剩余的为需要新建的
            const delDecorations = result.find().filter(({ from, to, spec }) => {
              const data = allDataMap.get(spec.id)
              // Decoration 存在，data不存在，删除
              if (!data) {
                return true
              }
              // 对比位置，不同则 更新
              if (from !== data.position.begin || to !== data.position.end) {
                manager.updatePosition(spec.id, { begin: from, end: to })
              }
              // 状态有变动，更新
              const decorationStatus = spec.status
              const dataStatusMap = new Map(Object.entries(data.status))
              // 遍历 DecorationStatus 的 数据
              let hasDiff = !!Object.entries(decorationStatus).find(([key, value]) => {
                const itemStatus = dataStatusMap.get(key)
                // 不存在 或者 不相等表示需要更新
                return !dataStatusMap.delete(key) || itemStatus !== value
              })
              // decoration status 中的数据 与 data 中的 相同时，检查 data status 中是否有剩余的
              if (!hasDiff) {
                hasDiff = dataStatusMap.size === 0
              }
              if (hasDiff) {
                // 需要删除，保留allDataMap 用于重建
                return true
              }
              // 相同，不需要更新，不过滤，allDataMap中删除
              allDataMap.delete(spec.id)
              return false
            })

            // 遍历 allDataMap 中，剩余的内容，创建 Decoration
            const newDecorations = Array.from(allDataMap.values()).map((item) => {
              return buildDecoration(item)
            })

            // // 先删除，后新增
            if (delDecorations.length > 0) {
              result = result.remove(delDecorations)
            }
            if (newDecorations.length > 0) {
              result = result.add(tr.doc, newDecorations)
            }

            return result
          },
        },
      }),
    ]
  },
})
