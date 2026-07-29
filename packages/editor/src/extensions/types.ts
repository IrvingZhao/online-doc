import type { Extension, Mark, Node, ExtensionConfig, MarkConfig, NodeConfig } from '@tiptap/core'
import { UndoRedo } from '@tiptap/extensions'
import { BaseOption } from './Base'
import { BlockOptions } from './Block'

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
  [P in keyof T]?: false | ExtensionOptionItem<T[P]>
}
// ==============
type o = ExtendFunction<typeof UndoRedo>

type T1 = ExtensionOptions<BaseOption & BlockOptions>

const obj: T1 = {}

if (obj.undoRedo !== false) {
  obj.undoRedo!.extend = {
    addInputRules() {
      return this.parent?.() ?? []
    },
  }
}

// export declare type ExtensionOptions<T, M extends ExtensionsMap<T>> = {
//   [P in keyof T]?: false | (Partial<T[P]> & ExtendFunction<M[P]>)
// }

// 核心工具类型
// type UnwrapTyped<T> = T extends Mark<infer U> ? U : never
//
// type A = UnwrapTyped<typeof Bold>
//
// const a: A = {}
