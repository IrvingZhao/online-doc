import { TerminusModule } from '@nestjs/terminus'
import { Module } from '@nestjs/common'
import { HealthController } from './health.controller'
import { HocuspocusModule } from '../hocuspocus'

@Module({
  imports: [TerminusModule.forRoot(), HocuspocusModule],
  controllers: [HealthController],
})
export class HealthModule {}
