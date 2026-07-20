import { Injectable, Inject, Logger } from '@nestjs/common'
import { beforeUnloadDocumentPayload, Extension, onChangePayload, onLoadDocumentPayload, onStoreDocumentPayload } from '@hocuspocus/server'
import { PrismaClient } from 'prisma/client'
import { applyUpdate } from 'yjs'
import { type TaskService, TaskServiceProvider } from '../ydoc'

@Injectable()
export class HocuspocusDbExtension implements Extension {
  constructor(
    private readonly prisma: PrismaClient,
    @Inject(TaskServiceProvider) private taskService: TaskService,
  ) {}

  private logger: Logger = new Logger(HocuspocusDbExtension.name)

  private updateCount: Map<string, number> = new Map<string, number>()

  async onStoreDocument(data: onStoreDocumentPayload<any>): Promise<any> {
    const { documentName } = data
    this.taskService.addTask(documentName)
    this.updateCount.set(documentName, 0)
  }

  async onChange(data: onChangePayload<any>): Promise<any> {
    const { document, documentName, update } = data
    const clientId = document.clientID.toString()
    const updateBuf = Buffer.from(update)

    await this.prisma.yDocUpdate.create({
      data: {
        docName: documentName,
        clientId,
        clockFrom: 0,
        clockTo: updateBuf.length,
        update: updateBuf,
      },
    })
    let count = this.updateCount.getOrInsert(documentName, 0) + 1
    if (count > 1000) {
      this.taskService.addTask(documentName)
      count = 0
    }
    this.updateCount.set(documentName, count)
  }

  async onLoadDocument(data: onLoadDocumentPayload<any>): Promise<any> {
    const { documentName, document } = data
    const [lastSnapShot] = await this.prisma.yDocSnapshot.findMany({
      where: { docName: documentName },
      orderBy: { createdAt: 'desc' },
      take: 1,
    })

    const updates = await this.prisma.yDocUpdate.findMany({
      where: { docName: documentName, id: { gt: lastSnapShot?.lastUpdate ?? 0 } },
      orderBy: { id: 'asc' },
    })

    if (lastSnapShot) {
      applyUpdate(document, lastSnapShot.state)
    }
    updates.forEach((item) => {
      applyUpdate(document, item.update)
    })
    this.updateCount.set(documentName, 0)
  }

  async beforeUnloadDocument(data: beforeUnloadDocumentPayload): Promise<any> {
    // 执行合并文档
    const { documentName } = data
    this.taskService.addTask(documentName)
    this.updateCount.delete(documentName)
  }
}
