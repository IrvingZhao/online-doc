import { HocuspocusProvider } from '@hocuspocus/provider'
import { Editor } from '@tiptap/core'
import { EditorState, PluginKey, Transaction } from '@tiptap/pm/state'
import { Node } from '@tiptap/pm/model'
import { DecorationSet } from '@tiptap/pm/view'
import * as Y from 'yjs'
import { absolutePositionToRelativePosition, relativePositionToAbsolutePosition, ySyncPluginKey } from '@tiptap/y-tiptap'
import { CommentContent, CommentData, CommentManager, CommentPosition, CommentStatus } from './types'

interface RemoteCommentData {
  id: string
  position: {
    begin: any
    end: any
  }
  content: CommentContent
}

export class CommentDataManager implements CommentManager {
  constructor(
    private editor: Editor,
    private pluginKey: PluginKey,
    provider?: HocuspocusProvider,
  ) {
    this.#localMap = new Map<string, CommentData>()
    if (provider) {
      this.#remoteMap = provider.document.getMap('Comment')
      this.#remoteMap.observe(this.#yMapObserve.bind(this))
      provider.on('synced', () => {
        this.#canNotify = true
        this.#notify()
      })
    } else {
      this.#canNotify = true
    }
  }

  #canNotify = false

  readonly #remoteMap?: Y.Map<RemoteCommentData>

  readonly #localMap: Map<string, CommentData> = new Map<string, CommentData>()

