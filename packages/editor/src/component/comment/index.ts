import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { createMappablePosition } from '@tiptap/extension-collaboration'
import { absolutePositionToRelativePosition, relativePositionToAbsolutePosition, ySyncPluginKey } from '@tiptap/y-tiptap'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import { CommentContent, CommentData, CommentOption } from './types'

export interface CommentStorage {
  commentChangeHandle: () => void
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    collabComment: {
      addComment: (commentId: string, content?: CommentContent) => ReturnType
      updateComment: (commentId: string, content: CommentContent) => ReturnType
      deleteComment: (commentId: string) => ReturnType
    }
  }
}

export const COMMENT_PLUGIN_KEY = new PluginKey('comment-decoration')

function buildDecoration({ begin, end, id }: CommentData) {
  if (begin >= end) {
    return undefined
  }
  return Decoration.inline(
    begin,
    end,
    {
      class: 'comment-mark',
      'data-comment-id': id,
    },
    { id },
  )
}

export const Comment = Extension.create<CommentOption, CommentStorage>({
  name: 'Comment',
  addCommands() {
    const { storage } = this.options
    return {
      addComment(commentId: string, content?: CommentContent) {
        return ({ tr, dispatch, state }) => {
          const { from, to } = tr.selection
          if (from === to) {
            return false
          }
          const commentData: CommentData = {
            id: commentId,
            begin: from,
            end: to,
            content,
          }
          if (dispatch) {
            storage.set(commentId, commentData, state)
          }
          return true
        }
      },
      updateComment(commentId: string, content: CommentContent) {
        return ({ tr, dispatch, state }) => {
          const oldData = storage.get(commentId, state)
          if (!oldData) {
            return false
          }

          const updatedData: CommentData = {
            ...oldData,
            content: oldData.content ? { ...oldData.content, ...content } : content,
          }

          if (dispatch) {
            storage.set(commentId, updatedData, state)
          }
          return true
        }
      },
      deleteComment(commentId: string) {
        return ({ dispatch }) => {
          if (dispatch) {
            storage.delete(commentId)
          }
          return true
        }
      },
    }
  },
  onCreate({ editor }) {
    if (!this.storage.commentChangeHandle) {
      this.storage.commentChangeHandle = () => {
        const { tr } = editor.state
        tr.setMeta('addToHistory', false)
        tr.setMeta(COMMENT_PLUGIN_KEY, true)
        editor.view.dispatch(tr)
      }
      this.options.storage.observe(this.storage.commentChangeHandle)
    }
  },
  onDestroy() {
    this.options.storage.unobserve(this.storage.commentChangeHandle)
  },
  addProseMirrorPlugins() {
    const { storage } = this.options
    return [
      new Plugin<DecorationSet>({
        key: COMMENT_PLUGIN_KEY,
        props: {
          decorations(state) {
            return this.getState(state)
          },
        },
        state: {
          init(_, state) {
            const decorations: Decoration[] = []
            storage.forEach(state, (data) => {
              const item = buildDecoration(data)
              if (item) {
                decorations.push(item)
              }
            })
            return DecorationSet.empty
          },
          apply(tr, decorationSet, oldState, newState) {
            if (!tr.docChanged && !tr.getMeta(COMMENT_PLUGIN_KEY)) {
              return decorationSet
            }
            // decoration 映射新的位置，并且 删除不存在的 decoration 的 数据
            let result = decorationSet.map(tr.mapping, tr.doc, {
              onRemove(spec) {
                // 删除的 decoration
                storage.delete(spec.id)
              },
            })

            // 所有的数据的
            const needUpdateData: CommentData[] = []
            const allDataMap = new Map<string, CommentData>()
            storage.forEach(newState, (item) => {
              // 计算数据开始和结束位置是否有变动
              const { begin, end } = item

              // 需要转换

              item.begin = tr.mapping.map(begin)
              item.end = tr.mapping.map(end)
              if (item.begin !== begin || item.end !== end) {
                needUpdateData.push(item)
              }
              allDataMap.set(item.id, item)
            })

            // 更新开始 结束 有变动的数据
            needUpdateData.forEach((data) => {
              storage.set(data.id, data, newState)
            })

            // 移除 存在的 DecorationSet 但不存在与storage中的
            const delDecoration = decorationSet.find(undefined, undefined, (spec) => {
              // 成功删除表示存在，失败删除表示不存在
              return !allDataMap.delete(spec.id)
            })
            if (delDecoration.length > 0) {
              result = decorationSet.remove(delDecoration)
            }

            // 构建 storage 存在，DecorationSet不存在的数据
            const newDecorations = Array.from(allDataMap.values())
              .map((item) => {
                return buildDecoration(item)
              })
              .filter((item) => !!item)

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

export type { CommentContent, ICommentStorage, CommentOption } from './types'
