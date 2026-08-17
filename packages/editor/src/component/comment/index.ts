//

// 评论，评论的逻辑 协同 和 非 协同 保持一致
// 评论 包含 状态、位置、内容、id
// 状态 不需要协同
// 位置 协同的时候 需要更换存储方式
// 内容 需要协同，但是不影响位置

// 评论操作：新增、修改内容、删除、设置状态

// 传入 provider 后 启动 协同，provider 需要包含 ydoc 和 synced事件

// 数据 新增 和 删除时，触发 通知，发起 tr
// 数据 修改 时 触发 数据更新，但是 不触发 tr
// 状态 不会协同

// 新增的时候，写入存储器（位置，editorState,id,content,status）
// 删除，写入存储器（content）

// 设置状态，更新数据，不协同
// 设置内容，更新数据，协同

// CommentManager
import { Comment } from './Comment'

export { Comment }
