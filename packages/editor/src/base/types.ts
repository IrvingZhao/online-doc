import type { Extension, Mark, Node, ExtensionConfig, MarkConfig, NodeConfig } from '@tiptap/core'

type UnwrapTyped<T> = T extends Mark<infer U> ? U : T extends Node<infer U> ? U : T extends Extension<infer U> ? U : never

type ExtendFunction<T extends Extension | Mark | Node> = {
  extend?: T extends Extension
    ? Partial<ExtensionConfig<UnwrapTyped<T>>>
    : T extends Mark
      ? Partial<MarkConfig<UnwrapTyped<T>>>
      : T extends Node
        ? Partial<NodeConfig<UnwrapTyped<T>>>
        : {}
}

export type ExtensionOptionItem<T extends Mark | Node | Extension> = ExtendFunction<T> & Partial<UnwrapTyped<T>>

export interface ExtensionsMap {
  [P: string]: Mark | Node | Extension
}

export declare type ExtensionOptions<T extends ExtensionsMap> = {
  [P in keyof T]?: false | (Partial<UnwrapTyped<T[P]>> & ExtendFunction<T[P]>)
}
