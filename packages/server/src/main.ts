import { NestFactory } from '@nestjs/core'
import { NestExpressApplication } from '@nestjs/platform-express'
import { Logger, Module } from '@nestjs/common'
import { YjsModule } from './ydoc'
import { HocuspocusModule, HocuspocusService } from './hocuspocus'
import { SharedModule } from './share'
import { HealthModule } from './health'

@Module({
  imports: [SharedModule, YjsModule, HocuspocusModule, HealthModule],
})
class AppModule {}

async function bootstrap() {
  const logger = new Logger('bootstrap')
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: ['verbose', 'debug', 'log', 'warn', 'error', 'fatal'],
  })
  const server = await app.listen(3000)

  const hocuspocusService = app.get(HocuspocusService)

  server.on('upgrade', (req, socket, head) => {
    hocuspocusService.connectWithHttpServer(req, socket, head)
  })
}

bootstrap()
