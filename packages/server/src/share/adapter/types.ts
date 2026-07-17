import { SqlDriverAdapterFactory } from '@prisma/client/runtime/client'

export interface DbAdapterFactory {
  createAdapter(connectUrl: string): SqlDriverAdapterFactory
}
