import { Code, CodeOptions } from '@tiptap/extension-code'
import { Extension } from '@tiptap/core'
import { CodeBlockExtendedOptions, CodeBlockExtended } from './codeBlock'

export interface CodeKitOption extends CodeBlockExtendedOptions, CodeOptions {}

export const CodeKit = Extension.create<CodeKitOption>({
  name: 'CodeKit',
  addExtensions() {
    return [Code.configure(this.options), CodeBlockExtended.configure(this.options)]
  },
})
