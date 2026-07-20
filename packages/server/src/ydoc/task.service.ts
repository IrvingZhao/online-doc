import { Injectable } from '@nestjs/common'
import { Doc, applyUpdate, encodeStateAsUpdate } from 'yjs'
import { PrismaClient } from 'prisma/client'
import { TaskService } from './types'

@Injectable()
export class YDocLocalTaskService implements TaskService {
  constructor(private readonly prisma: PrismaClient) {
    this.dispatchTask = this.dispatch.bind(this)
  }

  private docNameList: string[] = []

  private isExecuting: boolean = false

  private readonly dispatchTask

  addTask(docName: string): void {
    this.docNameList.push(docName)
    setTimeout(this.dispatchTask, 0)
  }

  async dispatch() {
    if (this.isExecuting) {
      return
    }
    try {
      this.isExecuting = true
      const docName = this.docNameList.shift()
      if (!docName) {
        return
      }
      const [lastSnapShot] = await this.prisma.yDocSnapshot.findMany({
        where: { docName },
        orderBy: { createdAt: 'desc' },
        take: 1,
      })
      const updates = await this.prisma.yDocUpdate.findMany({
        where: { docName, id: { gt: lastSnapShot?.lastUpdate ?? 0 } },
        orderBy: { id: 'asc' },
      })

      if (updates.length === 0) {
        return
      }

      // 根据状态返回
      const yDoc = new Doc()
      if (lastSnapShot) {
        applyUpdate(yDoc, lastSnapShot.state)
      }
      updates.forEach((item) => {
        applyUpdate(yDoc, item.update)
      })

      const snapshot = encodeStateAsUpdate(yDoc)

      const lastUpdate = updates[updates.length - 1].id

      // 创建 调整为 更新
      await this.prisma.yDocSnapshot.create({
        data: {
          docName,
          state: Buffer.from(snapshot),
          lastUpdate,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      })
    } finally {
      this.isExecuting = false
      setTimeout(this.dispatchTask, 0)
    }
  }
}
