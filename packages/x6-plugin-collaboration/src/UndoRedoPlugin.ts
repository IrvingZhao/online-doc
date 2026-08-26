import { Basecoat, Graph, GraphPlugin } from '@antv/x6'
import { HocuspocusProvider } from '@hocuspocus/provider'
import * as Y from 'yjs'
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
}

export class UndoRedoPlugin extends Basecoat<UndoRedoEvent> implements GraphPlugin {
  constructor(
    private provider: HocuspocusProvider,
    private documentId: string,
    options?: UndoPluginOptions,
  ) {
    super()
    this.#options = { stackSize: 100, enable: true, ...(options ?? {}) }
  }

  #options: Required<UndoPluginOptions>

  #graph?: Graph

  #undoManager?: Y.UndoManager

  #stackAddHandle = this.#stackAdd.bind(this)

  #stackAdd(event: any) {
    if (this.isEnabled()) {
      const stackDelSize = this.#undoManager!.undoStack.length - this.#options.stackSize
      if (stackDelSize > 0) {
        this.#undoManager!.undoStack.splice(0, stackDelSize)
      }
      this.#notify('add')
    }
  }

  #notify(event: keyof UndoRedoEvent) {
    this.emit(event)
    this.#graph!.trigger(`history:${event}`)
    this.emit('change')
    this.#graph!.trigger('history:change')
  }

  async init(graph: Graph, options: any) {
    this.#graph = graph

    // 1. provider synced
    await new Promise<void>((resolve) => {
      if (this.provider.isSynced) {
        resolve()
      } else {
        this.provider.on('synced', resolve)
      }
    })
    // synced 期间，调用了 dispose，graph会被清空
    if (!this.#graph) {
      return
    }

    // 2. 初始化 undomanager
    const cellMap = this.provider.document.getMap(this.documentId)
    this.#undoManager = new Y.UndoManager(cellMap, {
      trackedOrigins: new Set([CollaborationPlugin.ORIGIN]),
    })

    // 3. 注册相关事件
    this.#undoManager.on('stack-item-added', this.#stackAddHandle)

    console.info('init ===== ', this.#undoManager)
  }

  // 使用 和 history 同样的 name，可以不写入
  name = 'history'

  dispose() {
    super.dispose()
    this.#graph = undefined
    this.#undoManager!.doc.off('afterTransaction', this.#undoManager!.afterTransactionHandler)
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
