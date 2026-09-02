import { Graph, GraphPlugin } from '@antv/x6'
import { HocuspocusProvider } from '@hocuspocus/provider'
import { debounceByGroup } from './utils'

export interface AwarenessPluginOptions {
  user: {
    name: string
    color: string
  }
  cursorBuilder: (user: { name: string; color: string }) => HTMLElement
}

export class AwarenessPlugin implements GraphPlugin {
  constructor(provider: HocuspocusProvider, options: AwarenessPluginOptions) {
    this.#awareness = provider.awareness!
    this.#options = options
  }

  readonly name: string = 'awareness'

  #awareness

  #options: AwarenessPluginOptions

  #graph?: Graph

  #cursorContainer: HTMLDivElement = document.createElement('div')

  #cursorMap: Map<number, HTMLElement> = new Map()

  #mouseMoveHandle = debounceByGroup<[MouseEvent], void>(
    function mouseMove(this: AwarenessPlugin, event: MouseEvent) {
      if (this.#graph) {
        const point = this.#graph.clientToLocal(event.clientX, event.clientY)
        this.#awareness.setLocalStateField('x6-cursor', { x: point.x, y: point.y })
      }
    }.bind(this),
    () => {
      return 'awareness-cursor'
    },
    40,
  )

  #buildUserCursor(clientId: number) {
    const clientData = this.#awareness.getStates().get(clientId)
    if (clientData) {
      return this.#options.cursorBuilder(clientData['x6-user'])
    }
    return undefined
  }

  #awarenessUpdateHandle = function awarenessUpdate(this: AwarenessPlugin, e: any) {
    const { added, removed, updated } = e
    Array.from([...added, ...updated]).forEach((item) => {
      let $cursorDom = this.#cursorMap.get(item)
      if (!$cursorDom) {
        $cursorDom = this.#buildUserCursor(item)
      }
      const itemClientData = this.#awareness.getStates().get(item)
      if ($cursorDom && itemClientData) {
        const point = itemClientData['x6-cursor']
        const clientPoint = this.#graph!.localToClient(point.x, point.y)
        $cursorDom.style.transform = `translate(${clientPoint.x}px, ${clientPoint.y}px)`

        if (!this.#cursorMap.has(item)) {
          this.#cursorMap.set(item, $cursorDom)
          this.#cursorContainer.appendChild($cursorDom)
        }
      }
    })

    removed.forEach((item: any) => {
      const $cursorDom = this.#cursorMap.get(item)
      if ($cursorDom) {
        $cursorDom.remove()
        this.#cursorMap.delete(item)
      }
    })
  }.bind(this)

  #cursorRebuildHandle = debounceByGroup(
    function cursorRebuild(this: AwarenessPlugin) {
      const allState = this.#awareness.getStates()
      this.#cursorMap.entries().forEach(([id, $cursorDom]) => {
        const localPoint = allState.get(id)?.['x6-cursor']
        if (localPoint) {
          const clientPoint = this.#graph!.localToClient(localPoint.x, localPoint.y)
          // eslint-disable-next-line no-param-reassign
          $cursorDom.style.transform = `translate(${clientPoint.x}px, ${clientPoint.y}px)`
        }
      })
    }.bind(this),
    () => {
      return 'awareness-cursor-rebuild'
    },
    40,
  )

  init(graph: Graph, options: any): any {
    this.#graph = graph
    this.#graph.container.addEventListener('mousemove', this.#mouseMoveHandle as any)
    this.#awareness.setLocalStateField('x6-user', this.#options.user)
    this.#awareness.on('update', this.#awarenessUpdateHandle)

    this.#graph.on('resize', this.#cursorRebuildHandle)
    this.#graph.on('scale', this.#cursorRebuildHandle)
    this.#graph.on('translate', this.#cursorRebuildHandle)

    this.#cursorContainer.style.position = 'fixed'
    this.#graph.container.appendChild(this.#cursorContainer)
  }

  dispose() {
    this.#graph!.container.removeEventListener('mousemove', this.#mouseMoveHandle as any)

    this.#graph!.off('resize', this.#cursorRebuildHandle)
    this.#graph!.off('scale', this.#cursorRebuildHandle)
    this.#graph!.off('translate', this.#cursorRebuildHandle)

    this.#awareness.off('update', this.#awarenessUpdateHandle)

    this.#cursorContainer.remove()
  }
}
