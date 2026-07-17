import { DynamicModule } from '@nestjs/common'
import { ConfigService, ConfigModule } from '@nestjs/config'
import { NacosConfigService } from './nacos.config.service'

export default async function getConfigDynamicModule(): Promise<DynamicModule> {
  const module: DynamicModule = await ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: `env/.env.${process.env.NODE_ENV || 'development'}`,
  })

  // 根据 config service 的 值
  module.providers!.push({
    provide: NacosConfigService,
    useFactory: async (configService: ConfigService) => {
      const nacosConfigService = new NacosConfigService(configService)
      await nacosConfigService.execInit()
      return nacosConfigService
    },
    inject: [ConfigService],
  })

  module.exports!.push(NacosConfigService)

  return module
}
