import { NestFactory } from '@nestjs/core'
import { NestExpressApplication } from '@nestjs/platform-express'
import { Logger, Module } from '@nestjs/common'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketLike } from '@hocuspocus/server'
import { Blob } from 'node:buffer'
import { YjsModule } from './ydoc/module'
import { HocuspocusModule, HocuspocusService } from './hocuspocus/module'
import { SharedModule } from './share/module'

@Module({
  imports: [SharedModule, YjsModule, HocuspocusModule],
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
