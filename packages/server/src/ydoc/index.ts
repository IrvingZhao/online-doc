import { Global, Module } from '@nestjs/common'
import { YDocLocalTaskService } from './task.service'

export const TaskServiceProvider = Symbol('TaskService')

@Global()
@Module({
  providers: [{ provide: TaskServiceProvider, useClass: YDocLocalTaskService }],
  exports: [TaskServiceProvider],
})
export class YjsModule {}

export { type TaskService } from './types'
