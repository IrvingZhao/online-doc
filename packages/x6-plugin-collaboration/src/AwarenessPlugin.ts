import { Graph, GraphPlugin, HighlighterDefinition } from '@antv/x6'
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
    this.#cursorContainer = document.createElement('div')
    this.#cursorContainer.style.position = 'fixed'
    this.#cursorContainer.style.left = '0'
    this.#cursorContainer.style.top = '0'
  }

  readonly name: string = 'awareness'

  #enable: boolean = true

  #awareness

  #options: AwarenessPluginOptions

  #graph?: Graph

  #cursorContainer: HTMLDivElement

  #cursorMap: Map<number, HTMLElement> = new Map()

  #mouseMoveHandle = debounceByGroup<[MouseEvent], void>(
    function mouseMove(this: AwarenessPlugin, event: MouseEvent) {
      if (!this.#enable) {
        return
      }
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

  #cursorRebuildHandle = debounceByGroup(
    function cursorRebuild(this: AwarenessPlugin) {
      if (!this.#enable) {
        return
      }
      const currentClientId = this.#awareness.clientID
      const allState = this.#awareness.getStates()

      // 清理 存在的 cursorMap 但 在状态中不存在的内容
      this.#cursorMap.forEach((value, key) => {
        if (!allState.has(key)) {
          this.#cursorMap.delete(key)
          value.remove()
        }
      })
      allState.forEach((clientData, key) => {
        if (key === currentClientId) {
          return
        }
        let $cursorDom = this.#cursorMap.get(key)
        if (!$cursorDom) {
          $cursorDom = this.#options.cursorBuilder(clientData['x6-user'])
        }
        if ($cursorDom) {
          const point = clientData['x6-cursor']
          const clientPoint = this.#graph!.localToClient(point.x, point.y)
          $cursorDom.style.transform = `translate(${clientPoint.x}px, ${clientPoint.y}px)`
          if (!this.#cursorMap.has(key)) {
            this.#cursorMap.set(key, $cursorDom)
            this.#cursorContainer.appendChild($cursorDom)
          }
        }
      })
    }.bind(this),
    () => {
      return 'awareness-cursor-render'
    },
    40,
  )

  init(graph: Graph, options: any): any {
    this.#graph = graph
    this.#graph.container.addEventListener('mousemove', this.#mouseMoveHandle as any)
    this.#awareness.setLocalStateField('x6-user', this.#options.user)
    this.#awareness.on('change', this.#cursorRebuildHandle)

    this.#graph.on('resize', this.#cursorRebuildHandle)
    this.#graph.on('scale', this.#cursorRebuildHandle)
    this.#graph.on('translate', this.#cursorRebuildHandle)

    this.#graph.container.appendChild(this.#cursorContainer)
  }

  dispose() {
    this.#graph!.container.removeEventListener('mousemove', this.#mouseMoveHandle as any)

    this.#graph!.off('resize', this.#cursorRebuildHandle)
    this.#graph!.off('scale', this.#cursorRebuildHandle)
    this.#graph!.off('translate', this.#cursorRebuildHandle)

    this.#awareness.off('change', this.#cursorRebuildHandle)

    this.#cursorContainer.remove()
    this.#cursorMap.clear()
  }

  isEnabled() {
    return this.#enable
  }

  enable() {
    this.#enable = true
    // 重新构建 cursor
    this.#cursorRebuildHandle()
  }

  disable() {
    this.#enable = false
    // 清理 cursor
    this.#cursorMap.forEach((value, key) => {
      value.remove()
    })
    this.#cursorMap.clear()
  }
}
