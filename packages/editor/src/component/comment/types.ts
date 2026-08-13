import { EditorState } from '@tiptap/pm/state'

export declare type yRelativePosition = unknown

export interface CommentContent {}

export interface CommentData {
  id: string
  begin: number
  end: number
  content?: CommentContent
}

export interface ICommentStorage {
  get(id: string, state: EditorState): CommentData | undefined
  set(id: string, data: CommentData, state: EditorState): void
  delete(id: string): void
  forEach(state: EditorState, callback: (data: CommentData) => void): void
  observe: (callback: () => void) => void
  unobserve(callback: () => void): void
}

export interface CommentOption {
  storage: ICommentStorage
}

// 添加一个 position 转换器
// absolute to relative  传入number 返回 any
// relative to absolute  传入 any 返回 number

// position 转换器 可选，存在 则 使用转换器 后 保存
