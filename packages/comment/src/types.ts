import { EditorState } from '@tiptap/pm/state'

export interface CommentPosition {
  begin: number
  end: number
}

export interface CommentContent {}

export interface CommentStatus {}

export interface CommentData {
  id: string
  position: CommentPosition
  content: CommentContent
  status: CommentStatus
}

export interface CommentExtensionOption {
  provider?: any
  classPrefix?: string
}

export interface CommentManager {
  add(data: CommentData, state: EditorState): void
  updateContent(id: string, content: CommentContent): boolean
  updateStatus(id: string, status: CommentStatus): boolean
  updatePosition(id: string, position: CommentPosition): boolean
  remove(id: string, delRemote?: boolean): boolean
  clone(state: EditorState): Map<string, CommentData>
}

export interface CommentExtensionStorage {
  manager: CommentManager
}
