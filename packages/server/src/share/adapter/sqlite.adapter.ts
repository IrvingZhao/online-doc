import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import { SqlDriverAdapterFactory } from '@prisma/client/runtime/client'
import { Injectable } from '@nestjs/common'
import { DbAdapterFactory } from './types'

@Injectable()
export class SqliteAdapterFactory implements DbAdapterFactory {
  // eslint-disable-next-line class-methods-use-this
  createAdapter(connectUrl: string): SqlDriverAdapterFactory {
    return new PrismaBetterSqlite3({ url: connectUrl })
  }
}
