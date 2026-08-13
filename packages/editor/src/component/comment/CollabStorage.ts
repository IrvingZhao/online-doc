import { EditorState } from '@tiptap/pm/state'
import { absolutePositionToRelativePosition, relativePositionToAbsolutePosition, ySyncPluginKey } from '@tiptap/y-tiptap'
import * as Y from 'yjs'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { CommentData, ICommentStorage } from './types'

interface CollabCommentData extends CommentData {
  begin: any
  end: any
}

function mapToNativeCommentData(data: CollabCommentData, state: EditorState): CommentData {
  const yState = ySyncPluginKey.getState(state)
  const begin = relativePositionToAbsolutePosition(yState.doc, yState.type, data.begin, yState.binding.mapping)
  const end = relativePositionToAbsolutePosition(yState.doc, yState.type, data.end, yState.binding.mapping)
  return {
    ...data,
    begin: begin ?? 0,
    end: end ?? 0,
  }
}

// 本地 和 云端 都存一个 数据

export class CollabStorage implements ICommentStorage {
  constructor(provider: HocuspocusProvider, commentKey: string) {
    const ydoc = provider.document
    this.#commentData = ydoc.getMap(commentKey)
    this.#commentData.observe(this.#yMapObserve.bind(this))
    provider.on('synced', () => {
      console.info('synced ====== ')
      this.#canNotify = true
      this.#notify()
    })
  }

  #canNotify = false

  #commentData: Y.Map<CollabCommentData>

  // 不同步的本地数据，主要是 point
  #localData: Map<string, CommentData> = new Map<string, CommentData>()

  #callbacks: (() => void)[] = []

  #notify() {
    // nextTicktock 或者setTimeout 后 执行
    if (!this.#canNotify) {
      return
    }
    this.#callbacks.forEach((callback) => callback())
  }

  #yMapObserve(event: Y.YMapEvent<CollabCommentData>, tr: Y.Transaction) {
    event.changes.keys.forEach((action, key) => {
      if (action.action === 'delete') {
        this.#localData.delete(key)
      } else if (action.action === 'update') {
        const oldData = this.#localData.get(key)
        if (oldData) {
          oldData.content = this.#commentData.get(key)?.content
        }
      }
      // add 的时候 不添加 local 直接忽略，获取的时候，再拉去 remove 数据，拉去的时候，进行转换
    })
    this.#notify()
    // 同步
  }

  set(id: string, data: CommentData, state: EditorState): void {
    let collabData = this.#commentData.get(id)
    if (!collabData) {
      // 获取 yjs 计算插件
      const yState = ySyncPluginKey.getState(state)
      // 获取
      const begin = absolutePositionToRelativePosition(data.begin, yState.type, yState.binding.mapping)
      const end = absolutePositionToRelativePosition(data.end, yState.type, yState.binding.mapping)

      collabData = {
        ...data,
        begin,
        end,
      }
    } else {
      collabData.content = data.content
    }

    this.#commentData.set(id, collabData)
  }

  delete(id: string) {
    this.#commentData.delete(id)
  }

  forEach(state: EditorState, callback: (data: CommentData) => void): void {
    if (!this.#canNotify) {
      return
    }
    // 循环本地 数据
    this.#commentData.forEach((comment) => {
      // 如果本地有，则直接使用，如果没有 则 根据 state 进行转换
      let localData = this.#localData.get(comment.id)
      if (!localData) {
        localData = mapToNativeCommentData(comment, state)
        this.#localData.set(comment.id, localData)
      }
      callback(localData)
    })
    this.#localData.forEach((value) => {
      // callback 的 数据 做一个 wrap
      callback(value)
    })
  }

  get(id: string, state: EditorState): CommentData | undefined {
    if (!this.#canNotify) {
      return undefined
    }
    // 获取的时候，也是获取本地数据
    // return this.#localData.get(id)
    let localData = this.#localData.get(id)
    if (!localData) {
      const remoteData = this.#commentData.get(id)
      if (!remoteData) {
        return undefined
      }
      localData = mapToNativeCommentData(remoteData, state)
      this.#localData.set(id, localData)
    }
    return localData
  }

  observe(callback: () => void): void {
    this.#callbacks.push(callback)
  }

  unobserve(callback: () => void): void {
    const delIndex = this.#callbacks.findIndex((item) => item === callback)
    this.#callbacks.splice(delIndex, 1)
  }
}
