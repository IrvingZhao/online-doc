import { Module } from '@nestjs/common'
import { HocuspocusService } from './hocuspocus.service'
import { HocuspocusDbExtension } from './DbExtension'

@Module({
  providers: [HocuspocusService, HocuspocusDbExtension],
  exports: [HocuspocusService],
})
export class HocuspocusModule {}

export { HocuspocusService }
