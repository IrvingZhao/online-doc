import 'dotenv/config'
import { defineConfig } from 'prisma/config'
import path from 'path'
import url from 'url'

const sqlitePath = path.resolve(__dirname, 'temp', 'dev.db')

const sqliteUrl = url.pathToFileURL(sqlitePath)
const { searchParams } = sqliteUrl
searchParams.append('cache', 'shared')
searchParams.append('_journal_mode', 'WAL')
searchParams.append('_busy_timeout', '500')
searchParams.append('_synchronous', 'NORMAL')
searchParams.append('_cache_size', '10000')

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: `file:${url.fileURLToPath(sqliteUrl)}`,
  },
})
