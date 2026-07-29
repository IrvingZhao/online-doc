import { Extension, Extensions, Mark, Node } from '@tiptap/core'
import { BaseOption, buildBaseExtensionMap } from './Base'
import { BlockOptions, buildBlockExtensionsMap } from './Block'
import { InlineOptions, buildInlineExtensionMap } from './Inline'
import { ExtensionOptions } from './types'

export interface InitOption extends ExtensionOptions<BaseOption & BlockOptions & InlineOptions> {}

export const initKit = Extension.create<InitOption>({
  name: 'init-kit',
  addExtensions(): Extensions {
    const keySet: Set<keyof InitOption> = new Set()

    const extensionMap = [buildBaseExtensionMap(), buildBlockExtensionsMap(), buildInlineExtensionMap()]
    return extensionMap
      .map((item) => {
        return Object.entries(item) as [keyof InitOption, Mark | Node | Extension][]
      })
      .flat()
      .map(([key, extension]) => {
        if (keySet.has(key)) {
          throw new Error(`Has same key config {${key}}`)
        }
        keySet.add(key)
        if (this.options[key] !== false) {
          return extension.configure(this.options[key])
        }
        return undefined
      })
      .filter((item) => !!item)
  },
})

export { ExtensionOptionItem } from './types'
