import { Graph, GraphPlugin, CellBaseEventArgs, CellProperties } from '@antv/x6'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { Map as YMap, Transaction, YEvent } from 'yjs'
import { debounceByGroup, yMapToCell, cellToYMap } from './utils'

declare module '@antv/x6' {
  interface CellMutateOptions {
    fromRemote?: boolean
  }
  interface CellSetOptions {
    fromRemote?: boolean
  }
}

export interface CollaborationOption {
  ignoreProperty?: (keyof CellProperties)[]
}

export class CollaborationPlugin implements GraphPlugin {
  constructor(
    private provider: HocuspocusProvider,
    private documentId: string,
    options: CollaborationOption,
  ) {
    this.#options = { ignoreProperty: [], ...options }
    this.#ignorePropertySet = new Set<keyof CellProperties>(this.#options.ignoreProperty)
  }

  public static ORIGIN = Symbol('COLLABORATION_PLUGIN')

  #options: Required<CollaborationOption>

  #ignorePropertySet: Set<keyof CellProperties>

  #syncChangeEvent({ key, current, cell }: CellBaseEventArgs['change:*']) {
    const cellMap = this.#remoteCellMap!.get(cell.id)
    if (cellMap) {
      cellMap.set(key as string, current)
    }
  }

  #cellRemoveHandle = function cellRemove(this: CollaborationPlugin, { cell }: CellBaseEventArgs['removed']) {
    this.provider.document.transact(() => {
      this.#remoteCellMap!.delete(cell.id)
    }, CollaborationPlugin.ORIGIN)
  }.bind(this)

  #cellAddHandle = function cellAdd(this: CollaborationPlugin, { cell }: CellBaseEventArgs['added']) {
    const cellYMap = cellToYMap(cell)
    this.provider.document.transact(() => {
      this.#remoteCellMap!.set(cell.id, cellYMap)
    }, CollaborationPlugin.ORIGIN)
  }.bind(this)

  #cellChangeHandle = debounceByGroup(
    function cellChange(this: CollaborationPlugin, event: CellBaseEventArgs['change:*']) {
      if (event.options.fromRemote) {
        return
      }
      if (this.#ignorePropertySet.has(event.key)) {
        return
      }
      this.provider.document.transact(() => {
        this.#syncChangeEvent(event)
      }, CollaborationPlugin.ORIGIN)
    }.bind(this),
    (data) => `${data.cell.id}_${data.key}` as string,
    100,
  )

  #yMapObserveHandle = function yMapObserve(this: CollaborationPlugin, events: YEvent<YMap<any>>[], tr: Transaction) {
    // 只忽略 当前 plugin 发起的 tr
    if (tr.local && tr.origin === CollaborationPlugin.ORIGIN) {
      return
    }
    events.forEach(({ keys, path, target }) => {
      if (path.length === 0) {
        // 新增 或 删除 cell
        keys.forEach((operator, key) => {
          if (operator.action === 'add') {
            this.#graph!.addCell(yMapToCell(target.get(key), this.#graph!))
          } else if (operator.action === 'delete') {
            this.#graph!.removeCells([key])
          }
        })
      } else {
        const [cellId] = path
        const cell = this.#graph!.getCellById(cellId as string)
        const props = keys.entries().reduce((prev, [key, operator]) => {
          prev[key] = target.get(key)
          return prev
        }, {} as any)
        cell.setProp(props, { fromRemote: true })
      }
    })
  }.bind(this)

  #graph?: Graph

  #remoteCellMap?: YMap<YMap<any>>

  readonly name = 'YjsCollaboration'

  async init(graph: Graph, ...options: any[]) {
    this.#graph = graph

    // 如果有 history 插件，则禁用
    graph.getPlugin('history')?.disable?.()

    // 1.等待provider sync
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

    // 2. 创建 remote cell map 并 观察变动
    this.#remoteCellMap = this.provider.document.getMap(this.documentId)
    this.#remoteCellMap.observeDeep(this.#yMapObserveHandle)

    // 3. 读取 remoteCellMap 中的数据，并写入到graph中
    const cells = Array.from(this.#remoteCellMap.values()).map((value) => {
      return yMapToCell(value, graph)
    })
    graph.addCell(cells)

    // 4. 注册graph事件
    graph.on('cell:removed', this.#cellRemoveHandle)
    graph.on('cell:added', this.#cellAddHandle)
    graph.on('cell:change:*', this.#cellChangeHandle)
  }

  dispose() {
    if (this.#graph) {
      this.#graph.off('cell:removed', this.#cellRemoveHandle)
      this.#graph.off('cell:added', this.#cellAddHandle)
      this.#graph.off('cell:change:*', this.#cellChangeHandle)
    }
    if (this.#remoteCellMap) {
      this.#remoteCellMap.unobserveDeep(this.#yMapObserveHandle)
    }
    this.#remoteCellMap = undefined
    this.#graph = undefined
  }
}
