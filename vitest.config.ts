import { defineConfig, defineProject } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'

export default defineConfig({
  optimizeDeps: {
    // ✅ 关键：在启动时扫描所有测试文件
    entries: ['**/src/**/*.{test,spec}.{ts,js}'],
  },
  test: {
    globals: false,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
    },
    projects: [
      {
        test: {
          name: 'node',
          environment: 'node', // 或 'jsdom'（浏览器环境）
          include: ['**/src/**/*.{test,spec}?(.node).{ts,js}'],
          exclude: ['**/node_modules/**', '**/.git/**'],
        },
      },
      {
        test: {
          name: 'browser',
          include: ['**/src/**/*.{test,spec}?(.browser).{ts,js}'],
          exclude: ['**/node_modules/**', '**/.git/**'],
          browser: {
            enabled: true,
            provider: playwright({ persistentContext: true }),
            instances: [{ browser: 'chromium' }],
            headless: true,
          },
        },
      },
    ],
  },
})
