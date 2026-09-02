import { Basecoat, Graph, GraphPlugin } from '@antv/x6'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { Map as YMap, Transaction, UndoManager, YEvent } from 'yjs'
import { CollaborationPlugin } from './CollaborationPlugin'

export interface UndoRedoEvent {
  undo: undefined
  redo: undefined
  cancel: undefined
  clean: undefined
  add: undefined
  change: undefined
}
export interface UndoPluginOptions {
  stackSize?: number
  enable?: boolean
  /**
   * 不进历史记录的 cell 的属性，默认值 position，target，vertices
   * */
  ignoreProperty?: string[]
  /**
   * 分割 历史记录的 graph 的 事件，默认值为 cell:mouseup
   * */
  stopCaptureEvent?: string[]
}

export class UndoRedoPlugin extends Basecoat<UndoRedoEvent> implements GraphPlugin {
  constructor(provider: HocuspocusProvider, documentId: string, options?: UndoPluginOptions) {
    super()
    this.#options = {
      stackSize: 100,
      enable: true,
      ignoreProperty: ['position', 'target', 'vertices'],
      stopCaptureEvent: ['cell:mouseup'],
      ...(options ?? {}),
    }
    this.#ignorePropertySet = new Set<string>(this.#options.ignoreProperty)

    this.#provider = provider
    this.#documentId = documentId
  }

  #ignorePropertySet: Set<string>

  readonly #provider: HocuspocusProvider

  readonly #documentId: string

  #options: Required<UndoPluginOptions>

  #graph?: Graph

  #undoManager?: UndoManager

  #stackAddHandle = function stackAdd(this: UndoRedoPlugin, event: any) {
    if (this.isEnabled()) {
      const stackDelSize = this.#undoManager!.undoStack.length - this.#options.stackSize
      if (stackDelSize > 0) {
        this.#undoManager!.undoStack.splice(0, stackDelSize)
      }
      this.#notify('add')
    }
  }.bind(this)

  #notify(event: keyof UndoRedoEvent) {
    this.emit(event)
    this.#graph!.trigger(`history:${event}`)
    this.emit('change')
    this.#graph!.trigger('history:change')
  }

  #yMapObserveHandle = function yMapObserve(this: UndoRedoPlugin, events: YEvent<YMap<any>>[], tr: Transaction) {
    // 不是本地发起 或 不是 Collaboration 发起的，直接忽略
    if (!tr.local || tr.origin !== CollaborationPlugin.ORIGIN) {
      return
    }
    const needStopCapture = !!events.find(({ keys, path }) => {
      // 新增或删除 cell 需要 stopCapture
      if (path.length === 0) {
        return true
      }
      // 变更的key 中有 不在 ignoreProperty 的
      return !!keys.keys().find((item) => {
        return !this.#ignorePropertySet.has(item)
      })
      // 如果 keys 包含特定内容，则返回true，其他的返回 false
    })
    if (needStopCapture) {
      this.#undoManager!.stopCapturing()
    }
  }.bind(this)

  #stopCaptureHandle = function stopCapture(this: UndoRedoPlugin) {
    this.#undoManager!.stopCapturing()
  }.bind(this)

  async init(graph: Graph, options: any) {
    this.#graph = graph

    // 1. provider synced
    await new Promise<void>((resolve) => {
      if (this.#provider.isSynced) {
        resolve()
      } else {
        this.#provider.on('synced', resolve)
      }
    })
    // synced 期间，调用了 dispose，graph会被清空
    if (!this.#graph) {
      return
    }

    // 2. 初始化 undomanager
    const cellMap = this.#provider.document.getMap(this.#documentId)
    this.#undoManager = new UndoManager(cellMap, {
      trackedOrigins: new Set([CollaborationPlugin.ORIGIN]),
      captureTimeout: 30000,
    })

    // 3. 注册相关事件
    this.#undoManager.on('stack-item-added', this.#stackAddHandle)

    // 4.1 stopCapture 计算
    cellMap.observeDeep(this.#yMapObserveHandle)
    // 4.2 stopCapture 事件监听
    this.#options.stopCaptureEvent.forEach((event) => {
      this.#graph!.on(event, this.#stopCaptureHandle)
    })
  }

  // 使用 和 history 同样的 name，可以不写入
  name = 'history'

  dispose() {
    super.dispose()
    this.#undoManager!.doc.off('afterTransaction', this.#undoManager!.afterTransactionHandler)

    const cellMap = this.#provider.document.getMap(this.#documentId)
    cellMap.unobserveDeep(this.#yMapObserveHandle)
    this.#options.stopCaptureEvent.forEach((event) => {
      this.#graph!.off(event, this.#stopCaptureHandle)
    })

    this.#graph = undefined
    this.#undoManager = undefined
  }

  enable() {
    this.#options.enable = true
  }

  disable() {
    this.#options.enable = false
  }

  isEnabled() {
    return this.#options.enable
  }

  undo() {
    if (this.isEnabled()) {
      this.#undoManager!.undo()
      this.#notify('undo')
    }
  }

  cancel() {
    if (this.isEnabled()) {
      this.#undoManager!.undo()
      this.#undoManager!.redoStack.pop()
      this.#notify('cancel')
    }
  }

  redo() {
    if (this.isEnabled()) {
      this.#undoManager!.redo()
      this.#notify('redo')
    }
  }

  canUndo() {
    this.#undoManager!.canUndo()
  }

  canRedo() {
    this.#undoManager!.canRedo()
  }

  clean() {
    if (this.isEnabled()) {
      this.#undoManager!.clear(true, true)
      this.#notify('clean')
    }
  }

  getSize() {
    return this.#options.stackSize
  }

  getUndoRemainSize() {
    return this.#options.stackSize - this.#undoManager!.undoStack.length
  }

  getUndoSize() {
    return this.#undoManager!.undoStack.length
  }

  getRedoSize() {
    return this.#undoManager!.redoStack.length
  }

  toggleEnabled(enabled: boolean) {
    if (enabled != null) {
      if (enabled !== this.isEnabled()) {
        if (enabled) {
          this.enable()
        } else {
          this.disable()
        }
      }
    } else if (this.isEnabled()) {
      this.disable()
    } else {
      this.enable()
    }
  }
}
