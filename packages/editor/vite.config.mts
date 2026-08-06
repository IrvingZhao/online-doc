import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default defineConfig({
  plugins: [tailwind()],
  resolve: {
    alias: {
      '@/utils/jsx-dev-runtime': path.resolve(dirname, 'src', 'utils', 'jsx-dev-runtime.ts'),
      '@/utils/jsx-runtime': path.resolve(dirname, 'src', 'utils', 'jsx-runtime.ts'),
    },
  },
  build: {
    minify: false,
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name(moduleId) {
                if (moduleId.includes('node_modules')) {
                  return 'vendor'
                }
                return null
              },
            },
          ],
        },
        chunkFileNames: 'js/[name]-[hash].js',
        entryFileNames: 'js/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
})
