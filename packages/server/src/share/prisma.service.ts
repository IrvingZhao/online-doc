// eslint-disable-next-line max-classes-per-file
import { PrismaClient } from 'prisma/client'
import { Logger, Provider } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { bufferTime, filter } from 'rxjs/operators'
import { DbAdapterFactoryProvider, type DbAdapterFactory } from './adapter/module'

export class PrismaClientManager {
  constructor(
    private readonly configService: ConfigService,
    private readonly adapterFactory: DbAdapterFactory,
  ) {
    this.createPrismaClient()
    this.configService.changes$
      .pipe(
        // debounceTime(500),
        filter((event) => {
          return event.path === 'DB_URL' && event.oldValue !== event.newValue
        }),
        bufferTime(2000),
        filter((changes) => changes.length > 0),
      )
      .subscribe((change) => {
        this.createPrismaClient()
      })
  }

  private readonly logger: Logger = new Logger(PrismaClientManager.name)

  private prisma!: PrismaClient

  createPrismaClient() {
    if (this.prisma) {
      this.prisma.$disconnect()
    }

    const dbUrl = this.configService.get<string>('DB_URL')
    if (!dbUrl) {
      throw new Error('Cannot connect db without DB_URL')
    }

    // 根据 dbUrl 去 adapterService 里 构建一个新的 adapter

    this.prisma = new PrismaClient({ adapter: this.adapterFactory.createAdapter(dbUrl) })
    // @ts-ignore
    this.prisma.$on<'query'>('query', (e) => {
      this.logger.debug(`Query: ${e.query}`)
      this.logger.debug(`Params: ${e.params}`)
      this.logger.debug(`Duration: ${e.duration}ms`)
    })

    // @ts-ignore
    this.prisma.$on<'error'>('error', (e) => {
      this.logger.error({ error: e }, 'Prisma Error:')
    })
    this.prisma
      .$connect()
      .then(() => {
        this.logger.log(`Prisma client created successfully.`)
      })
      .catch((e) => {
        this.logger.error('Prima connect error', e)
      })
  }

  getClient() {
    return this.prisma
  }
}

export class PrismaService {
  constructor(public manager: PrismaClientManager) {}
}

const prismaServiceProxy: ProxyHandler<PrismaService> = {
  get(target, property: any, receiver) {
    return target.manager.getClient()[property]
  },
}

export const prismaProvide: Provider = {
  provide: PrismaClient,
  useFactory: (configService: ConfigService, adapter: DbAdapterFactory) => {
    const manager = new PrismaClientManager(configService, adapter)
    return new Proxy(new PrismaService(manager), prismaServiceProxy)
  },
  inject: [ConfigService, DbAdapterFactoryProvider],
}
