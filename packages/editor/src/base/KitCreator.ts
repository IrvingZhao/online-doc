import { Extension } from '@tiptap/core'
import { ExtensionOptions, ExtensionsMap } from './types'

export function generateKitExtension<T extends ExtensionsMap>(name: string, extensionMap: T) {
  return Extension.create<ExtensionOptions<T>>({
    name,
    addExtensions() {
      const keySet: Set<keyof T> = new Set()
      return Object.entries(extensionMap)
        .map(([key, extension]) => {
          if (keySet.has(key)) {
            throw new Error(`Has same key config {${key}}`)
          }
          keySet.add(key)

          const itemOption = this.options[key]
          let result = extension

          if (itemOption !== false) {
            if (itemOption && extension.extend) {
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
}
