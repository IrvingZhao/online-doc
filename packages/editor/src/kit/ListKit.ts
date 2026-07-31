// 列表、任务列表（任务项扩展人员和时间）、添加（List Keymap）、List Keymap
import { BulletList, ListItem, TaskList, TaskItem, ListKeymap, OrderedList } from '@tiptap/extension-list'
import { type ExtensionsMap, generateKitExtension } from '../base'

export interface ListKitOption extends ExtensionsMap {
  bulletList: typeof BulletList
  listItem: typeof ListItem
  listKeymap: typeof ListKeymap
  orderedList: typeof OrderedList
  taskItem: typeof TaskItem
  taskList: typeof TaskList
}

export const ListKit = generateKitExtension<ListKitOption>('ListKit', {
  bulletList: BulletList,
  listItem: ListItem,
  listKeymap: ListKeymap,
  orderedList: OrderedList,
  taskList: TaskList,
  taskItem: TaskItem,
})
