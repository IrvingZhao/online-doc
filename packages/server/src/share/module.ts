import { Global, Module } from '@nestjs/common'
import { PrismaClient } from 'prisma/client'
import { SqlAdapterModule } from './adapter/module'
import { prismaProvide } from './prisma.service'
import getConfigDynamicModule from './config.service'

@Global()
@Module({
  imports: [SqlAdapterModule, getConfigDynamicModule()],
  providers: [prismaProvide],
  exports: [PrismaClient],
})
export class SharedModule {}
