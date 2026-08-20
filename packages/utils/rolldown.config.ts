import url from 'url'
import path from 'path'
import { generateRolldownConfig } from '@electron-plugin/plugins/generateRolldownConfig'

const needUgly = process.env.IS_MINI === 'true'

const filename = url.fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const inputPath: string[][] = [['index.ts'], ['jsx-dev-runtime.ts'], ['jsx-runtime.ts']]

const sourceDir = path.resolve(dirname, 'src')
const distDir = path.resolve(dirname, 'dist')

export default generateRolldownConfig({ inputFile: inputPath, sourceDir, distDir, needUgly })
