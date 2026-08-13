import { Extension, ExtensionConfig, Extensions, Mark, MarkConfig, Node, NodeConfig } from '@tiptap/core'
import { BaseOption, buildBaseExtensionMap } from './Base'
import { BlockOptions, buildBlockExtensionsMap } from './Block'
import { ExtensionOptions, ExtensionOptionItem, ExtensionsMap } from './types'

export interface InitOption extends ExtensionOptions<BaseOption & BlockOptions> {}

export const initKit = Extension.create<InitOption>({
  name: 'init-kit',
  addExtensions(): Extensions {
    const keySet: Set<keyof InitOption> = new Set()

    const extensionMap = [buildBaseExtensionMap(), buildBlockExtensionsMap()]
    return extensionMap
      .map((item) => {
        return Object.entries(item) as [keyof InitOption, ExtensionsMap[keyof InitOption]][]
      })
      .flat()
      .map(([key, extension]) => {
        if (keySet.has(key)) {
          throw new Error(`Has same key config {${key}}`)
        }
        keySet.add(key)

        const itemOption = this.options[key]
        let result = extension

        if (itemOption !== false) {
          if (itemOption) {
            // @ts-ignore
            result = extension.extend(itemOption.extend)
          }
          return result.configure(itemOption)
        }
        return undefined
      })
      .filter((item) => !!item)
  },
})

export type { ExtensionOptionItem } from './types'
