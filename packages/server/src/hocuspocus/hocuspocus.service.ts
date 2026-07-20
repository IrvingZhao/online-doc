import { Injectable, OnModuleInit, Logger } from '@nestjs/common'
import { Hocuspocus, Connection } from '@hocuspocus/server'
import { Throttle } from '@hocuspocus/extension-throttle'
import { IncomingMessage } from 'http'
import { Duplex } from 'stream'
import nodeAdapter, { NodeAdapter } from 'crossws/adapters/node'
import { HocuspocusDbExtension } from './DbExtension'

@Injectable()
export class HocuspocusService implements OnModuleInit {
  constructor(private readonly dbExtension: HocuspocusDbExtension) {}

  private readonly logger: Logger = new Logger(HocuspocusService.name)

  private server!: Hocuspocus

  private adapter!: NodeAdapter

  getStatus() {
    return {
      connects: this.server.getConnectionsCount(),
      documents: this.server.getDocumentsCount(),
    }
  }

  onModuleInit(): any {
    const hocuspocus = new Hocuspocus({
      name: 'server', // TODO 读取配置中的name
      // —— 连接级参数 ——
      timeout: 30000, // 心跳超时，无 pong 就断
      debounce: 30000, // onStoreDocument 防抖（你后面会把它改成"投队列"，这里保留）
      maxDebounce: 300000,

      unloadImmediately: true,
      quiet: false,

      extensions: [new Throttle({ throttle: 25 }), this.dbExtension],
    })
    this.server = hocuspocus
    const self = this

    this.adapter = nodeAdapter({
      hooks: {
        open(item) {
          const connection = hocuspocus.handleConnection(item.websocket as unknown as WebSocket, item.request)
          connection.handleClose()
          item.context.connection = connection
        },
        message(peer, message) {
          ;(peer.context.connection as any).handleMessage(message.uint8Array())
        },
        close(peer, event) {
          ;(peer.context.connection as any).handleClose({ code: event.code, reason: event.reason })
        },
        error(peer, message) {
          self.logger.error('WebSocket error for peer:', peer.id, message)
        },
      },
    })
  }

  connectWithHttpServer(req: IncomingMessage, socket: Duplex, head: Buffer) {
    this.adapter.handleUpgrade(req, socket, head)
  }
}
