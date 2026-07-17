import { Injectable, Logger, OnApplicationBootstrap, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NacosConfigClient } from 'nacos'
import dotenv from 'dotenv'

@Injectable()
export class NacosConfigService {
  private logger: Logger = new Logger(NacosConfigService.name)

  private client: NacosConfigClient | undefined

  private isConnected = false

  private updateConfigHandle: (data: string) => void

  constructor(private configService: ConfigService) {
    this.updateConfigHandle = this.updateStringToConfig.bind(this)
  }

  async execInit() {
    await this.initNacosClient()
  }

  private async initNacosClient() {
    const serverAddr = this.configService.get<string>('NACOS_SERVER_ADDR')
    const port = this.configService.get<number>('NACOS_PORT')
    const namespace = this.configService.get<string>('NACOS_NAMESPACE')
    const username = this.configService.get<string>('NACOS_USERNAME')
    const password = this.configService.get<string>('NACOS_PASSWORD')
    const nacosLoadConfig = this.configService.get<string>('NACOS_CONFIG')

    if (!serverAddr || !port || !namespace || !username || !password) {
      return
    }

    this.client = new NacosConfigClient({
      serverAddr,
      serverPort: port,
      namespace,
      username,
      password,
    })

    await this.client.ready()
    this.isConnected = true
    this.logger.log('Nacos client connected successfully')
    if (nacosLoadConfig) {
      const loadConfigData = nacosLoadConfig.split(':').map((item) => {
        return item.split('_') as [string, string]
      })
      await this.loadRemoteConfig(loadConfigData)
    }
    this.logger.log('Nacos config loaded successfully')
  }

  private async loadRemoteConfig(loadConfig: [string, string][]) {
    const promises = loadConfig.map(([dataId, group]) => this.loadItemRemoveConfig(dataId, group))
    return Promise.all(promises).catch((e) => {
      this.logger.error('Load nacos config error', e)
    })
  }

  private async loadItemRemoveConfig(dataId: string, group: string) {
    const configString = await this.client!.getConfig(dataId, group)
    this.updateStringToConfig(configString)
    this.client!.subscribe({ dataId, group }, this.updateConfigHandle)
  }

  private updateStringToConfig(dataString: string) {
    const configObject = dotenv.parse(dataString)
    Object.entries(configObject).forEach(([key, value]) => {
      this.configService.set(key, value)
    })
  }
}
