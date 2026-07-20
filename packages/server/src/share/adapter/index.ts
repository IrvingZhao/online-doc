import { Module } from '@nestjs/common'
import { SqliteAdapterFactory } from './sqlite.adapter'

export const DbAdapterFactoryProvider = Symbol('DbAdapterFactory')

@Module({
  providers: [{ provide: DbAdapterFactoryProvider, useValue: new SqliteAdapterFactory() }],
  exports: [DbAdapterFactoryProvider],
})
export class SqlAdapterModule {}

export type { DbAdapterFactory } from './types'
