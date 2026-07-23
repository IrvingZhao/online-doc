import typescriptEslint from '@typescript-eslint/eslint-plugin'
import globals from 'globals'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import js from '@eslint/js'
import { FlatCompat } from '@eslint/eslintrc'
import pluginVue from 'eslint-plugin-vue'
import { configs } from 'eslint-config-airbnb-extended/legacy'
import { plugins } from 'eslint-config-airbnb-extended'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)
const compat = new FlatCompat({
  baseDirectory: dirname,
  recommendedConfig: js.configs.recommended,
  allConfig: js.configs.all,
})

export default [
  {
    ignores: ['**/dist*/'],
  },
  ...pluginVue.configs['flat/recommended'],
  ...configs.base.recommended,
  ...compat.extends('plugin:prettier/recommended', 'plugin:@typescript-eslint/eslint-recommended'),
  plugins.typescriptEslint,
  {
    plugins: {
      pluginVue,
      '@typescript-eslint': typescriptEslint,
    },

    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
        NodeJS: true,
        globalEnv: true,
      },

      ecmaVersion: 12,
      sourceType: 'module',

      parserOptions: {
        parser: '@typescript-eslint/parser',
      },
    },

    settings: {},

    rules: {
      'import/no-unresolved': 'off',
      'import/extensions': 'off',
      'import/no-absolute-path': 'off',
      'import/no-extraneous-dependencies': 'off',
      'vue/no-multiple-template-root': 'off',
      'vue/multi-word-component-names': 0,
      'vue/valid-v-for': 'off',
      'import/prefer-default-export': 'off',

      'no-param-reassign': [
        'error',
        {
          props: true,

          ignorePropertyModificationsFor: ['state', 'prev', 'config', 'item', 'event', 'ctx', 'req', 'res', 'request', 'response', 'target'],
        },
      ],

      'no-unused-vars': [
        'off',
        {
          args: 'after-used',
        },
      ],

      '@typescript-eslint/no-unused-vars': [
        'off',
        {
          args: 'after-used',
        },
      ],

      'no-bitwise': [
        'error',
        {
          int32Hint: true,
        },
      ],

      'no-shadow': 'off',
      '@typescript-eslint/no-shadow': 'error',
      'comma-dangle': ['error', 'always-multiline'],
      'class-methods-use-this': 'off',
      '@typescript-eslint/class-methods-use-this': [
        'error',
        {
          ignoreOverrideMethods: true,
        },
      ],
    },
  },
]