  #yMapObserve(event: Y.YMapEvent<RemoteCommentData>) {
    // 同步云端内容
    let needNotify = false
    event.changes.keys.forEach((action, key) => {
      if (action.action === 'delete') {
        this.#localMap.delete(key)
        needNotify = true
      } else if (action.action === 'update') {
        this.#syncPropToLocal(this.#remoteMap!.get(key)!, ['content'])
      } else if (action.action === 'add') {
        needNotify = true
      }
      // add 的时候 不添加 local 直接忽略，获取的时候，再拉去 remove 数据，拉去的时候，进行转换
    })
    if (needNotify) {
      this.#notify()
    }
  }

  #notify(updateId?: string) {
    if (!this.#canNotify) {
      return
    }
    const { tr } = this.editor.state
    tr.setMeta('addToHistory', false)
    // 存在id的话，检查特定id
    tr.setMeta(this.pluginKey, { updateId })
    this.editor.view.dispatch(tr)
  }

  #syncPropToLocal(data: RemoteCommentData, keys: (keyof RemoteCommentData)[]) {
    const localData = this.#localMap.get(data.id)
    if (!localData) {
      return
    }
    keys.forEach((key) => {
      Object.assign(localData[key], data[key])
    })
  }

  // 同步特定属性到云端
  #syncPropToRemote(data: CommentData, property: keyof CommentData) {
    const remoteData = this.#remoteMap?.get(data.id)
    if (!remoteData) {
      return
    }
    if (remoteData[property as keyof RemoteCommentData]) {
      Object.assign(remoteData[property as keyof RemoteCommentData], data[property])
      this.#remoteMap!.set(remoteData.id, remoteData)
    }
  }

  #syncLocalToRemote(data: CommentData, state?: EditorState) {
    // remote 不存在,或者remote中存在数据, 或 EditorState 不存在,不更新
    if (!this.#remoteMap || this.#remoteMap.has(data.id) || !state) {
      return
    }

    // 计算相对路径
    const yState = ySyncPluginKey.getState(state)
    // 获取
    const begin = absolutePositionToRelativePosition(data.position.begin, yState.type, yState.binding.mapping)
    const end = absolutePositionToRelativePosition(data.position.end, yState.type, yState.binding.mapping)

    const remoteData: RemoteCommentData = {
      id: data.id,
      content: data.content,
      position: {
        begin,
        end,
      },
    }
    this.#remoteMap.set(data.id, remoteData)
  }

  #syncRemoteToLocal(state: EditorState) {
    if (!this.#remoteMap) {
      return
    }
    const yState = ySyncPluginKey.getState(state)
    this.#remoteMap.forEach((value, key) => {
      if (this.#localMap.has(key)) {
        return
      }
      const begin = relativePositionToAbsolutePosition(yState.doc, yState.type, value.position.begin, yState.binding.mapping)
      const end = relativePositionToAbsolutePosition(yState.doc, yState.type, value.position.end, yState.binding.mapping)
      console.info('add local map ==== ', value.id, begin, end)
      this.#localMap.set(value.id, {
        id: value.id,
        position: { begin: begin ?? 0, end: end ?? 0 },
        content: value.content,
        status: {},
      })
    })
  }

  add(data: CommentData, state: EditorState): void {
    // 添加到本地,然后同步到云端
    this.#localMap.set(data.id, data)
    this.#syncLocalToRemote(data, state)
  }

  clone(state: EditorState): Map<string, CommentData> {
    // 远端存在,本地不存在的, 基于 state 转换 position 后 返回
    this.#syncRemoteToLocal(state)
    return new Map<string, CommentData>(this.#localMap.entries())
  }

  remove(id: string, delRemote: boolean = true): boolean {
    // 只删除本地
    if (this.#localMap.has(id)) {
      this.#localMap.delete(id)
      if (delRemote) {
        this.#remoteMap?.delete(id)
      }
      return true
    }
    return false
  }

  // 更新本地属性,同步,不更新Decoration
  updateContent(id: string, content: CommentContent): boolean {
    const localData = this.#localMap.get(id)
    if (!localData) {
      return false
    }
    Object.assign(localData.content, content)
    this.#syncPropToRemote(localData, 'content')
    return true
  }

  // 更新本地属性,不同步,不更新Decoration
  updatePosition(id: string, position: CommentPosition): boolean {
    const localData = this.#localMap.get(id)
    if (!localData) {
      return false
    }
    Object.assign(localData.position, position)
    return true
  }

  // 更新本地属性,不同步,更新Decoration
  updateStatus(id: string, status: CommentStatus): boolean {
    const localData = this.#localMap.get(id)
    if (!localData) {
      return false
    }
    Object.assign(localData.status, status)
    this.#notify(id)
    return true
  }

  // #computedRange(oldDoc: Node, newDoc: Node): { from: number; to: number } | undefined {
  //   const start = newDoc.content.findDiffStart(oldDoc.content)
  //   const end = newDoc.content.findDiffEnd(oldDoc.content)
  //   if (typeof start !== 'number' || !end) {
  //     return undefined
  //   }
  //   return {
  //     from: start,
  //     to: end.a,
  //   }
  // }

  // !!transaction.getMeta(ySyncPluginKey)

  // // 一个 计算 Decoration的
  // updateDecorationPosition(decorationSet: DecorationSet, tr: Transaction, state: EditorState): DecorationSet {
  //   // 1. 计算变动范围
  //   // 2. 找到变动范围的 Decoration
  //   // 3. 获取新的坐标
  //   // 3.1 如果tr是本地的，用 tr.mapping.map 获取新的位置
  //   // 3.2 如果tr是远端的，用decoration.spec.id 在 remoteMap中获取 相对位置计算出绝对位置
  //   // 4. 检查新的位置，如果 开始 = 结束，删除Decoration，如果开始 或 结束 有变动，移除Decoration，创建新的写入进去
  //
  //   // 获取变动范围
  //   // 云端的
  //   // 本地的
  //   const changeRange = this.#computedRange(tr.before, tr.doc)
  //   if (!changeRange) {
  //     return decorationSet
  //   }
  //   const needCheck = decorationSet.find(changeRange.from, changeRange.to)
  //   const yState = ySyncPluginKey.getState(state)
  //   // // 计算相对路径
  //   // 需要重建的 Decoration
  //   needCheck.filter((item) => {
  //     let newBegin = item.from
  //     let newEnd = item.to
  //     if (tr.getMeta(ySyncPluginKey) && yState && this.#remoteMap) {
  //       const remoteData = this.#remoteMap.get(item.spec.id)
  //       // // 走云端
  //       //   const begin = relativePositionToAbsolutePosition(yState.doc, yState.type, value.position.begin, yState.binding.mapping)
  //       //   const end = relativePositionToAbsolutePosition(yState.doc, yState.type, value.position.end, yState.binding.mapping)
  //     } else {
  //       newBegin = tr.mapping.map(item.from)
  //       newEnd = tr.mapping.map(item.to)
  //     }
  //     // 删除重建
  //     // 只删除
  //     // 新增的
  //     // 开始 和 结束位置不一样的
  //     // 根据tr 获取
  //     // 根据 ySyncPlugin 获取
  //   })
  //   // const yState = ySyncPluginKey.getState(state)
  //   // // 获取
  //   // const begin = absolutePositionToRelativePosition(data.position.begin, yState.type, yState.binding.mapping)
  //   // const end = absolutePositionToRelativePosition(data.position.end, yState.type, yState.binding.mapping)
  // }
}
